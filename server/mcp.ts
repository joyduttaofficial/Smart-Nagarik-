// Read-only MCP server (Streamable HTTP, stateless JSON responses) at /mcp.
//
// It exposes only public content that is already on the website: the
// service guides, the 64 districts and the emergency numbers. It makes no AI
// calls, needs no sign-in and never touches user data or Firestore.

import express from "express";
import type { Lang, SeoPage } from "./seo/types";
import { ALL_PAGES, findPage, pagePath, renderSeoMarkdown, type SiteConfig } from "./seo/render";
import { DISTRICTS_BD, DIVISIONS_BD } from "../src/data/bangladeshDistrictsData";

export const MCP_VERSION = "1.0.0";
const SUPPORTED_PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const langSchema = { type: "string", enum: ["bn", "en"], description: "Language: bn (Bangla) or en (English). Default en." };

export const MCP_TOOLS = [
  {
    name: "list_guides",
    title: "List service guides",
    description:
      "List Smart Nagorik's public guides for Bangladesh citizen and business services (NID, passport, birth registration, land, tax, business, documents, emergency and policies), with their URLs.",
    inputSchema: { type: "object", properties: { lang: langSchema }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_guide",
    title: "Get a guide",
    description:
      "Get one guide as Markdown: steps, documents needed, FAQs and links to the official government portals. Use a slug from list_guides, e.g. nid, passport, land-services, tax-services.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "Guide slug from list_guides." }, lang: langSchema },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "search_guides",
    title: "Search guides",
    description: "Search the guides' text in Bangla or English and return the best-matching guides with their URLs.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "Words to look for, e.g. 'namjari' or 'e-TIN'." }, lang: langSchema },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_districts",
    title: "List districts",
    description:
      "List Bangladesh's 64 districts with their division, official district portal and Smart Nagorik district page (hospitals, police, fire service and emergency contacts).",
    inputSchema: {
      type: "object",
      properties: { division: { type: "string", description: "Optional division id, e.g. dhaka, chattogram, sylhet." } },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_emergency_numbers",
    title: "Get emergency numbers",
    description: "Bangladesh national emergency and government helpline numbers (999 and others), as Markdown.",
    inputSchema: { type: "object", properties: { lang: langSchema }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const INSTRUCTIONS =
  "Smart Nagorik is an independent assistance platform for Bangladesh, not a government portal. " +
  "These tools return public guidance; tell users to apply on the official portals linked in each guide, " +
  "and to call 999 in an emergency.";

const pickLang = (v: unknown): Lang => (v === "bn" ? "bn" : "en");
const text = (t: string) => ({ content: [{ type: "text", text: t }] });
const fail = (t: string) => ({ content: [{ type: "text", text: t }], isError: true });

function pageText(p: SeoPage, lang: Lang): string {
  const c = p[lang];
  return [c.title, c.description, c.h1, c.intro, ...c.sections.flatMap((s) => [s.h2, ...(s.p || []), ...(s.list || []), ...(s.steps || [])]), ...(c.faq || []).flatMap((f) => [f.q, f.a])]
    .join(" ")
    .toLowerCase();
}

function callTool(name: string, args: Record<string, unknown>, cfg: SiteConfig) {
  const site = cfg.siteUrl;
  const lang = pickLang(args.lang);
  switch (name) {
    case "list_guides": {
      const rows = ALL_PAGES.filter((p) => p.slug && p.kind !== "blog").map((p) => ({
        slug: p.slug,
        kind: p.kind,
        title: p[lang].h1,
        description: p[lang].description,
        url: `${site}${pagePath(lang, p.slug)}`,
      }));
      return text(JSON.stringify(rows, null, 2));
    }
    case "get_guide": {
      const slug = String(args.slug || "").trim().toLowerCase().replace(/^\/+|\/+$/g, "");
      const page = findPage(slug);
      if (!slug || !page) return fail(`No guide "${slug}". Call list_guides for the available slugs.`);
      return text(renderSeoMarkdown(page, lang, cfg));
    }
    case "search_guides": {
      const q = String(args.query || "").trim().toLowerCase().slice(0, 200);
      if (!q) return fail("query is required.");
      const words = q.split(/\s+/).filter(Boolean);
      const scored = ALL_PAGES.filter((p) => p.slug)
        .map((p) => {
          const hay = pageText(p, "bn") + " " + pageText(p, "en");
          return { p, score: words.reduce((n, w) => n + (hay.split(w).length - 1), 0) };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(({ p }) => ({ slug: p.slug, title: p[lang].h1, description: p[lang].description, url: `${site}${pagePath(lang, p.slug)}` }));
      return text(scored.length ? JSON.stringify(scored, null, 2) : "No matching guides. Try list_guides.");
    }
    case "list_districts": {
      const div = String(args.division || "").trim().toLowerCase();
      if (div && !DIVISIONS_BD.some((d) => d.id === div))
        return fail(`Unknown division "${div}". Use one of: ${DIVISIONS_BD.map((d) => d.id).join(", ")}.`);
      const rows = DISTRICTS_BD.filter((d) => !div || d.divisionId === div).map((d) => ({
        id: d.id,
        nameEn: d.nameEn,
        nameBn: d.nameBn,
        division: d.divisionId,
        officialPortal: d.portalUrl,
        smartNagorikPage: `${site}/desh/${d.id}`,
      }));
      return text(JSON.stringify(rows, null, 2));
    }
    case "get_emergency_numbers": {
      const page = findPage("emergency");
      return page ? text(renderSeoMarkdown(page, lang, cfg)) : fail("Emergency page not found.");
    }
    default:
      return null;
  }
}

type RpcReq = { jsonrpc?: string; id?: string | number | null; method?: string; params?: any };

function handle(msg: RpcReq, cfg: SiteConfig) {
  const id = msg.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: "2.0", id, result });
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return err(-32600, "Invalid request");

  switch (msg.method) {
    case "initialize": {
      const asked = msg.params?.protocolVersion;
      return ok({
        protocolVersion: SUPPORTED_PROTOCOLS.includes(asked) ? asked : SUPPORTED_PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "smart-nagorik", title: "Smart Nagorik", version: MCP_VERSION },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: MCP_TOOLS });
    case "tools/call": {
      const name = String(msg.params?.name || "");
      const args = msg.params?.arguments && typeof msg.params.arguments === "object" ? msg.params.arguments : {};
      const result = callTool(name, args, cfg);
      return result ? ok(result) : err(-32602, `Unknown tool: ${name}`);
    }
    default:
      return err(-32601, `Method not found: ${msg.method}`);
  }
}

export function mountMcp(app: express.Express, cfg: SiteConfig, limiter: express.RequestHandler) {
  const cors = (res: express.Response) =>
    res.set({
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
      "Access-Control-Expose-Headers": "Mcp-Protocol-Version",
    });

  app.options("/mcp", (_req, res) => cors(res).sendStatus(204));
  // No server-to-client stream: this server only answers requests.
  app.get("/mcp", (_req, res) => cors(res).set("Allow", "POST, OPTIONS").status(405).json({ error: "Use POST with JSON-RPC." }));
  app.post("/mcp", limiter, (req, res) => {
    cors(res);
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Expected one JSON-RPC message" } });
    }
    // Notifications and responses from the client need no reply.
    if (body.method && body.id === undefined) return res.status(202).end();
    if (!body.method) return res.status(202).end();
    return res.json(handle(body, cfg));
  });

  app.get("/.well-known/mcp/server-card.json", (_req, res) => {
    cors(res).set("Cache-Control", "public, max-age=3600");
    res.json(serverCard(cfg));
  });
}

export function serverCard(cfg: SiteConfig) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: SUPPORTED_PROTOCOLS[0],
    serverInfo: { name: "smart-nagorik", title: "Smart Nagorik", version: MCP_VERSION },
    description:
      "Read-only access to Smart Nagorik's public guides for Bangladesh citizen and business services, the 64 districts and emergency numbers, in Bangla and English. Independent platform, not a government portal.",
    documentationUrl: `${cfg.siteUrl}/en/ai-assistant/`,
    iconUrl: `${cfg.siteUrl}/icon-192.png`,
    transport: { type: "streamable-http", endpoint: `${cfg.siteUrl}/mcp` },
    endpoints: [{ url: `${cfg.siteUrl}/mcp`, transport: "streamable-http" }],
    capabilities: { tools: { listChanged: false } },
    authentication: { required: false, schemes: [] },
    tools: MCP_TOOLS.map(({ name, title, description }) => ({ name, title, description })),
    contact: { email: cfg.contactEmail, url: `${cfg.siteUrl}/en/contact/` },
  };
}
