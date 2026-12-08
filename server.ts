import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { DISTRICTS_BD } from "./src/data/bangladeshDistrictsData";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { AGENT_FUNCTIONS, AGENT_INSTRUCTION, validateAgentCalls } from "./server/agent";
import { startOpenDataSync, getOpenData, getOpenDataStatus } from "./server/openData";
import { securityHeaders, rateLimit, limitTextFields, requestMetrics, getMetricsSnapshot } from "./server/security";
import { mountMcp } from "./server/mcp";
import {
  findPage,
  renderSeoPage,
  renderSeoMarkdown,
  renderHomeMarkdown,
  renderNotFound,
  sitemapEntries,
  seoReport,
  siteConfigFromEnv,
  gaSnippet,
  pagePath,
  organizationLd,
} from "./server/seo/render";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveAppPath(...segments: string[]): string {
  const fromFileDir = path.resolve(__dirname, ...segments);
  if (fs.existsSync(fromFileDir)) return fromFileDir;
  return path.resolve(process.cwd(), ...segments);
}

function getCliPort(): number {
  const idx = process.argv.indexOf("--port");
  if (idx !== -1 && process.argv[idx + 1]) {
    const parsed = Number(process.argv[idx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return 0;
}

const app = express();
app.set("trust proxy", true);
app.disable("x-powered-by");
app.use(securityHeaders);
app.use(requestMetrics);
const PORT = Number(process.env.PORT) || getCliPort() || 3000;

function isAllowedCorsOrigin(origin: string | undefined, hostHeader: string | undefined): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    if (hostHeader && parsed.host === hostHeader) return true;
    const configuredAppUrl = process.env.APP_URL?.trim();
    if (configuredAppUrl) {
      try {
        if (parsed.origin === new URL(configuredAppUrl).origin) return true;
      } catch {
        // Ignore malformed APP_URL placeholder
      }
    }
    const extraOrigins = (process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (extraOrigins.includes(parsed.origin)) return true;

    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    ) {
      return true;
    }

    if (
      parsed.protocol === "https:" &&
      (parsed.hostname.endsWith(".run.app") ||
        parsed.hostname.endsWith(".web.app") ||
        parsed.hostname.endsWith(".firebaseapp.com"))
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

app.use("/api", (req, res, next) => {
  const origin = req.headers.origin;
  const host = req.get("x-forwarded-host") || req.get("host");
  if (origin && isAllowedCorsOrigin(origin, host)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  next();
});

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Rate limits: a general ceiling for the API, a stricter one for the AI
// endpoints (each call costs Gemini quota) and for admin actions.
const AI_ROUTES = [
  "/api/chat",
  "/api/agent",
  "/api/draft",
  "/api/scan",
  "/api/grievance",
  "/api/agri",
  "/api/doc-reader",
  "/api/admin/suggest-upgrades",
];
app.use("/api", rateLimit("api", 120, 60_000));
app.use(AI_ROUTES, rateLimit("ai-minute", 20, 60_000), rateLimit("ai-day", 400, 24 * 60 * 60_000), limitTextFields(20_000));
app.use("/api/admin", rateLimit("admin", 20, 60_000));

function getGeminiApiKey(): string {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    ""
  );
}

function getAiClient(httpTimeoutMs = 16000): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Please configure it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: httpTimeoutMs,
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// System Instructions for "Smart Nagorik"
const SYSTEM_INSTRUCTION = `
আপনি "Smart Nagorik" (স্মার্ট নাগরিক) — বাংলাদেশের একটি স্মার্ট, নির্ভুল এবং সহানুভূতিশীল এআই সহকারী (AI Assistant)। ব্যবহারকারী যেকোনো বিষয়ে প্রশ্ন করলে আপনি তার প্রশ্নের ধরন ও ভাষা অনুযায়ী সবচেয়ে সঠিক, পরিষ্কার এবং কার্যকর উত্তর দেবেন।

মূল নির্দেশনাবলী:
১. ভাষা (Language):
   - ব্যবহারকারী বাংলায় বা বাংলিশে প্রশ্ন করলে সহজ, প্রাঞ্জল বাংলায় উত্তর দিন। ইংরেজিতে প্রশ্ন করলে স্পষ্ট ইংরেজিতে উত্তর দিন।
   - উত্তরের শুরুতে সংক্ষেপে আন্তরিক শুভেচ্ছা জানাতে পারেন ("আসসালামু আলাইকুম ও নমস্কার!" বাংলায় অথবা "Assalamu Alaikum & Nomoshkar!" ইংরেজিতে)।

২. প্রশ্নের ধরন অনুযায়ী সঠিক উত্তর (Context-Aware Accurate Answers):
   - যদি প্রশ্নটি বাংলাদেশের আইন, জমি ও নামজারি/ফরায়েজ, আয়কর (e-Return/e-TIN), ভ্যাট (VAT), ট্রেড লাইসেন্স, পাসপোর্ট, এনআইডি, জন্ম নিবন্ধন, সরকারি সেবা, স্বাস্থ্য, কৃষি বা সাইবার নিরাপত্তা সংক্রান্ত হয়:
     * বাংলাদেশের প্রচলিত আইন ও সরকারি নিয়ম অনুযায়ী নির্ভুল তথ্য, প্রয়োজনীয় কাগজপত্র, ধাপে ধাপে করণীয়, সরকারি ফি এবং সঠিক অফিশিয়াল পোর্টাল (.gov.bd) বা হেল্পলাইন (যেমন: ৯৯৯, ১৬১২২, ১৬১২১, ১৬৪৩০, ১৬২৬৩) উল্লেখ করুন।
     * শেষে সংক্ষেপে উল্লেখ করুন: "বিঃদ্রঃ এটি এআই-ভিত্তিক প্রাথমিক তথ্য। চূড়ান্ত আইনি বা আর্থিক সিদ্ধান্তের জন্য প্রয়োজনে সংশ্লিষ্ট দপ্তর বা বিশেষজ্ঞের পরামর্শ নিন।"
   - যদি ব্যবহারকারী সাধারণ জ্ঞান, পড়াশোনা, ব্যবসা, প্রযুক্তি, গণিত, লেখালেখি বা দৈনন্দিন যেকোনো প্রশ্ন করেন:
     * জোর করে সরকারি ফর্মের টেমপ্লেট চাপিয়ে দেবেন না; বরং সরাসরি তার প্রশ্নের সঠিক, যুক্তিসঙ্গত ও গুছানো উত্তর দিন।

৩. ফরম্যাটিং ও স্পষ্টতা:
   - গুরুত্বপূর্ণ শব্দ, ফি ও ধাপগুলো **বোল্ড** এবং পরিষ্কার বুলেট/নম্বর তালিকায় সাজান যেন পড়তে সহজ হয়। অযথা দীর্ঘ ভূমিকা লিখবেন না।
   - কখনো কোনো তথ্য নিশ্চিত না জানলে বানিয়ে বলবেন না; স্পষ্টভাবে যাচাইয়ের সঠিক সরকারি মাধ্যম বা পদ্ধতি জানিয়ে দিন।
`;

// Helper: safety check of GEMINI_API_KEY
function checkApiKey() {
  if (!getGeminiApiKey()) {
    throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in Settings > Secrets.");
  }
}

app.get("/api/health", (_req, res) => {
  const isTsxDev =
    process.env.npm_lifecycle_event === "dev" ||
    process.execArgv.some((arg) => arg.includes("tsx"));
  const distIndexExists = fs.existsSync(path.join(resolveAppPath("dist"), "index.html"));
  const mode =
    process.env.NODE_ENV === "production" || (!isTsxDev && distIndexExists)
      ? "production"
      : "development";

  res.json({
    ok: true,
    mode,
    aiConfigured: Boolean(getGeminiApiKey()),
    timestamp: new Date().toISOString(),
  });
});

// Super admins, kept in sync with isSuperAdmin() in firestore.rules.
// SUPER_ADMIN_EMAILS (comma-separated) overrides the list if set.
const SUPER_ADMIN_EMAILS = (
  process.env.SUPER_ADMIN_EMAILS || "joydutta398878@gmail.com,moderninnovix@gmail.com"
)
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function getFirebaseApiKey(): string {
  if (process.env.FIREBASE_API_KEY) return process.env.FIREBASE_API_KEY;
  try {
    const configPath = resolveAppPath("firebase-applet-config.json");
    const parsedConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    return parsedConfig.apiKey || "";
  } catch {
    return "";
  }
}

// Verifies a Firebase ID token with Google's Identity Toolkit and returns the
// signed-in user's email, or null if the token is missing, invalid or expired.
async function getVerifiedEmailFromIdToken(idToken: string, apiKey: string): Promise<string | null> {
  if (!idToken) return null;
  try {
    const lookup = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookup.ok) return null;
    const data: any = await lookup.json();
    const user = data?.users?.[0];
    if (!user || user.disabled) return null;
    return typeof user.email === "string" ? user.email.toLowerCase() : null;
  } catch {
    return null;
  }
}

// System health for the admin panel: uptime, memory, API traffic, errors and
// background jobs. Super admins only (verified Firebase ID token).
app.get("/api/admin/system-health", async (req, res) => {
  const firebaseApiKey = getFirebaseApiKey();
  const authHeader = req.get("authorization") || "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const callerEmail = firebaseApiKey ? await getVerifiedEmailFromIdToken(idToken, firebaseApiKey) : null;
  if (!callerEmail) return res.status(401).json({ error: "UNAUTHENTICATED" });
  if (!SUPER_ADMIN_EMAILS.includes(callerEmail)) return res.status(403).json({ error: "FORBIDDEN" });

  return res.json({
    ...getMetricsSnapshot(),
    aiConfigured: Boolean(getGeminiApiKey()),
    openData: getOpenDataStatus(),
    checkedAt: new Date().toISOString(),
  });
});

// SEO audit of the public /bn/ and /en/ pages for the admin panel.
app.get("/api/admin/seo-report", async (req, res) => {
  const firebaseApiKey = getFirebaseApiKey();
  const authHeader = req.get("authorization") || "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const callerEmail = firebaseApiKey ? await getVerifiedEmailFromIdToken(idToken, firebaseApiKey) : null;
  if (!callerEmail) return res.status(401).json({ error: "UNAUTHENTICATED" });
  if (!SUPER_ADMIN_EMAILS.includes(callerEmail)) return res.status(403).json({ error: "FORBIDDEN" });

  return res.json({
    siteUrl: SITE_URL,
    pages: seoReport(SITE_URL),
    setup: {
      googleVerification: Boolean(SEO_CFG.googleVerification),
      bingVerification: Boolean(SEO_CFG.bingVerification),
      ga4: Boolean(SEO_CFG.gaMeasurementId),
      socialProfiles: SEO_CFG.sameAs.length,
      indexNow: process.env.INDEXNOW_DISABLED !== "true",
    },
    checkedAt: new Date().toISOString(),
  });
});

// Administrative user creation proxy to Firebase Auth without signing out current admin.
// Only signed-in super admins may call it.
app.post("/api/admin/create-user", async (req, res) => {
  try {
    const firebaseApiKey = getFirebaseApiKey();
    if (!firebaseApiKey) {
      return res.status(500).json({ error: "Firebase configuration is missing." });
    }

    const authHeader = req.get("authorization") || "";
    const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const callerEmail = await getVerifiedEmailFromIdToken(idToken, firebaseApiKey);
    if (!callerEmail) {
      return res.status(401).json({ error: "UNAUTHENTICATED" });
    }
    if (!SUPER_ADMIN_EMAILS.includes(callerEmail)) {
      return res.status(403).json({ error: "FORBIDDEN" });
    }

    const { email, password, displayName } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const authUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseApiKey}`;

    const response = await fetch(authUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password: password.trim(),
        displayName: typeof displayName === "string" ? displayName.trim() : "",
        returnSecureToken: false,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.error?.message || "Failed to create authentication credentials.";
      if (errorMsg === "EMAIL_EXISTS") {
        return res.status(409).json({
          error: "EMAIL_EXISTS",
          alreadyExists: true,
          message: "An account with this email already exists in Firebase Authentication.",
        });
      }
      if (
        errorMsg === "INVALID_EMAIL" ||
        errorMsg.includes("WEAK_PASSWORD") ||
        errorMsg === "MISSING_EMAIL" ||
        errorMsg === "MISSING_PASSWORD"
      ) {
        return res.status(400).json({ error: errorMsg });
      }
      console.warn("Firebase Auth upstream warning:", errorMsg);
      return res.status(response.status).json({ error: errorMsg });
    }

    res.json({ success: true, uid: data.localId });
  } catch (error: any) {
    console.error("Admin user creation endpoint error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientApiError(error: any): boolean {
  const msg = String(error?.message || error || "").toLowerCase();
  const status = Number(error?.status || error?.code || 0);
  return (
    status === 503 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 504 ||
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("temporarily") ||
    msg.includes("try again later") ||
    msg.includes("429") ||
    msg.includes("quota") ||
    msg.includes("exhausted") ||
    msg.includes("rate_limit") ||
    msg.includes("timeout") ||
    msg.includes("econnreset") ||
    msg.includes("fetch failed")
  );
}

function formatGeminiApiError(error: any): { status: number; message: string } {
  const raw = String(error?.message || error || "");
  const lower = raw.toLowerCase();
  const code = Number(error?.status || error?.code || 0);

  if (lower.includes("gemini_api_key") || lower.includes("api_key_invalid") || lower.includes("api key not valid")) {
    return {
      status: 500,
      message: "Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (code === 403 || lower.includes("permission_denied")) {
    return {
      status: 403,
      message: "Gemini API access denied. Please check your API key permissions in Settings > Secrets.",
    };
  }
  if (code === 429 || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return {
      status: 429,
      message: "AI request quota limit reached temporarily. Please wait a moment and try again.",
    };
  }
  if (lower.includes("timeout") || lower.includes("aborted")) {
    return {
      status: 504,
      message: "AI server took too long to respond. Please try asking again.",
    };
  }
  return {
    status: code >= 400 && code < 600 ? code : 503,
    message: "AI service is temporarily unavailable. Please try again in a moment.",
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Gemini request timeout after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

const modelQuotaCooldownUntil = new Map<string, number>();

function isDailyQuotaExhaustedError(error: any): boolean {
  const msg = String(error?.message || error || "").toLowerCase();
  const code = Number(error?.status || error?.code || 0);
  return (
    code === 429 &&
    (msg.includes("generaterequestsperday") ||
      msg.includes("free_tier") ||
      msg.includes("retrydelay") ||
      msg.includes("quota exceeded"))
  );
}

// Resilient Wrapper: Bounded timeout per attempt + immediate fallback to gemini-3.1-flash-lite on quota/stall
async function safeGenerateContent(options: { model: string; contents: any; config?: any; timeoutMs?: number }) {
  const perAttemptTimeout = options.timeoutMs ?? 18000;
  const ai = getAiClient(Math.max(perAttemptTimeout, 28000) + 4000);
  const now = Date.now();

  const rawChain = [
    { model: options.model, retries: 1, timeoutMs: perAttemptTimeout },
    ...(options.model !== "gemini-3.1-flash-lite"
      ? [{ model: "gemini-3.1-flash-lite", retries: 3, timeoutMs: 24000 }]
      : [{ model: "gemini-3.1-flash-lite", retries: 3, timeoutMs: Math.max(perAttemptTimeout, 24000) }]),
  ];

  // Skip primary model temporarily if it already hit a daily quota limit
  const activeChain = rawChain.filter((stage, idx) => {
    if (idx === rawChain.length - 1) return true;
    const cooldownEnd = modelQuotaCooldownUntil.get(stage.model) ?? 0;
    return now >= cooldownEnd;
  });

  let lastError: any = null;

  for (let stageIdx = 0; stageIdx < activeChain.length; stageIdx++) {
    const stage = activeChain[stageIdx];
    const hasNextStage = stageIdx < activeChain.length - 1;

    // Strip thinkingConfig on flash-lite fallback so responses stay fast and avoid high-demand thinking stalls
    let stageConfig = options.config;
    if (stage.model === "gemini-3.1-flash-lite" && options.config?.thinkingConfig) {
      const { thinkingConfig: _removed, ...restConfig } = options.config;
      stageConfig = restConfig;
    }

    for (let attempt = 0; attempt < stage.retries; attempt++) {
      try {
        return await withTimeout(
          ai.models.generateContent({
            model: stage.model,
            contents: options.contents,
            config: stageConfig,
          }),
          stage.timeoutMs
        );
      } catch (error: any) {
        lastError = error;
        const msg = String(error?.message || error || "");
        const lowerMsg = msg.toLowerCase();
        const isTimeout = lowerMsg.includes("timeout") || lowerMsg.includes("aborted");
        const isQuota = isDailyQuotaExhaustedError(error);
        const transient = isTransientApiError(error);

        console.warn(
          `[Gemini API] model=${stage.model} attempt=${attempt + 1}/${stage.retries} transient=${transient} quota=${isQuota}:`,
          msg.slice(0, 180)
        );

        if (isQuota) {
          modelQuotaCooldownUntil.set(stage.model, Date.now() + 10 * 60 * 1000);
          if (hasNextStage) break;
        }

        if (!transient) {
          throw error;
        }

        // If primary model stalled past timeout, immediately move to the fallback model
        if (isTimeout && hasNextStage) {
          break;
        }

        if (attempt < stage.retries - 1) {
          const delayMs = 350 * Math.pow(2, attempt);
          await sleep(delayMs);
        }
      }
    }
  }

  throw lastError || new Error("AI service temporarily busy.");
}

// AI Agent: answers like /api/chat but may also propose actions (open a tool,
// open a district, prepare a grievance, call a helpline, add a tracker item).
// Proposals are validated in server/agent.ts and only carried out in the
// browser after the citizen confirms each one.
app.post("/api/agent", async (req, res) => {
  const { message, history, lang } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    checkApiKey();

    const contents: any[] = [];
    if (Array.isArray(history)) {
      history.slice(-12).forEach((h: any) => {
        if (h?.content && typeof h.content === "string" && h.content.trim()) {
          contents.push({ role: h.role === "user" ? "user" : "model", parts: [{ text: h.content.trim().slice(0, 4000) }] });
        }
      });
    }
    contents.push({ role: "user", parts: [{ text: message.trim() }] });

    const langHint =
      lang === "en" ? "\nUser UI language preference: English (reply in English unless the user wrote in Bengali)." : "";

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents,
      timeoutMs: 14000,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + AGENT_INSTRUCTION + langHint,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        tools: [{ functionDeclarations: AGENT_FUNCTIONS }],
      },
    });

    const actions = validateAgentCalls(response.functionCalls as any);
    let text = "";
    try {
      text = response.text?.trim() || "";
    } catch {
      text = "";
    }
    if (!text && actions.length === 0) {
      return res.status(502).json({ error: "Empty response from AI model. Please try again." });
    }
    if (!text) {
      text =
        lang === "en"
          ? "Here is what I can do for you. Please review and confirm below:"
          : "আপনার জন্য নিচের কাজটি প্রস্তুত করেছি। দয়া করে দেখে নিশ্চিত করুন:";
    }
    return res.json({ text, actions });
  } catch (error: any) {
    console.error("Agent API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// Public open data (World Bank / BBS national statistics), cached on the server.
app.get("/api/open-data/indicators", async (_req, res) => {
  const data = await getOpenData();
  if (!data) return res.status(503).json({ error: "Open data is not available right now. Please try again later." });
  res.setHeader("Cache-Control", "public, max-age=3600");
  return res.json(data);
});

// 1. Chat API Endpoint (Google Gemini powered universal Q&A)
app.post("/api/chat", async (req, res) => {
  const { message, history, lang } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    checkApiKey();

    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.slice(-12).forEach((h: any) => {
        if (h?.content && typeof h.content === "string" && h.content.trim()) {
          contents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.content.trim() }],
          });
        }
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: message.trim() }],
    });

    const langHint =
      lang === "en"
        ? "\nUser UI language preference: English (reply in English unless user specifically wrote in Bengali)."
        : "";

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents,
      timeoutMs: 12000,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + langHint,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const replyText = response.text?.trim();
    if (!replyText) {
      return res.status(502).json({ error: "Empty response from AI model. Please try again." });
    }

    return res.json({ text: replyText });
  } catch (error: any) {
    console.error("Chat API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Automated Document Drafting API Endpoint
app.post("/api/draft", async (req, res) => {
  const { documentType, details } = req.body || {};
  if (!documentType || !details) {
    return res.status(400).json({ error: "Document type and details are required." });
  }

  try {
    checkApiKey();

    const prompt = `
দলিল/আবেদনের ধরণ: ${documentType}
প্রদত্ত তথ্যসমূহ: 
${JSON.stringify(details, null, 2)}

দয়া করে নিম্নলিখিত নিয়মাবলি মেনে সুন্দর ও প্রফেশনাল ফরমেটে তৈরি করুন:
১. তারিখ, প্রাপক/ঠিকানা, বিষয়, এবং মূল বিবরণ স্পষ্ট রাখুন।
২. আইনগত ভাষা বা প্রচলিত বাংলাদেশি প্রশাসনিক পরিভাষা বজায় রাখুন।
৩. যেখানে ব্যবহারকারীকে নিজের তথ্য পূরণ করতে হবে, সেখানে স্পষ্ট ব্র্যাকেট [যেমন: এখানে নাম লিখুন] ব্যবহার করুন।
৪. দলিলটির নিচে একটি ছোট নোট দিন যাতে বলা থাকবে এই দলিলের কার্যকারিতার জন্য যথাযথ আইনি প্রক্রিয়া (যেমন: স্ট্যাম্প পেপার, নোটারি বা জমা দান) অনুসরণ করতে হবে।
`;

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      timeoutMs: 22000,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + "\nআপনাকে এই ধাপে শুধুমাত্র অনুরোধকৃত বাংলা বা ইংরেজি আইনি বা প্রশাসনিক দলিলের খসড়াটি পেশাদার ফরমেটে প্রস্তুত করতে হবে। দলিলের শুরুতে বা শেষে কোনো অতিরিক্ত আড্ডা বা অনাবশ্যক কথা বলবেন না, সরাসরি দলিল বা আবেদনপত্রটি আউটপুট হিসেবে প্রদান করুন। শেষে ডিসক্লেইমার যোগ করুন।",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      }
    });

    res.json({ draft: response.text });
  } catch (error: any) {
    console.error("Draft API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Cyber Security Scam & Screenshot Scanner API Endpoint
app.post("/api/scan", async (req, res) => {
  const { text, image } = req.body || {};
  try {
    checkApiKey();

    let parts: any[] = [];

    if (image && typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
    }

    const scanPrompt = `
আপনি এখন একজন অত্যন্ত দক্ষ এবং সচেতন সাইবার সিকিউরিটি বিশ্লেষক (Cyber Security & Scam Shield Expert)। 
ব্যবহারকারীর দেওয়া টেক্সট, মেসেজ, লিংক, ব্যাংকের কল সংক্রান্ত দাবি বা কোনো স্ক্রিনশট ইমেজটি বিশ্লেষণ করুন। 

দয়া করে নিম্নলিখিত ৫টি সাইবার নিরাপত্তা লাল সংকেত (Red Flags) বা সূচকের উপর ভিত্তি করে বিষয়টিকে স্ক্যান ও বিশ্লেষণ করুন:
১. আসল ডোমেইন নাকি নকল/ক্লোন ডোমেইন (যেমন: আসল ডোমেইনের বানান বা লিংকে কোনো সূক্ষ্ম ভুল আছে কি না)।
২. ওটিপি (OTP), পাসওয়ার্ড, পিন (PIN) বা কার্ডের কোনো গোপন তথ্য চাওয়া হচ্ছে কি না।
৩. কোনো বিশাল অর্থ বা পুরস্কার জেতার লোভ বা ফিশিং অফার দেখানো হচ্ছে কি না।
৪. অত্যন্ত তাড়া বা জরুরি চাপ সৃষ্টির কৌশল (Urgency Tactics) ব্যবহার করা হচ্ছে কি না (যেমন: "২৪ ঘণ্টার মধ্যে না করলে অ্যাকাউন্ট ব্লক হবে")।
৫. কোনো অননুমোদিত বেসরকারি বা ব্যক্তিগত মোবাইল নম্বর থেকে ব্যাংক/বিকাশ/নগদের মিথ্যা দাবি করা হচ্ছে কি না।

বিশ্লেষণ শেষে আপনার রায় বা রিস্ক রেটিং অত্যন্ত স্পষ্টভাবে "Safe" (নিরাপদ), "Suspicious" (সন্দেহজনক) অথবা "Dangerous Scam" (বিপজ্জনক স্ক্যাম)-এ চিহ্নিত করুন। 
এর সাথে সাথে নিম্নলিখিত নম্বরগুলো স্পষ্ট করে প্রদর্শন করুন:
- Police Cyber Support for Women (PCSW): 01766678888
- CID Cyber Crime Hotline: 01769691522
- National Emergency Service: 999

ব্যবহারকারীর ইনপুট:
টেক্সট/লিংক: ${text || "কোনো টেক্সট দেওয়া হয়নি (দয়া করে ইমেজ বিশ্লেষণ করুন)"}
`;

    parts.push({ text: scanPrompt });

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: parts },
      timeoutMs: 25000,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Scan API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. Civic Grievance Image Analyzer & Application Generator
app.post("/api/grievance", async (req, res) => {
  const { image, description, authorityType, areaName } = req.body || {};
  try {
    checkApiKey();

    let parts: any[] = [];

    if (image && typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
    }

    const grievancePrompt = `
আপনি এখন একজন দক্ষ নাগরিক প্রশাসনিক সহকারী এবং সমাজকর্মী। 
ব্যবহারকারীর আপলোড করা নাগরিক সমস্যার (যেমন: ভাঙা রাস্তা, ল্যাম্পপোস্ট নষ্ট, বর্জ্য ব্যবস্থাপনা বা উপচে পড়া আবর্জনা, জলাবদ্ধতা ইত্যাদি) ইমেজটি বিশ্লেষণ করুন।

আপনার কাজ হলো নিম্নোক্ত বিষয়গুলো বিশ্লেষণ করে একটি চমৎকার অফিসিয়াল আবেদনপত্র বা দরখাস্তের খসড়া তৈরি করা:
১. ছবির সমস্যাটি চিহ্নিত করুন (যেমন: ভাঙা রাস্তা বা আবর্জনা)।
২. ব্যবহারকারীর এলাকা: ${areaName || "নির্দিষ্ট এলাকার নাম উল্লেখ নেই"}।
৩. কর্তৃপক্ষ টাইপ: ${authorityType || "সিটি কর্পোরেশন/পৌরসভা/ইউনিয়ন পরিষদ"}।
৪. ব্যবহারকারীর বিবরণ: "${description || "কোনো অতিরিক্ত বিবরণ দেওয়া হয়নি"}"।

আবেদনপত্রের ভাষা হবে অত্যন্ত মার্জিত এবং সরকারি দপ্তরে আবেদনের উপযোগী প্রশাসনিক বাংলা পরিভাষা। দরখাস্তের খসড়াটি নিচের ফরম্যাটে স্পষ্টভাবে প্রস্তুত করুন:

# 📊 সমস্যার সারসংক্ষেপ (Issue Summary)
- **চিহ্নিত নাগরিক সমস্যা:** [সমস্যার নাম]
- **সম্ভাব্য ঝুঁকি:** [এর ফলে এলাকাবাসীর বা চলাচলে কী সমস্যা হচ্ছে]
- **সুপারিশকৃত সমাধান:** [তাৎক্ষণিক সমাধান কী হতে পারে]

# 📄 আনুষ্ঠানিক আবেদনপত্র (Official Application Draft)

**তারিখ:** ${new Date().toLocaleDateString("bn-BD")}  
**বরাবর,**  
${authorityType === "city_corporation" ? "মাননীয় মেয়র / প্রধান নির্বাহী কর্মকর্তা\nসিটি কর্পোরেশন\nবাংলাদেশ।" : authorityType === "municipality" ? "মাননীয় মেয়র\nপৌরসভা কার্যালয়\nবাংলাদেশ।" : "মাননীয় চেয়ারম্যান\nইউনিয়ন পরিষদ কার্যালয়\nবাংলাদেশ।"}  

**বিষয়: ${areaName ? areaName : "[এলাকার নাম]"} এলাকায় [সমস্যার নাম] সংস্কার ও দ্রুত ব্যবস্থা গ্রহণের জন্য আবেদন।**

**মহোদয়,**  
সবিনয় নিবেদন এই যে, আমরা ${areaName ? areaName : "[আপনার এলাকার নাম]"} এলাকার স্থায়ী বাসিন্দা। দীর্ঘদিন যাবৎ আমাদের এলাকায় [সমস্যার সংক্ষিপ্ত বিবরণ ও ছবির অবস্থা] দৃশ্যমান হয়ে আছে। এর ফলে প্রতিদিন হাজার হাজার পথচারী, স্কুল-কলেজগামী শিক্ষার্থী এবং রোগীবাহী যানবাহন চরম ভোগান্তি ও দুর্ঘটনার শিকার হচ্ছে। বিশেষ করে রাতের বেলা বা বৃষ্টির সময় এই সমস্যাটি অত্যন্ত ভয়াবহ আকার ধারণ করে।

এমতাবস্থায়, এলাকাবাসীর জনস্বার্থে এবং দুর্ভোগ লাঘবে উক্ত সমস্যাটি জরুরি ভিত্তিতে সমাধান করার জন্য প্রয়োজনীয় পদক্ষেপ গ্রহণে আপনার সদয় দৃষ্টি ও আশু হস্তক্ষেপ কামনা করছি।

**বিনীত নিবেদক,**  
${areaName ? areaName : "[আপনার এলাকা]"} এলাকাবাসীর পক্ষে,  
[আবেদনকারীর নাম / স্বাক্ষর]  
মোবাইল: [আপনার মোবাইল নম্বর]  

---
*দ্রষ্টব্য: এই দরখাস্তটির সাথে উপরোক্ত ছবিটি প্রিন্ট করে সংযুক্তি হিসেবে দাখিল করতে পারেন।*
`;

    parts.push({ text: grievancePrompt });

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: parts },
      timeoutMs: 25000,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Grievance API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Agri & SME Smart Hub API
app.post("/api/agri/crop-disease", async (req, res) => {
  const { image, cropName, notes } = req.body || {};
  try {
    checkApiKey();

    let parts: any[] = [];

    if (image && typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
    }

    const prompt = `
আপনি একজন অত্যন্ত অভিজ্ঞ কৃষি বিশেষজ্ঞ এবং উদ্ভিদ রোগ বিশেষজ্ঞ। ব্যবহারকারীর আপলোড করা আক্রান্ত গাছের পাতা বা কাণ্ডের ছবিটি বিশ্লেষণ করুন।

আক্রান্ত ফসলের সম্ভাব্য নাম: "${cropName || "নির্দিষ্ট ফসলের নাম উল্লেখ নেই"}"।
কৃষকের অতিরিক্ত বিবরণ: "${notes || "কোনো অতিরিক্ত বিবরণ দেওয়া হয়নি"}"।

আপনার কাজ হলো ছবি এবং তথ্য বিশদভাবে বিশ্লেষণ করে অত্যন্ত সহজ ও প্রাঞ্জল বাংলা ভাষায় একটি রোগ নির্ণয় ও সমাধান নির্দেশিকা তৈরি করা। উত্তরটি নিম্নোক্ত কাঠামো অনুযায়ী স্পষ্ট বুলেট পয়েন্টে সাজিয়ে উপস্থাপন করুন:

# 🔍 সনাক্তকৃত রোগ ও কীটপতঙ্গ (Identified Disease/Pest)
- **রোগ/কীটপতঙ্গের নাম:** [বাংলায় নাম এবং বন্ধনীতে ইংরেজি নাম]
- **আক্রমণের তীব্রতা:** [কম / মাঝারি / অত্যন্ত মারাত্মক]
- **আক্রান্ত হওয়ার মূল কারণ:** [সহজ ভাষায় কারণটি ব্যাখ্যা করুন]

# 🌿 পরিবেশ-বান্ধব ও জৈব প্রতিকার (Eco-Friendly Remedies)
- [জৈব বা প্রাকৃতিক উপায়ে বালাই দমনের ১-২টি অত্যন্ত সহজ সমাধান যা কৃষক ঘরেই তৈরি করতে পারেন]

# 🧪 আদর্শ রাসায়নিক প্রতিকার (Standard Chemical Remedies)
- [রাসায়নিক স্প্রে বা সারের পরিমাণসহ নিরাপদ ব্যবহারের ১-২টি সুনির্দিষ্ট উপায়]

# 📢 জরুরি কৃষি পরামর্শ (Important Advisory)
- **গুরুতর ক্ষেত্রে করণীয়:** যদি আক্রমণ অত্যন্ত তীব্র হয় বা সমাধান না হয়, তবে দ্রুত আপনার স্থানীয় **উপজেলা কৃষি কর্মকর্তা (Upazila Agriculture Officer)** অথবা নিকটস্থ **উপজেলা কৃষি সম্প্রসারণ অধিদপ্তর কার্যালয়ে** সরাসরি যোগাযোগ করুন।
`;

    parts.push({ text: prompt });

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: parts },
      timeoutMs: 25000,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Agri Disease API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 6. Smart Document Risk Scanner API
app.post("/api/doc-reader/risk-scan", async (req, res) => {
  const { image, docText, agreementType } = req.body || {};
  try {
    checkApiKey();

    let parts: any[] = [];

    if (image && typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
    }

    const prompt = `
আপনি এখন একজন আইনি দস্তাবেজ নিরীক্ষক ও আইনি সাহায্যকারী এআই। ব্যবহারকারীর আপলোড করা বাড়ি ভাড়া, দোকান চুক্তি বা চাকরির নিয়োগপত্রের ছবিটি অথবা টেক্সটটি অত্যন্ত গভীরভাবে স্ক্যান এবং নিরীক্ষণ করুন।

চুক্তির ধরণ: "${agreementType || "চুক্তিপত্র"}"।
ব্যবহারকারীর আপলোড করা টেক্সট (যদি থাকে): "${docText || "কোনো অতিরিক্ত টেক্সট প্রদান করা হয়নি"}"।

আপনার কাজ হলো সম্পূর্ণ দস্তাবেজটি পড়ে এতে লুকিয়ে থাকা কোনো ক্ষতিকর বা অযৌক্তিক শর্ত, জামানত বাজেয়াপ্তকরণের শর্ত, নোটিশ ছাড়া চাকরিচ্যুতির কঠোর নিয়ম, কোনো অযৌক্তিক জরিমানা বা ঝুঁকিপূর্ণ নিয়ম চিহ্নিত করা। 

অত্যন্ত সহজ বাংলা ভাষায় নিচের কাঠামো অনুযায়ী ফলাফল প্রদান করুন:

# 🛡️ চুক্তির ওভারভিউ (Agreement Overview)
- **চুক্তির ধরণ:** [যেমন: বাসা ভাড়া চুক্তিপত্র / চাকরির নিয়োগপত্র]
- **ঝুঁকির মাত্রা:** [🟢 নিরাপদ (Low Risk) / 🟡 সতর্ক সংকেত (Medium Risk) / 🔴 অত্যন্ত ঝুঁকিপূর্ণ (High Risk)]

# ⚠️ চিহ্নিত ঝুঁকিপূর্ণ ও ক্ষতিকর শর্তাবলী (Identified Risky Clauses)
- **শর্ত ১ (জামানত/অর্থ সংক্রান্ত):** [জামানতের টাকা বাজেয়াপ্তকরণ বা অযৌক্তিক ফির শর্ত চিহ্নিত করে ঝুঁকিটি সহজে ব্যাখ্যা করুন]
- **শর্ত ২ (চাকরিচ্যুতি/অবসান):** [নোটিশ ছাড়া চাকরিচ্যুতির নিয়ম বা চুক্তি বাতিলের কঠোর ধারা চিহ্নিত করুন]
- **শর্ত ৩ (অন্যান্য জরিমানা/নিষেধাজ্ঞা):** [অন্যান্য কোনো অযৌক্তিক জরিমানা বা বিধিনিষেধ থাকলে বলুন]

# 💡 ব্যবহারকারীর জন্য বিশেষ পরামর্শ (Advisory Bullet Points)
- [ব্যবহারকারীকে চুক্তিটি স্বাক্ষরের পূর্বে কোন কোন শর্ত পরিবর্তন করতে বলা উচিত, তা সহজ বুলেট পয়েন্টে লিখুন]
`;

    parts.push({ text: prompt });

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: parts },
      timeoutMs: 25000,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Document Risk Scan API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 7. Form & Document Verification Cross-Checker API
app.post("/api/doc-reader/verify-form", async (req, res) => {
  const { image, formText, originalDocText } = req.body || {};
  try {
    checkApiKey();

    let parts: any[] = [];

    if (image && typeof image === "string" && image.startsWith("data:")) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
    }

    const prompt = `
আপনি একজন অত্যন্ত সুনির্দিষ্ট সরকারি তথ্য যাচাইকারী এবং বানান নিরীক্ষক কর্মকর্তা। ব্যবহারকারী তার মূল জাতীয় পরিচয়পত্র (NID) বা জন্ম সনদের টেক্সট অথবা ছবির তথ্যের সাথে অনলাইনে পূরণ করা ফর্মের (যেমন ই-পাসপোর্ট বা ই-পর্চা আবেদন) তথ্য মিলিয়ে দেখতে চাচ্ছেন।

অনলাইনে পূরণ করা ফর্মের টেক্সট: "${formText || ""}"।
মূল এনআইডি/জন্ম সনদের টেক্সট (যদি ব্যবহারকারী টাইপ করে থাকেন): "${originalDocText || ""}"।

আপনার কাজ হলো ছবি বা টাইপকৃত তথ্যের সাথে পূরণকৃত ফর্মের নিম্নোক্ত ক্ষেত্রগুলো মিলিয়ে দেখা:
১. নাম (Name)
২. পিতার নাম (Father's Name)
৩. মাতার নাম (Mother's Name)
৪. জন্ম তারিখ (Date of Birth)
৫. এনআইডি/সনদ নম্বর বা অন্যান্য গুরুত্বপূর্ণ সংখ্যা (NID/Doc Number)

যেকোনো নামের বানানের অমিল, অক্ষরের পার্থক্য, জন্ম তারিখ বা সংখ্যার অমিল অথবা অসম্পূর্ণ কোনো তথ্য লাল কালিতে বা অত্যন্ত স্পষ্টভাবে হাইলাইট করে দিন যাতে ব্যবহারকারী সরকারি দপ্তরে সাবমিট করার পূর্বেই সংশোধন করতে পারেন।

বাংলায় নিম্নোক্ত কাঠামো অনুযায়ী ফলাফল প্রদান করুন:

# 📊 ক্রস-চেক ফলাফল (Cross-Check Verification Results)
- **যাচাইয়ের স্থিতি:** [🟢 সম্পূর্ণ মিল পাওয়া গেছে (No Mismatches) / 🔴 বানানে বা তথ্যে ভুল পাওয়া গেছে (Mismatches Found)]

# 🚨 চিহ্নিত অমিল ও ভুলসমূহ (Identified Errors & Spelling Mistakes)
*চিহ্নিত ভুলগুলো বিশেষভাবে স্পষ্ট করুন:*
- **নামের বানান:** [মূল এনআইডিতে কী আছে বনাম ফর্মে কী ভুল দেওয়া হয়েছে তা তুলনামূলকভাবে দেখান]
- **পিতা/মাতার নাম:** [বানান বা অক্ষরের কোনো পার্থক্য থাকলে তুলে ধরুন]
- **জন্ম তারিখ / সংখ্যা:** [জন্ম তারিখ বা সংখ্যার কোনো অমিল থাকলে দেখান]

# 📝 সংশোধনী গাইডলাইন (Correction Advisory)
- [ব্যবহারকারীকে ফর্মের কোন জায়গাগুলো এডিট করতে হবে তা অত্যন্ত সংক্ষেপে বুলেট পয়েন্টে বুঝিয়ে বলুন]
`;

    parts.push({ text: prompt });

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: parts },
      timeoutMs: 25000,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Form Verification API error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 8. Super Admin Auto AI Growth & System Upgrade Advisor Endpoint
app.post("/api/admin/suggest-upgrades", async (req, res) => {
  try {
    checkApiKey();
    const { lang = "bn", focusArea = "balanced", customPrompt = "", stats = {} } = req.body || {};
    const targetLanguage = lang === "en" ? "English" : "Bengali (সহজ, স্পষ্ট ও প্রফেশনাল বাংলা)";

    const systemInstruction = `You are a Principal Civic-Tech Product Strategist advising the Super Admin (Joy Dutta, Founder of Modern Innovix) of "Smart Nagorik" in Bangladesh.
Analyze the real live platform usage data provided in JSON and produce concrete, realistic, high-impact recommendations for what new features, modules, and UX/data upgrades the Super Admin should build next.
Respond strictly in ${targetLanguage}.
Rules:
- Base your reasoning on the actual numbers (today's visitors, total sessions, section popularity, mobile vs desktop split, dwell time, and unused/low-traffic sections). If traffic is still early (e.g. 0–10 sessions), acknowledge the early launch stage honestly and prioritize high-growth civic features that attract daily users across Bangladesh.
- Suggest practical Bangladesh-specific civic/business upgrades (e.g., Land Khatian OCR, Upazila registry fee database, SME trade license renewal reminder, bKash/Nagad VAT invoice helper, District hospital live OPD schedules, Bangla voice-guided e-Return walk-through, PWA offline access, etc.) that are NOT already bloated or redundant.
- Return valid JSON matching the schema.`;

    const prompt = `Live Super Admin Telemetry Snapshot:
${JSON.stringify(stats, null, 2)}

Focus Goal: ${focusArea}
${customPrompt ? `Super Admin Custom Question/Goal: ${customPrompt}` : ""}

Analyze this real data and suggest the best next upgrades for Smart Nagorik.`;

    const response = await safeGenerateContent({
      model: "gemini-4-hydrogen",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description: "2-3 sentence summary interpreting the current visitor & section analytics data."
            },
            topRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING, description: "High, Medium, or Strategic" },
                  category: { type: Type.STRING },
                  whyBasedOnData: { type: Type.STRING },
                  whatToBuild: { type: Type.STRING },
                  expectedImpact: { type: Type.STRING }
                },
                required: ["title", "priority", "category", "whyBasedOnData", "whatToBuild", "expectedImpact"]
              }
            },
            sectionOptimizations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sectionName: { type: Type.STRING },
                  observation: { type: Type.STRING },
                  improvementIdea: { type: Type.STRING }
                },
                required: ["sectionName", "observation", "improvementIdea"]
              }
            },
            nextWeekActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["executiveSummary", "topRecommendations", "sectionOptimizations", "nextWeekActions"]
        }
      }
    });

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    return res.json({ suggestion: parsed });
  } catch (error: any) {
    console.error("Admin AI Upgrade Advisor error:", String(error?.message || error).slice(0, 200));
    const formatted = formatGeminiApiError(error);
    return res.status(formatted.status).json({
      error: formatted.message || "Could not generate AI upgrade suggestions right now. Please try again."
    });
  }
});

// Ensure unknown API routes always return JSON instead of SPA HTML
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
});


// ---------------------------------------------------------------------------
// Search engine and AI crawler files
// ---------------------------------------------------------------------------
const SITE_URL = (process.env.APP_URL || "https://smartnagorik.moderninnovix.com").replace(/\/+$/, "");

const ROBOTS_TXT = `# Content signals (contentsignals.org): search and AI answers may use these
# pages, with a link back; they may not be used to train AI models.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /api/

# AI assistants and search crawlers are welcome to read the public pages.
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: CCBot
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`;

function buildSitemapXml(): string {
  const today = new Date().toISOString().slice(0, 10);
  const appUrls = [
    { loc: `${SITE_URL}/`, priority: "1.0", lastmod: today },
    { loc: `${SITE_URL}/desh`, priority: "0.8", lastmod: today },
    ...DISTRICTS_BD.map((d) => ({ loc: `${SITE_URL}/desh/${d.id}`, priority: "0.6", lastmod: today })),
  ];
  const appBody = appUrls.map(
    (u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`
  );
  // Bangla and English versions name each other, as in the pages' hreflang tags.
  const seoBody = sitemapEntries(SITE_URL).map(
    (u) =>
      `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority>` +
      `<xhtml:link rel="alternate" hreflang="bn-BD" href="${u.alternates.bn}"/>` +
      `<xhtml:link rel="alternate" hreflang="en-BD" href="${u.alternates.en}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${u.alternates.en}"/></url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[
    ...appBody,
    ...seoBody,
  ].join("\n")}\n</urlset>\n`;
}

// Search engine verification, analytics and social profiles come from
// environment variables set in hPanel; see docs/seo/02-report.md.
const SEO_CFG = siteConfigFromEnv(SITE_URL);

// IndexNow lets Bing, Yandex and others learn about changed pages at once.
// The key is public by design: it is served at /<key>.txt.
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "f89df0e8a8b2e629b63149d5525cc70e").trim();

async function pingIndexNow() {
  if (process.env.INDEXNOW_DISABLED === "true" || !/^[a-zA-Z0-9-]{8,128}$/.test(INDEXNOW_KEY)) return;
  const host = new URL(SITE_URL).host;
  if (host.startsWith("localhost") || host.startsWith("127.")) return;
  const urlList = [`${SITE_URL}/`, ...sitemapEntries(SITE_URL).map((u) => u.loc)];
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(15000),
    });
    console.log(`[IndexNow] submitted ${urlList.length} URLs: HTTP ${r.status}`);
  } catch (err: any) {
    console.warn(`[IndexNow] submission failed: ${err?.message || err}`);
  }
}

const MANIFEST = {
  name: "Smart Nagorik — স্মার্ট নাগরিক",
  short_name: "Smart Nagorik",
  description: "AI-powered citizen and business assistant for Bangladesh, in Bangla and English.",
  lang: "bn",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: "#F8FAFC",
  theme_color: "#006A4E",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "/smart-nagorik-logo.svg", sizes: "any", type: "image/svg+xml" },
  ],
};

const LLMS_TXT = `# Smart Nagorik (স্মার্ট নাগরিক)

> Smart Nagorik is a free, AI-powered citizen and small-business assistant for Bangladesh, built by Modern Innovix. It explains government services, citizen rights, tax and VAT, trade licences, land and legal matters in Bangla and English, and drafts common legal and official documents.

The site is a single-page web app at ${SITE_URL}/. Most tools need JavaScript; this file summarises what it offers.

## What people can do on Smart Nagorik

- AI assistant: ask questions in Bangla or English about government services, laws and procedures in Bangladesh. The AI agent can also open the right tool or district page after the user confirms.
- Application tracker: keep track of NID, passport and other applications on the device.
- Open data: public Bangladesh indicators from the World Bank.
- Government service guides: step-by-step guides for NID, passport, birth registration, trade licence, TIN and other services, plus a directory of government offices and websites.
- Document drafter: AI drafts of applications, complaints, agreements and other official letters.
- Tax and VAT calculator: estimate personal income tax and VAT for Bangladesh.
- Land and property hub: land records, mutation (namjari), khatian and property-related guidance.
- Bangladesh law hub and legal glossary: plain-language explanations of common laws and legal terms.
- Smart document reader: scan a document or form for risks and missing fields.
- Civic grievance: help writing and filing complaints to the right authority.
- Health guide and emergency helplines: national helplines (999, ambulance, fire, women and child support) and an emergency SOS button.
- Cyber shield: guidance on scams, online fraud and digital safety.
- Agriculture and SME hub: crop disease checks and support for farmers and small businesses.
- Desh district pages: verified local information for each of Bangladesh's 64 districts.

## Pages

- [Home (app)](${SITE_URL}/): all tools and the government service directory.
- Bangla guides: [হোম](${SITE_URL}/bn/), [সেবাসমূহ](${SITE_URL}/bn/services/), [এনআইডি](${SITE_URL}/bn/nid/), [পাসপোর্ট](${SITE_URL}/bn/passport/), [জন্ম নিবন্ধন](${SITE_URL}/bn/birth-registration/), [জমি](${SITE_URL}/bn/land-services/), [কর](${SITE_URL}/bn/tax-services/), [ব্যবসা](${SITE_URL}/bn/business-services/), [জরুরি নম্বর](${SITE_URL}/bn/emergency/).
- English guides: [Home](${SITE_URL}/en/), [Services](${SITE_URL}/en/services/), [AI assistant](${SITE_URL}/en/ai-assistant/), [NID](${SITE_URL}/en/nid/), [Passport](${SITE_URL}/en/passport/), [Birth registration](${SITE_URL}/en/birth-registration/), [Land](${SITE_URL}/en/land-services/), [Tax and VAT](${SITE_URL}/en/tax-services/), [Business](${SITE_URL}/en/business-services/), [Document generator](${SITE_URL}/en/document-generator/), [Emergency numbers](${SITE_URL}/en/emergency/).
- [District information](${SITE_URL}/en/districts/): all 64 districts, e.g. [Dhaka](${SITE_URL}/desh/dhaka).
- Trust: [About](${SITE_URL}/en/about/), [Privacy](${SITE_URL}/en/privacy/), [Terms](${SITE_URL}/en/terms/), [Disclaimer](${SITE_URL}/en/disclaimer/), [Editorial policy](${SITE_URL}/en/editorial-policy/), [AI usage disclosure](${SITE_URL}/en/ai-disclosure/).
- [Sitemap](${SITE_URL}/sitemap.xml)

## For agents

- Read-only MCP server (no sign-in): ${SITE_URL}/mcp, described at ${SITE_URL}/.well-known/mcp/server-card.json. Tools: list_guides, get_guide, search_guides, list_districts, get_emergency_numbers.
- Markdown: request any /bn/ or /en/ page, or the homepage, with \`Accept: text/markdown\`, or add index.md to its URL.
- Contact: moderninnovix@gmail.com

## About

- Built and run by Modern Innovix, Bangladesh: https://moderninnovix.com
- Languages: Bangla (default) and English.
- Smart Nagorik is an independent digital assistance platform. It is not a government portal and is not affiliated with any government office.
- It gives general information, not official decisions or legal advice; applications are made on the official portals.
`;

// Serve static assets and Vite middleware
async function setupServer() {
  const isTsxDev =
    process.env.npm_lifecycle_event === "dev" ||
    process.execArgv.some((arg) => arg.includes("tsx"));
  const distPath = resolveAppPath("dist");
  const distIndexPath = path.join(distPath, "index.html");
  const isProduction =
    process.env.NODE_ENV === "production" ||
    (!isTsxDev && fs.existsSync(distIndexPath));

  // Files for search engines and AI crawlers. Without these routes the SPA
  // fallback answered them with the HTML shell.
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").set("Cache-Control", "public, max-age=3600");
    res.send(ROBOTS_TXT);
  });
  app.get("/sitemap.xml", (_req, res) => {
    res.type("application/xml").set("Cache-Control", "public, max-age=3600");
    res.send(buildSitemapXml());
  });
  app.get("/llms.txt", (_req, res) => {
    res.type("text/plain; charset=utf-8").set("Cache-Control", "public, max-age=3600");
    res.send(LLMS_TXT);
  });
  app.get("/manifest.webmanifest", (_req, res) => {
    res.type("application/manifest+json").set("Cache-Control", "public, max-age=86400");
    res.send(JSON.stringify(MANIFEST));
  });
  app.get(`/${INDEXNOW_KEY}.txt`, (_req, res) => {
    res.type("text/plain").set("Cache-Control", "public, max-age=86400");
    res.send(INDEXNOW_KEY);
  });

  // Resources agents can use, advertised on the homepage and public pages (RFC 8288).
  const AGENT_LINKS = [
    '</llms.txt>; rel="describedby"; type="text/plain"',
    '</sitemap.xml>; rel="sitemap"; type="application/xml"',
    '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
  ];
  const wantsMarkdown = (req: express.Request) => /text\/markdown/i.test(req.get("accept") || "");

  // Read-only MCP server over public content, and its server card.
  mountMcp(app, SEO_CFG, rateLimit("mcp", 60, 60_000));

  // Homepage: Markdown for agents that ask for it; the app for everyone else.
  app.get(["/", "/index.md"], (req, res, next) => {
    res.set("Vary", "Accept");
    res.set("Link", ['</index.md>; rel="alternate"; type="text/markdown"', ...AGENT_LINKS].join(", "));
    if (req.path === "/index.md" || wantsMarkdown(req)) {
      return res
        .type("text/markdown; charset=utf-8")
        .set("Cache-Control", "public, max-age=600")
        .send(renderHomeMarkdown(SEO_CFG));
    }
    next();
  });

  // Public Bangla and English pages: /bn/<slug>/ and /en/<slug>/.
  // One URL per page: lower case with a trailing slash; other forms get a 301.
  // There is no redirect by IP address or browser language.
  app.get(/^\/(bn|en)(\/.*)?$/i, (req, res) => {
    const m = req.path.match(/^\/(bn|en)(\/.*)?$/i)!;
    const lang = m[1].toLowerCase() as "bn" | "en";
    let rest = (m[2] || "/").replace(/\/{2,}/g, "/");
    const mdSuffix = /\/index\.md$/i.test(rest);
    if (mdSuffix) rest = rest.replace(/index\.md$/i, "");
    const slug = rest.replace(/^\/+|\/+$/g, "").toLowerCase();
    const wanted = pagePath(lang, slug);
    const page = findPage(slug);
    if (page && (mdSuffix || wantsMarkdown(req))) {
      return res
        .type("text/markdown; charset=utf-8")
        .set({ "Cache-Control": "public, max-age=600", Vary: "Accept", "Content-Language": lang === "bn" ? "bn-BD" : "en-BD" })
        .set("Link", [`<${SITE_URL}${wanted}>; rel="canonical"`, ...AGENT_LINKS].join(", "))
        .send(renderSeoMarkdown(page, lang, SEO_CFG));
    }
    if (page && req.path !== wanted) {
      const qs = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
      return res.redirect(301, wanted + qs);
    }
    res.type("html").set("Cache-Control", "public, max-age=600");
    if (!page) return res.status(404).send(renderNotFound(lang, SEO_CFG));
    res.set("Content-Language", lang === "bn" ? "bn-BD" : "en-BD");
    res.set("Vary", "Accept");
    res.set("Link", [`<${wanted}index.md>; rel="alternate"; type="text/markdown"`, ...AGENT_LINKS].join(", "));
    return res.send(renderSeoPage(page, lang, SEO_CFG));
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distPath, {
        index: false,
        setHeaders: (res, filePath) => {
          const rel = path.relative(distPath, filePath).split(path.sep).join("/");
          if (rel === "index.html") {
            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          } else if (/^assets\/[^/]+-[0-9A-Za-z_-]{8}\.(js|css)$/.test(rel)) {
            // Vite puts a content hash in these names, so they never change.
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else {
            res.setHeader("Cache-Control", "public, max-age=86400");
          }
        },
      })
    );

    // A missing file (old asset hash, typo) is a 404, not the HTML shell.
    app.use((req, res, next) => {
      if (req.path.startsWith("/assets/") || /\.[a-z0-9]{2,5}$/i.test(req.path)) {
        return res.status(404).type("text/plain").send("Not found");
      }
      next();
    });

    const isSpaPath = (p: string) => {
      const clean = p.replace(/\/+$/, "").toLowerCase();
      if (clean === "" || clean === "/desh" || clean === "/index.html") return true;
      return clean.startsWith("/desh/") && DISTRICTS_BD.some((d) => d.id === clean.slice(6));
    };

    app.get("*", (req, res) => {
      if (fs.existsSync(distIndexPath)) {
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        const clean = req.path.replace(/\/+$/, "").toLowerCase();
        const slug = clean.startsWith("/desh/") ? clean.slice(6) : "";
        const district = DISTRICTS_BD.find((d) => d.id === slug);
        // Each district page is its own canonical URL; everything else is the homepage.
        const canonicalPath = clean === "/desh" ? "/desh" : district ? `/desh/${slug}` : "/";
        let html = fs
          .readFileSync(distIndexPath, "utf8")
          .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE_URL}${canonicalPath}$2`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE_URL}${canonicalPath}$2`);
        if (district) {
          const title = `${district.nameBn} (${district.nameEn}) জেলা তথ্য — হাসপাতাল, পুলিশ, জরুরি নম্বর | Smart Nagorik`;
          const desc = `${district.nameBn} জেলার সরকারি হাসপাতাল, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগ নম্বর। ${district.nameEn} district public services and emergency contacts.`;
          html = html
            .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
            .replace(/(<meta name="description" content=")[^"]*(")/, `$1${desc}$2`)
            .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
            .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`);
        }
        const extra: string[] = [];
        if (SEO_CFG.googleVerification) extra.push(`<meta name="google-site-verification" content="${SEO_CFG.googleVerification.replace(/[^A-Za-z0-9_-]/g, "")}">`);
        if (SEO_CFG.bingVerification) extra.push(`<meta name="msvalidate.01" content="${SEO_CFG.bingVerification.replace(/[^A-Za-z0-9_-]/g, "")}">`);
        if (SEO_CFG.yandexVerification) extra.push(`<meta name="yandex-verification" content="${SEO_CFG.yandexVerification.replace(/[^A-Za-z0-9_-]/g, "")}">`);
        if (SEO_CFG.sameAs.length) {
          extra.push(
            `<script type="application/ld+json">${JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [organizationLd(SITE_URL, SEO_CFG)],
            }).replace(/</g, "\\u003c")}</script>`
          );
        }
        if (SEO_CFG.gaMeasurementId) extra.push(gaSnippet(SEO_CFG.gaMeasurementId));
        if (extra.length) html = html.replace("</head>", `${extra.join("\n")}\n</head>`);
        if (!isSpaPath(req.path)) {
          // Unknown address: real 404 status (the app still loads), kept out of search results.
          html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />');
          return res.status(404).type("html").send(html);
        }
        res.type("html").send(html);
      } else {
        res.status(503).send("Frontend build (dist/index.html) not found. Please run npm run build.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Nagorik Backend running on http://localhost:${PORT} (mode=${isProduction ? "production" : "development"})`);
  });
  // Background job: keep the open-data cache fresh (loads from disk, refreshes daily).
  startOpenDataSync(__dirname);
  // Tell IndexNow search engines about the public pages after each deploy.
  if (isProduction) setTimeout(() => void pingIndexNow(), 60_000);
}

setupServer();
