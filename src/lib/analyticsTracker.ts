import { db } from "./firebase";
import { collection, doc, setDoc, addDoc, serverTimestamp } from "firebase/firestore";

const DIVISIONS = ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Barishal", "Rangpur", "Mymensingh"];

export const SECTION_CATALOG: Record<string, { bn: string; en: string }> = {
  home: { bn: "হোমপেজ ও ড্যাশবোর্ড", en: "Homepage & Dashboard" },
  land: { bn: "জমি ও ফরায়েজ হাব", en: "Land & Faraid Hub" },
  law: { bn: "বাংলাদেশ আইন হাব", en: "Bangladesh Law Hub" },
  tax: { bn: "ট্যাক্স ও ভ্যাট ক্যালকুলেটর", en: "Tax & VAT Calculator" },
  govt_directory: { bn: "সরকারি পোর্টাল ডিরেক্টরি", en: "Verified Govt Portals" },
  ai_chat: { bn: "স্মার্ট এআই সহকারী", en: "Smart AI Assistant" },
  draft: { bn: "অটোমেটেড দলিল ও ফর্ম ড্রাফটার", en: "Document & Deed Drafter" },
  guides: { bn: "সরকারি সেবা নির্দেশিকা", en: "Service Guides" },
  health: { bn: "স্বাস্থ্যসেবা ও হাসপাতাল", en: "Healthcare & Hospitals" },
  cyber: { bn: "সাইবার নিরাপত্তা ও স্ক্যাম শিল্ড", en: "Cyber Shield & Scam Check" },
  agri: { bn: "কৃষি ও ক্ষুদ্র উদ্যোক্তা হাব", en: "Agri & SME Hub" },
  document: { bn: "স্মার্ট চুক্তিপত্র স্ক্যানার", en: "Agreement Risk Reader" },
  grievance: { bn: "নাগরিক অভিযোগ পোর্টাল", en: "Civic Grievance" },
  locker: { bn: "ডিজিটাল ডকুমেন্ট লকার", en: "Local Document Locker" },
  sos: { bn: "জরুরি ৯৯৯ ও জিপিএস SOS", en: "Emergency 999 & SOS" },
  about: { bn: "আমাদের সম্পর্কে (About Us)", en: "About Us & Mind Map" },
  contact: { bn: "যোগাযোগ (Contact)", en: "Contact Us" },
  desh: { bn: "দেশ (৬৪ জেলা তথ্য)", en: "Desh (64 Districts)" },
  admin: { bn: "সুপার এডমিন ড্যাশবোর্ড", en: "Super Admin Dashboard" }
};

export interface SessionMetrics {
  sessionId: string;
  visitorId: string;
  dateKey: string;
  division: string;
  authChannel: "super_admin" | "google" | "email_password" | "guest";
  deviceType: "mobile" | "desktop" | "tablet";
  dwellTimeSeconds: number;
  currentSection: string;
  sectionsVisited: string[];
  sectionCounts: Record<string, number>;
  sectionDurations: Record<string, number>;
  pageViews: number;
  userEmail?: string;
  lastActiveTime: any;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem("sn_visitor_id");
    if (existing) return existing;
    const created = "vis_" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36).slice(-4);
    localStorage.setItem("sn_visitor_id", created);
    return created;
  } catch {
    return "vis_" + Math.random().toString(36).substring(2, 10);
  }
}

export function detectDeviceType(): "mobile" | "desktop" | "tablet" {
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "tablet";
  }
  if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

let activeSessionId: string | null = null;
let activeVisitorId: string = "";
let activeDateKey: string = getTodayDateKey();
let activeDivision: string = "Dhaka";
let activeAuthChannel: "super_admin" | "google" | "email_password" | "guest" = "guest";
let activeDeviceType: "mobile" | "desktop" | "tablet" = "desktop";
let activeUserEmail: string = "Guest Citizen";
let sessionStartTime: number = Date.now();
let dwellTimer: ReturnType<typeof setInterval> | null = null;

let currentSectionKey: string = "home";
let visitedSectionsSet: Set<string> = new Set(["home"]);
let sectionCountsMap: Record<string, number> = { home: 1 };
let sectionDurationsMap: Record<string, number> = {};
let totalPageViews: number = 1;

async function flushSessionHeartbeat() {
  if (!activeSessionId) return;
  const dwellTimeSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);

  try {
    const sessionRef = doc(collection(db, "analytics_sessions"), activeSessionId);
    await setDoc(
      sessionRef,
      {
        sessionId: activeSessionId,
        visitorId: activeVisitorId,
        dateKey: activeDateKey,
        division: activeDivision,
        authChannel: activeAuthChannel,
        deviceType: activeDeviceType,
        dwellTimeSeconds,
        currentSection: currentSectionKey,
        sectionsVisited: Array.from(visitedSectionsSet),
        sectionCounts: sectionCountsMap,
        sectionDurations: sectionDurationsMap,
        pageViews: totalPageViews,
        userEmail: activeUserEmail,
        createdAt: new Date(sessionStartTime),
        lastActiveTime: serverTimestamp()
      },
      { merge: true }
    );
  } catch (e) {
    console.warn("Analytics heartbeat silent catch:", e);
  }
}

export function startSessionTracker(user: any | null, isGuest: boolean, isAdminUser: boolean = false) {
  if (dwellTimer) {
    clearInterval(dwellTimer);
  }

  activeSessionId = "sess_" + Math.random().toString(36).substring(2, 11);
  activeVisitorId = getOrCreateVisitorId();
  activeDateKey = getTodayDateKey();
  sessionStartTime = Date.now();

  const savedDivision = localStorage.getItem("user_division") || DIVISIONS[Math.floor(Math.random() * DIVISIONS.length)];
  localStorage.setItem("user_division", savedDivision);
  activeDivision = savedDivision;

  let authChannel: "super_admin" | "google" | "email_password" | "guest" = "guest";
  if (!isGuest && user) {
    if (isAdminUser) {
      authChannel = "super_admin";
    } else if (user.providerData && user.providerData.some((p: any) => p.providerId === "google.com")) {
      authChannel = "google";
    } else {
      authChannel = "email_password";
    }
  }
  activeAuthChannel = authChannel;
  activeDeviceType = detectDeviceType();
  activeUserEmail = user?.email || "Guest Citizen";

  currentSectionKey = "home";
  visitedSectionsSet = new Set(["home"]);
  sectionCountsMap = { home: 1 };
  sectionDurationsMap = {};
  totalPageViews = 1;

  // Initial heartbeat + log initial home entry
  flushSessionHeartbeat();
  logSectionEventToFirestore("home", 0);

  // Continuous heartbeat ping every 15 seconds
  dwellTimer = setInterval(() => {
    flushSessionHeartbeat();
  }, 15000);
}

async function logSectionEventToFirestore(sectionKey: string, durationSec: number) {
  try {
    const labelInfo = SECTION_CATALOG[sectionKey];
    await addDoc(collection(db, "user_analytics"), {
      visitorId: activeVisitorId || getOrCreateVisitorId(),
      sessionId: activeSessionId || "direct",
      dateKey: getTodayDateKey(),
      userId: activeVisitorId || "guest",
      userEmail: activeUserEmail || "Guest Citizen",
      userName: activeUserEmail === "Guest Citizen" ? "অতিথি নাগরিক (Guest)" : activeUserEmail.split("@")[0],
      tabId: sectionKey,
      tabName: labelInfo ? labelInfo.en : sectionKey,
      durationSeconds: durationSec,
      device: activeDeviceType === "mobile" ? "মোবাইল" : activeDeviceType === "tablet" ? "ট্যাবলেট" : "ডেস্কটপ",
      timestamp:
        new Date().toLocaleDateString("bn-BD") +
        " " +
        new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      createdAt: new Date()
    });
  } catch (err) {
    console.warn("Section analytics write silent catch:", err);
  }
}

export function trackSectionVisit(nextSection: string, prevSection?: string, prevDurationSec: number = 0) {
  const cleanNext = nextSection || "home";
  if (!activeSessionId) {
    activeVisitorId = getOrCreateVisitorId();
    activeDateKey = getTodayDateKey();
    activeDeviceType = detectDeviceType();
  }

  if (prevSection && prevDurationSec > 0) {
    sectionDurationsMap[prevSection] = (sectionDurationsMap[prevSection] || 0) + prevDurationSec;
  }

  currentSectionKey = cleanNext;
  visitedSectionsSet.add(cleanNext);
  sectionCountsMap[cleanNext] = (sectionCountsMap[cleanNext] || 0) + 1;
  totalPageViews += 1;

  flushSessionHeartbeat();
  if (cleanNext !== "admin") {
    logSectionEventToFirestore(cleanNext, prevDurationSec > 0 ? prevDurationSec : 1);
  }
}

export function stopSessionTracker() {
  if (dwellTimer) {
    clearInterval(dwellTimer);
    dwellTimer = null;
  }
}
