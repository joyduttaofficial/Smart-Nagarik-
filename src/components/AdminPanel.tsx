import React, { useState, useEffect, useRef } from "react";
import { db, auth } from "../lib/firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc
} from "firebase/firestore";
import AppLogo from "./AppLogo";
import { SECTION_CATALOG, getTodayDateKey } from "../lib/analyticsTracker";
import { postApiJson } from "../lib/apiClient";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings as SettingsIcon,
  Search,
  TrendingUp,
  Activity,
  FileText,
  Bell,
  ShieldAlert,
  Send,
  Trash2,
  Lock,
  RefreshCw,
  Plus,
  Smartphone,
  Building2,
  Scale,
  Edit2,
  ShieldCheck,
  UserCheck,
  Sprout,
  KeyRound,
  ShieldX,
  Volume2,
  Heart,
  Download,
  Upload,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Monitor,
  Compass,
  CheckCircle2,
  AlertCircle,
  Bookmark,
  MapPin,
  Globe
} from "lucide-react";
import SystemHealthPanel from "./SystemHealthPanel";
import SeoAuditPanel from "./SeoAuditPanel";
import DeshAdminManager from "./DeshAdminManager";
import { compressAndValidateImage } from "../lib/imageCompressor";
import {
  AboutCmsData,
  PlatformScreenshot,
  GalleryItem
} from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from "recharts";

function parseAnalyticsDate(raw: any): Date {
  if (!raw) return new Date();
  if (typeof raw.toDate === "function") return raw.toDate();
  if (raw instanceof Date) return raw;
  if (typeof raw === "string" || typeof raw === "number") {
    const d = new Date(raw);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date();
}

function getDateKeyFromItem(item: any): string {
  if (item?.dateKey && typeof item.dateKey === "string") return item.dateKey;
  const d = parseAnalyticsDate(item?.createdAt || item?.lastActiveTime || item?.timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Aggregates real Firestore `user_analytics` & `analytics_sessions` docs into daily totals for Recharts.
 * Starts cleanly at empty [] when no records exist.
 */
export function aggregateUserAnalyticsToDailyTotals(docs: any[], sessions: any[] = []) {
  const combined = [...(docs || []), ...(sessions || [])];
  if (combined.length === 0) {
    return [];
  }

  const dailyMap: {
    [dateKey: string]: {
      dateKey: string;
      date: string;
      users: Set<string>;
      totalSessions: number;
      sectionViews: number;
      totalSeconds: number;
    };
  } = {};

  (sessions || []).forEach((s) => {
    const dk = getDateKeyFromItem(s);
    const [, m, d] = dk.split("-");
    const dateLabel = `${d}/${m}`;
    if (!dailyMap[dk]) {
      dailyMap[dk] = { dateKey: dk, date: dateLabel, users: new Set(), totalSessions: 0, sectionViews: 0, totalSeconds: 0 };
    }
    dailyMap[dk].users.add(s.visitorId || s.userEmail || s.sessionId || s.id || "guest");
    dailyMap[dk].totalSessions += 1;
    dailyMap[dk].sectionViews += s.pageViews || (Array.isArray(s.sectionsVisited) ? s.sectionsVisited.length : 1);
    dailyMap[dk].totalSeconds += s.dwellTimeSeconds || 0;
  });

  (docs || []).forEach((item) => {
    const dk = getDateKeyFromItem(item);
    const [, m, d] = dk.split("-");
    const dateLabel = `${d}/${m}`;
    if (!dailyMap[dk]) {
      dailyMap[dk] = { dateKey: dk, date: dateLabel, users: new Set(), totalSessions: 0, sectionViews: 0, totalSeconds: 0 };
    }
    dailyMap[dk].users.add(item.visitorId || item.userId || item.userEmail || "guest");
    if (!sessions || sessions.length === 0) {
      dailyMap[dk].totalSessions += 1;
    }
    dailyMap[dk].sectionViews += 1;
    dailyMap[dk].totalSeconds += item.durationSeconds || 0;
  });

  return Object.values(dailyMap)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map((entry) => ({
      dateKey: entry.dateKey,
      date: entry.date,
      activeUsers: entry.users.size,
      totalSessions: entry.totalSessions || entry.sectionViews,
      sectionViews: entry.sectionViews,
      totalMinutes: Math.round(entry.totalSeconds / 60)
    }));
}

/**
 * Aggregates real Firestore `user_analytics` + `analytics_sessions` into monthly totals.
 * Returns empty [] if zero records exist.
 */
export function aggregateMonthlyAnalytics(docs: any[], sessions: any[], isEn: boolean) {
  const combined = [...(docs || []), ...(sessions || [])];
  if (combined.length === 0) return [];

  const monthNamesEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthNamesBn = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

  const map: Record<string, { month: string; visitorsSet: Set<string>; sessions: number }> = {};

  combined.forEach((item) => {
    const dateObj = parseAnalyticsDate(item.createdAt || item.lastActiveTime || item.timestamp);
    const mIdx = dateObj.getMonth();
    const key = `${dateObj.getFullYear()}-${String(mIdx + 1).padStart(2, "0")}`;
    const label = isEn ? `${monthNamesEn[mIdx]} ${dateObj.getFullYear()}` : `${monthNamesBn[mIdx]} ${dateObj.getFullYear()}`;

    if (!map[key]) {
      map[key] = { month: label, visitorsSet: new Set<string>(), sessions: 0 };
    }
    map[key].visitorsSet.add(item.visitorId || item.userId || item.userEmail || item.sessionId || item.id || "guest");
    map[key].sessions += 1;
  });

  return Object.keys(map)
    .sort()
    .map((k) => ({
      month: map[k].month,
      visitors: map[k].visitorsSet.size,
      sessions: map[k].sessions
    }));
}

function computeSectionBreakdown(sessions: any[], docs: any[], isEn: boolean) {
  const sectionMap: Record<
    string,
    { key: string; label: string; visits: number; visitors: Set<string>; totalSeconds: number }
  > = {};

  Object.entries(SECTION_CATALOG).forEach(([key, labels]) => {
    if (key === "admin") return;
    sectionMap[key] = {
      key,
      label: isEn ? labels.en : labels.bn,
      visits: 0,
      visitors: new Set<string>(),
      totalSeconds: 0
    };
  });

  (docs || []).forEach((item) => {
    const rawKey = item.tabId || "home";
    if (rawKey === "admin") return;
    if (!sectionMap[rawKey]) {
      const cat = SECTION_CATALOG[rawKey];
      sectionMap[rawKey] = {
        key: rawKey,
        label: cat ? (isEn ? cat.en : cat.bn) : item.tabName || rawKey,
        visits: 0,
        visitors: new Set<string>(),
        totalSeconds: 0
      };
    }
    sectionMap[rawKey].visits += 1;
    sectionMap[rawKey].visitors.add(item.visitorId || item.userId || item.userEmail || item.sessionId || "guest");
    sectionMap[rawKey].totalSeconds += item.durationSeconds || 0;
  });

  // Also ensure session-only section visits are counted if user_analytics hasn't logged a separate doc yet
  if ((!docs || docs.length === 0) && sessions && sessions.length > 0) {
    sessions.forEach((s) => {
      const counts = s.sectionCounts || {};
      const durations = s.sectionDurations || {};
      const list: string[] = Array.isArray(s.sectionsVisited) && s.sectionsVisited.length > 0 ? s.sectionsVisited : [s.currentSection || "home"];
      list.forEach((key) => {
        if (key === "admin") return;
        if (!sectionMap[key]) {
          const cat = SECTION_CATALOG[key];
          sectionMap[key] = {
            key,
            label: cat ? (isEn ? cat.en : cat.bn) : key,
            visits: 0,
            visitors: new Set<string>(),
            totalSeconds: 0
          };
        }
        sectionMap[key].visits += counts[key] || 1;
        sectionMap[key].visitors.add(s.visitorId || s.userEmail || s.sessionId || "guest");
        sectionMap[key].totalSeconds += durations[key] || 0;
      });
    });
  }

  const all = Object.values(sectionMap).sort((a, b) => b.visits - a.visits);
  const totalAllVisits = all.reduce((sum, s) => sum + s.visits, 0);
  return all.map((s) => ({
    key: s.key,
    label: s.label,
    visits: s.visits,
    uniqueVisitors: s.visitors.size,
    totalSeconds: s.totalSeconds,
    sharePct: totalAllVisits > 0 ? Math.round((s.visits / totalAllVisits) * 100) : 0
  }));
}

enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write"
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Access Refused: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface UserLog {
  id: string;
  userEmail: string;
  userName: string;
  deviceModel: string;
  ipAddress: string;
  loginsCount: number;
  location: string;
  os: string;
  lastLogin: string;
  status?: "active" | "blocked";
}

interface AdminActionLog {
  id: string;
  actionType: string;
  details: string;
  operatorEmail: string;
  timestamp: string;
}

interface HospitalItem {
  id: string;
  nameBangla: string;
  nameEnglish: string;
  location: string;
  type: string;
  ticketFee: string;
  helpline: string;
  services: string[];
}

interface AdminPanelProps {
  user?: any;
  lang?: "bn" | "en";
  initialSubTab?: string;
}

export default function AdminPanel({ user, lang = "bn", initialSubTab }: AdminPanelProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  const currentOperatorEmail = user?.email || "joydutta398878@gmail.com";
  const SUPER_ADMINS = ["joydutta398878@gmail.com", "moderninnovix@gmail.com"];
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(SUPER_ADMINS.includes(currentOperatorEmail));

  useEffect(() => {
    const checkRole = async () => {
      if (user?.email) {
        if (SUPER_ADMINS.includes(user.email)) {
          setIsSuperAdmin(true);
          return;
        }
        try {
          const docId = user.email.replace(/[\.\#\$\[\]]/g, "_");
          const snap = await getDoc(doc(db, "users", docId));
          if (snap.exists() && snap.data().role === "Super Admin") {
            setIsSuperAdmin(true);
          } else {
            setIsSuperAdmin(false);
          }
        } catch (err) {
          console.error("Error checking super admin role in AdminPanel:", err);
        }
      }
    };
    checkRole();
  }, [user]);

  const [activeSubTab, setActiveSubTab] = useState<string>(initialSubTab || "Dashboard");
  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const adminMainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (adminMainRef.current) {
      adminMainRef.current.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [activeSubTab]);

  // Core Audit & Live Data States (Initialized strictly empty — zero mock inflation)
  const [userLogs, setUserLogs] = useState<UserLog[]>([]);
  const [actionLogs, setActionLogs] = useState<AdminActionLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState<boolean>(true);
  const [loadingActions, setLoadingActions] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Announcements Broadcaster
  const [announcementTitle, setAnnouncementTitle] = useState<string>("");
  const [announcementMessage, setAnnouncementMessage] = useState<string>("");
  const [noticeSaving, setNoticeSaving] = useState<boolean>(false);
  const [noticeSuccess, setNoticeSuccess] = useState<boolean>(false);

  // Branding CMS States
  const [appName, setAppName] = useState<string>("স্মার্ট নাগরিক ও বিজনেস সহায়ক");
  const [appSubtitle, setAppSubtitle] = useState<string>("Smart Nagorik & Business Assistant");
  const [logoIcon, setLogoIcon] = useState<string>("Building2");
  const [primaryColor, setPrimaryColor] = useState<string>("#006A4E");
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [logoSource, setLogoSource] = useState<"permanent" | "custom">("permanent");
  const [websiteHeroTitle, setWebsiteHeroTitle] = useState<string>("বাংলাদেশের প্রথম এআই চালিত আইনি, সরকারি ও নাগরিক সহকারী।");
  const [appNoticeBar, setAppNoticeBar] = useState<string>("স্মার্ট বাংলাদেশ ২০৪১ অর্জনে আমরা আপনার পাশে আছি সবসময়।");
  const [brandingSaving, setBrandingSaving] = useState<boolean>(false);
  const [brandingSuccess, setBrandingSuccess] = useState<boolean>(false);

  // RBAC Sub-Admin States
  const [subAdminEmail, setSubAdminEmail] = useState<string>("");
  const [subAdminPassword, setSubAdminPassword] = useState<string>("");
  const [subAdminName, setSubAdminName] = useState<string>("");
  const [subAdminRole, setSubAdminRole] = useState<string>("Admin");
  const [permLegal, setPermLegal] = useState<boolean>(true);
  const [permHealth, setPermHealth] = useState<boolean>(false);
  const [permAgri, setPermAgri] = useState<boolean>(false);
  const [subAdminSaving, setSubAdminSaving] = useState<boolean>(false);
  const [subAdminSuccess, setSubAdminSuccess] = useState<boolean>(false);
  const [subAdminError, setSubAdminError] = useState<string | null>(null);
  const [subAdminExistingEmail, setSubAdminExistingEmail] = useState<boolean>(false);
  const [subAdminsList, setSubAdminsList] = useState<any[]>([]);

  // Directory Editor States
  const [selectedDirectory, setSelectedDirectory] = useState<string>("hospitals");
  const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
  const [loadingDir, setLoadingDir] = useState<boolean>(false);
  const [hospNameBn, setHospNameBn] = useState("");
  const [hospNameEn, setHospNameEn] = useState("");
  const [hospLoc, setHospLoc] = useState("");
  const [hospType, setHospType] = useState("");
  const [hospFee, setHospFee] = useState("");
  const [hospHelp, setHospHelp] = useState("");
  const [editingHospId, setEditingHospId] = useState<string | null>(null);

  // Analytics States
  const [analyticsSessions, setAnalyticsSessions] = useState<any[]>([]);
  const [userAnalyticsDocs, setUserAnalyticsDocs] = useState<any[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState<boolean>(false);
  const [resettingStats, setResettingStats] = useState<boolean>(false);

  // Auto AI Upgrade & Growth Advisor States
  const [aiAdvisorFocus, setAiAdvisorFocus] = useState<string>("balanced");
  const [aiAdvisorPrompt, setAiAdvisorPrompt] = useState<string>("");
  const [aiAdvisorLoading, setAiAdvisorLoading] = useState<boolean>(false);
  const [aiAdvisorError, setAiAdvisorError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<{
    executiveSummary: string;
    topRecommendations: Array<{
      title: string;
      priority: string;
      category: string;
      whyBasedOnData: string;
      whatToBuild: string;
      expectedImpact: string;
    }>;
    sectionOptimizations: Array<{
      sectionName: string;
      observation: string;
      improvementIdea: string;
    }>;
    nextWeekActions: string[];
  } | null>(null);
  const [savedRoadmap, setSavedRoadmap] = useState<Array<{ id: string; title: string; category: string; priority: string; savedAt: string }>>([]);
  const hasAutoSuggestedRef = useRef<boolean>(false);

  const dailyAnalyticsTotals = aggregateUserAnalyticsToDailyTotals(userAnalyticsDocs, analyticsSessions);
  const monthlyAnalyticsTotals = aggregateMonthlyAnalytics(userAnalyticsDocs, analyticsSessions, isEn);
  const sectionBreakdown = computeSectionBreakdown(analyticsSessions, userAnalyticsDocs, isEn);

  // Ad Campaign States
  const [adCampaignsList, setAdCampaignsList] = useState<any[]>([]);
  const [adTitle, setAdTitle] = useState<string>("");
  const [adSubtitle, setAdSubtitle] = useState<string>("");
  const [adImageUrl, setAdImageUrl] = useState<string>("");
  const [adTargetUrl, setAdTargetUrl] = useState<string>("");
  const [adSponsorBadge, setAdSponsorBadge] = useState<string>("Official Notice");
  const [adSaving, setAdSaving] = useState<boolean>(false);
  const [adSuccess, setAdSuccess] = useState<boolean>(false);

  const [selectedReportMonth, setSelectedReportMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [chartViewType, setChartViewType] = useState<"daily" | "monthly">("daily");

  // User Roles Management
  const [editingUserRoleDocId, setEditingUserRoleDocId] = useState<string | null>(null);
  const [newRoleValue, setNewRoleValue] = useState<string>("Registered Citizen");
  const [roleUpdating, setRoleUpdating] = useState<boolean>(false);
  const [allUsersList, setAllUsersList] = useState<any[]>([]);
  const [loadingAllUsers, setLoadingAllUsers] = useState<boolean>(false);
  const [userRoleSearch, setUserRoleSearch] = useState<string>("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>("All");

  // ABOUT PAGE CMS STATE
  const [aboutCms, setAboutCms] = useState<AboutCmsData>({
    heroTitleBn: "স্মার্ট নাগরিক ও জাতীয় গণসেবা পোর্টাল",
    heroTitleEn: "Smart Nagorik & National Citizen Services Portal",
    heroSubtitleBn: "বাংলাদেশের সকল নাগরিকের সুবিধার্থে ড্রাইভিং লাইসেন্স, জমির ই-পর্চা, ইনকাম ট্যাক্স ও আইনি সেবা সহজীকরণ।",
    heroSubtitleEn: "Organizing all digital government portals and citizen services in a single platform.",
    founderProfile: {
      name: "Joy Dutta",
      titleBn: "প্রতিষ্ঠাতা, মডার্ন ইনোভিক্স কোম্পানি",
      titleEn: "Founder, Modern Innovix Company",
      bioBn: "বাংলাদেশে তথ্যপ্রযুক্তি নির্ভর নাগরিক সেবা ও ব্যবসায়িক অটোমেশন সহজীকরণের লক্ষ্যে আধুনিক ডিজিটাল ইকোসিস্টেম গঠনে প্রতিশ্রুতিবদ্ধ উদ্যোক্তা।",
      bioEn: "Visionary entrepreneur and technology leader passionate about building accessible, impact-driven digital solutions.",
      photoUrl: "/assets/aistudio/36A6FA46-AB89-44CC-B270-303B959779F3_01012ed6.PNG",
      companyName: "Modern Innovix Company",
      websiteUrl: "https://moderninnovix.com"
    },
    companyInfo: {
      nameBn: "মডার্ন ইনোভিক্স কোম্পানি",
      nameEn: "Modern Innovix Company",
      logoUrl: "",
      officePhotoUrl: "",
      descriptionBn: "Smart Nagorik একটি আধুনিক ডিজিটাল নাগরিক ও ব্যবসায়িক সহায়তা প্ল্যাটফর্ম।",
      descriptionEn: "Smart Nagorik is a modern digital citizen and business assistance platform.",
      websiteUrl: "https://moderninnovix.com"
    },
    screenshots: [],
    galleryItems: [],
    customSections: []
  });

  const [aboutCmsSaving, setAboutCmsSaving] = useState<boolean>(false);
  const [aboutCmsSuccess, setAboutCmsSuccess] = useState<boolean>(false);

  const [newShotTitleBn, setNewShotTitleBn] = useState("");
  const [newShotTitleEn, setNewShotTitleEn] = useState("");
  const [newShotCaptionBn, setNewShotCaptionBn] = useState("");
  const [newShotCaptionEn, setNewShotCaptionEn] = useState("");
  const [newShotCategory, setNewShotCategory] = useState<any>("ai_tutor");
  const [newShotImageUrl, setNewShotImageUrl] = useState("");

  const [newGalTitleBn, setNewGalTitleBn] = useState("");
  const [newGalTitleEn, setNewGalTitleEn] = useState("");
  const [newGalCaptionBn, setNewGalCaptionBn] = useState("");
  const [newGalCaptionEn, setNewGalCaptionEn] = useState("");
  const [newGalAltText, setNewGalAltText] = useState("");
  const [newGalImageUrl, setNewGalImageUrl] = useState("");

  // Upload Helpers
  const handleFounderPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file);
      setAboutCms((prev) => ({
        ...prev,
        founderProfile: { ...prev.founderProfile, photoUrl: res.dataUrl }
      }));
    } catch (err: any) {
      alert(err.message || t("Failed to process image upload.", "ছবি আপলোড করতে সমস্যা হয়েছে।"));
    }
  };

  const handleOfficePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file);
      setAboutCms((prev) => ({
        ...prev,
        companyInfo: { ...prev.companyInfo, officePhotoUrl: res.dataUrl }
      }));
    } catch (err: any) {
      alert(err.message || t("Failed to process image upload.", "ছবি আপলোড করতে সমস্যা হয়েছে।"));
    }
  };

  const handleCompanyLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file);
      setAboutCms((prev) => ({
        ...prev,
        companyInfo: { ...prev.companyInfo, logoUrl: res.dataUrl }
      }));
    } catch (err: any) {
      alert(err.message || t("Failed to process image upload.", "ছবি আপলোড করতে সমস্যা হয়েছে।"));
    }
  };

  const handleScreenshotPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file);
      setNewShotImageUrl(res.dataUrl);
    } catch (err: any) {
      alert(err.message || t("Failed to process image upload.", "ছবি আপলোড করতে সমস্যা হয়েছে।"));
    }
  };

  const handleGalleryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file);
      setNewGalImageUrl(res.dataUrl);
    } catch (err: any) {
      alert(err.message || t("Failed to process image upload.", "ছবি আপলোড করতে সমস্যা হয়েছে।"));
    }
  };

  const handlePublishAboutCms = async (e: React.FormEvent) => {
    e.preventDefault();
    setAboutCmsSaving(true);
    setAboutCmsSuccess(false);

    try {
      const cmsRef = doc(db, "platform_config", "about_cms");
      const updatedData = {
        ...aboutCms,
        lastUpdated: new Date()
      };

      await setDoc(cmsRef, updatedData);
      localStorage.setItem("about_cms_data", JSON.stringify(updatedData));

      await logAdminAction(
        "About CMS Publish",
        t(
          "Updated About Us content, founder profile, and gallery media in Firestore.",
          "এবাউট পেজের তথ্য, প্রতিষ্ঠাতা প্রোফাইল ও গ্যালারি ইমেজ ডাটাবেসে পাবলিশ করা হয়েছে।"
        )
      );

      setAboutCmsSuccess(true);
      setTimeout(() => setAboutCmsSuccess(false), 4000);
    } catch (err: any) {
      alert(`${t("Publish error:", "পাবলিশ করতে সমস্যা হয়েছে:")} ${err.message || err}`);
    } finally {
      setAboutCmsSaving(false);
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert(t("Logo photo size must be under 3MB!", "লোগো ফটো সাইজ অবশ্যই ৩MB এর নিচে হতে হবে!"));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setLogoUrl(event.target.result as string);
        setLogoSource("custom");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearLogo = () => {
    setLogoUrl("");
    setLogoSource("permanent");
  };

  // Export Monthly Report (Strictly accurate live totals from zero)
  const handleExportMonthlyReport = async () => {
    try {
      const yearMonth = selectedReportMonth;
      const reportHeaders = [
        "Report Month",
        "Total Active Sessions",
        "Total Logins Count",
        "Avg Dwell Time (Mins)",
        "Dhaka Sessions",
        "Chattogram Sessions",
        "Sylhet Sessions",
        "Rajshahi Sessions",
        "Khulna Sessions",
        "Barishal Sessions",
        "Rangpur Sessions",
        "Mymensingh Sessions",
        "Mobile Device %",
        "Desktop Device %",
        "Google Auth %",
        "Guest Mode %"
      ];

      const sessionCount = analyticsSessions.length;
      const totalLogins = userLogs.reduce((acc, u) => acc + (u.loginsCount || 1), 0);
      const avgDwell =
        sessionCount > 0
          ? Math.floor(
              analyticsSessions.reduce((acc, s) => acc + (s.dwellTimeSeconds || 0), 0) / sessionCount / 60
            )
          : 0;

      const dhakaCount = analyticsSessions.filter((s) => s.division === "Dhaka").length;
      const ctgCount = analyticsSessions.filter((s) => s.division === "Chattogram").length;
      const sylhetCount = analyticsSessions.filter((s) => s.division === "Sylhet").length;
      const rajCount = analyticsSessions.filter((s) => s.division === "Rajshahi").length;
      const khulnaCount = analyticsSessions.filter((s) => s.division === "Khulna").length;
      const barishalCount = analyticsSessions.filter((s) => s.division === "Barishal").length;
      const rangpurCount = analyticsSessions.filter((s) => s.division === "Rangpur").length;
      const mymensinghCount = analyticsSessions.filter((s) => s.division === "Mymensingh").length;

      const mobilePct =
        sessionCount > 0
          ? Math.round((analyticsSessions.filter((s) => s.deviceType === "mobile").length / sessionCount) * 100)
          : 0;
      const desktopPct =
        sessionCount > 0
          ? Math.round((analyticsSessions.filter((s) => s.deviceType === "desktop").length / sessionCount) * 100)
          : 0;
      const googlePct =
        sessionCount > 0
          ? Math.round((analyticsSessions.filter((s) => s.authChannel === "google").length / sessionCount) * 100)
          : 0;
      const guestPct =
        sessionCount > 0
          ? Math.round((analyticsSessions.filter((s) => s.authChannel === "guest").length / sessionCount) * 100)
          : 0;

      const rowValues = [
        yearMonth,
        sessionCount.toString(),
        totalLogins.toString(),
        `${avgDwell} Mins`,
        dhakaCount.toString(),
        ctgCount.toString(),
        sylhetCount.toString(),
        rajCount.toString(),
        khulnaCount.toString(),
        barishalCount.toString(),
        rangpurCount.toString(),
        mymensinghCount.toString(),
        `${mobilePct}%`,
        `${desktopPct}%`,
        `${googlePct}%`,
        `${guestPct}%`
      ];

      const csvContent =
        "\uFEFF" +
        [reportHeaders.join(","), rowValues.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Smart_Nagorik_Analytics_Report_${yearMonth}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await logAdminAction(
        "Monthly Report Export",
        t(
          `Exported accurate analytics CSV report for ${yearMonth}.`,
          `মান্থলি এনালিটিক্স রিপোর্ট CSV ফরম্যাটে এক্সপোর্ট করা হয়েছে (মাস: ${yearMonth})।`
        )
      );
    } catch (err) {
      alert(`${t("Failed to export report:", "রিপোর্ট ডাউনলোড করতে সমস্যা হয়েছে:")} ${err}`);
    }
  };

  // Reset / Purge Analytics & Logs to clean 0 state
  const handleResetAnalyticsToZero = async () => {
    if (!isSuperAdmin) {
      alert(t("Only Super Admin can reset analytics.", "শুধুমাত্র সুপার এডমিনই এনালিটিক্স রিসেট করতে পারবেন।"));
      return;
    }
    const ok = confirm(
      t(
        "Are you sure you want to delete all recorded analytics sessions and user activity logs so counters start fresh from 0?",
        "আপনি কি নিশ্চিতভাবে সকল এনালিটিক্স সেশন ও অ্যাক্টিভিটি লগ মুছে একদম ০ থেকে নতুনভাবে শুরু করতে চান?"
      )
    );
    if (!ok) return;

    setResettingStats(true);
    try {
      const cols = ["analytics_sessions", "user_analytics"];
      for (const colName of cols) {
        const snap = await getDocs(collection(db, colName));
        await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, colName, d.id))));
      }
      setAnalyticsSessions([]);
      setUserAnalyticsDocs([]);
      await logAdminAction(
        "Analytics Reset",
        t("Cleared live analytics collections to start cleanly from zero.", "লাইভ এনালিটিক্স ডাটা ০ থেকে শুরু করার জন্য রিসেট করা হয়েছে।")
      );
      alert(t("All analytics counters reset to 0.", "সকল এনালিটিক্স কাউন্টার ০-তে রিসেট হয়েছে।"));
    } catch (err: any) {
      alert(`${t("Reset error:", "রিসেট করতে ত্রুটি:")} ${err.message || err}`);
    } finally {
      setResettingStats(false);
    }
  };

  const handleUpdateUserRole = async (targetDocId: string, userEmail: string) => {
    if (!isSuperAdmin) {
      alert(t("Security policy: Only Super Admin can update user roles!", "নিরাপত্তা পলিসি: শুধুমাত্র সুপার এডমিনই ইউজার রোল পরিবর্তন করতে পারবেন!"));
      return;
    }
    setRoleUpdating(true);
    try {
      const userRef = doc(db, "users", targetDocId);
      await updateDoc(userRef, { role: newRoleValue });

      setSubAdminsList(subAdminsList.map((u) => (u.id === targetDocId ? { ...u, role: newRoleValue } : u)));
      await logAdminAction(
        "User Role Update",
        t(`Updated role for ${userEmail} to '${newRoleValue}'.`, `ব্যবহারকারী ${userEmail} এর রোল '${newRoleValue}' এ পরিবর্তন করা হয়েছে।`)
      );
      setEditingUserRoleDocId(null);
      alert(t("User role updated successfully!", "ইউজার রোল সফলভাবে আপডেট করা হয়েছে!"));
    } catch (err) {
      alert(`${t("Role update error:", "রোল আপডেট করতে ত্রুটি:")} ${err}`);
    } finally {
      setRoleUpdating(false);
    }
  };

  const logAdminAction = async (actionType: string, details: string) => {
    const colPath = "admin_action_logs";
    try {
      await addDoc(collection(db, colPath), {
        actionType,
        details,
        operatorEmail: currentOperatorEmail,
        timestamp:
          new Date().toLocaleDateString(isEn ? "en-US" : "bn-BD") +
          " " +
          new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
        createdAt: new Date()
      });
      fetchActionLogs();
    } catch (err) {
      console.warn("Could not append admin action log:", err);
    }
  };

  // Fetch User Logs (Strictly real Firestore records — zero mock data)
  const fetchUserLogs = async () => {
    setLoadingLogs(true);
    try {
      const q = query(collection(db, "user_logs"), orderBy("timestamp", "desc"), limit(100));
      const querySnapshot = await getDocs(q);
      const list: UserLog[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as UserLog);
      });
      setUserLogs(list);
    } catch (err) {
      console.warn("Failed retrieving live user logs:", err);
      setUserLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  // Fetch Admin Action Logs (Strictly real Firestore records — zero mock data)
  const fetchActionLogs = async () => {
    setLoadingActions(true);
    try {
      const q = query(collection(db, "admin_action_logs"), orderBy("createdAt", "desc"), limit(50));
      const querySnapshot = await getDocs(q);
      const list: AdminActionLog[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as AdminActionLog);
      });
      setActionLogs(list);
    } catch (err) {
      console.warn("Could not retrieve administrative audit logs:", err);
      setActionLogs([]);
    } finally {
      setLoadingActions(false);
    }
  };

  // Fetch Sub Admins (Strictly real Firestore records)
  const fetchSubAdmins = async () => {
    try {
      const q = query(collection(db, "users"), limit(100));
      const querySnapshot = await getDocs(q);
      const list: any[] = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          data.role &&
          (data.role.toLowerCase().includes("admin") ||
            data.role.toLowerCase().includes("moderator") ||
            data.role.toLowerCase().includes("manager"))
        ) {
          list.push({ id: docSnap.id, ...data });
        }
      });
      setSubAdminsList(list);
    } catch (err) {
      console.warn("Permissions block reading sub admins:", err);
      setSubAdminsList([]);
    }
  };

  // Fetch All Registered Users (Strictly real Firestore records)
  const fetchAllUsers = async () => {
    setLoadingAllUsers(true);
    try {
      const q = query(collection(db, "users"), limit(200));
      const querySnapshot = await getDocs(q);
      const list: any[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      setAllUsersList(list);
    } catch (err) {
      console.warn("Error reading users collection:", err);
      setAllUsersList([]);
    } finally {
      setLoadingAllUsers(false);
    }
  };

  const handleUpdateRegisteredUserRole = async (targetDocId: string, userEmail: string, targetRole: string) => {
    if (!isSuperAdmin && targetRole === "Super Admin") {
      alert(t("Security policy: Only Super Admin can grant Super Admin role!", "নিরাপত্তা পলিসি: শুধুমাত্র সুপার এডমিন অন্য কাউকে সুপার এডমিন রোল প্রদান করতে পারেন!"));
      return;
    }

    try {
      setRoleUpdating(true);
      const docId = targetDocId || userEmail.replace(/[\.\#\$\[\]]/g, "_");
      const userRef = doc(db, "users", docId);

      await setDoc(userRef, { role: targetRole, updatedAt: new Date() }, { merge: true });

      setAllUsersList((prev) =>
        prev.map((u) => (u.id === targetDocId || u.email === userEmail ? { ...u, role: targetRole } : u))
      );
      setSubAdminsList((prev) =>
        prev.map((u) => (u.id === targetDocId || u.email === userEmail ? { ...u, role: targetRole } : u))
      );

      await logAdminAction(
        "User Role Update",
        t(`Updated role for '${userEmail}' to '${targetRole}'.`, `ব্যবহারকারী '${userEmail}' এর অ্যাকাউন্ট রোল '${targetRole}' এ পরিবর্তন করা হয়েছে।`)
      );
      alert(t(`Role saved to Firestore: ${userEmail} -> ${targetRole}`, `অ্যাকাউন্ট রোল সফলভাবে ফায়ারস্টোরে সেভ হয়েছে! '${userEmail}' -> ${targetRole}`));
    } catch (err) {
      alert(`${t("Error updating role:", "রোল আপডেট করতে ত্রুটি:")} ${err}`);
    } finally {
      setRoleUpdating(false);
    }
  };

  // Fetch Real Analytics Sessions & User Analytics (zero mock fallback)
  const fetchAnalyticsSessions = async () => {
    setLoadingAnalytics(true);
    try {
      const q = query(collection(db, "analytics_sessions"), limit(500));
      const snap = await getDocs(q);
      const list: any[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const ta = parseAnalyticsDate(a.lastActiveTime || a.createdAt).getTime();
        const tb = parseAnalyticsDate(b.lastActiveTime || b.createdAt).getTime();
        return tb - ta;
      });
      setAnalyticsSessions(list);

      try {
        const uaQuery = query(collection(db, "user_analytics"), limit(1000));
        const uaSnap = await getDocs(uaQuery);
        const uaList: any[] = [];
        uaSnap.forEach((d) => uaList.push({ id: d.id, ...d.data() }));
        setUserAnalyticsDocs(uaList);
      } catch (uaErr) {
        console.warn("User analytics collection fetch silent catch:", uaErr);
        setUserAnalyticsDocs([]);
      }
    } catch (err) {
      console.warn("Analytics retrieval error:", err);
      setAnalyticsSessions([]);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // Fetch Ad Campaigns (zero mock fallback)
  const fetchAdCampaigns = async () => {
    try {
      const snap = await getDocs(collection(db, "ad_campaigns"));
      const list: any[] = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      setAdCampaignsList(list);
    } catch (err) {
      console.warn("Ad campaigns fetch error:", err);
      setAdCampaignsList([]);
    }
  };

  const handleSaveAdCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle.trim() || !adTargetUrl.trim()) return;

    setAdSaving(true);
    setAdSuccess(false);

    try {
      const adDoc = {
        title: adTitle.trim(),
        subtitle: adSubtitle.trim(),
        imageUrl: adImageUrl.trim(),
        targetUrl: adTargetUrl.trim(),
        sponsorBadge: adSponsorBadge.trim() || "Official Notice",
        active: true,
        impressions: 0,
        clicks: 0,
        createdAt: new Date()
      };

      await addDoc(collection(db, "ad_campaigns"), adDoc);
      await logAdminAction(
        "Ad Campaign Created",
        t(`Published new ad banner: "${adTitle}"`, `নতুন অ্যাডভার্টাইজমেন্ট ব্যানার তৈরি করা হয়েছে: "${adTitle}"`)
      );

      setAdTitle("");
      setAdSubtitle("");
      setAdImageUrl("");
      setAdTargetUrl("");
      setAdSuccess(true);
      fetchAdCampaigns();
      setTimeout(() => setAdSuccess(false), 4000);
    } catch (err) {
      alert(`${t("Failed to publish campaign:", "অ্যাড তৈরি করতে সমস্যা হয়েছে:")} ${err}`);
    } finally {
      setAdSaving(false);
    }
  };

  const handleToggleAdActive = async (ad: any) => {
    try {
      const adRef = doc(db, "ad_campaigns", ad.id);
      await updateDoc(adRef, { active: !ad.active });
      setAdCampaignsList(adCampaignsList.map((a) => (a.id === ad.id ? { ...a, active: !a.active } : a)));
      await logAdminAction(
        "Ad Campaign Toggle",
        t(
          `Ad banner '${ad.title}' status changed to ${!ad.active ? "Active" : "Paused"}.`,
          `অ্যাড ব্যানার '${ad.title}' এর স্ট্যাটাস ${!ad.active ? "সক্রিয়" : "নিষ্ক্রিয়"} করা হয়েছে।`
        )
      );
    } catch (err) {
      alert(`${t("Update error:", "আপডেট করতে ত্রুটি:")} ${err}`);
    }
  };

  const handleDeleteAd = async (adId: string, title: string) => {
    if (!confirm(t(`Delete ad banner '${title}'?`, `আপনি কি নিশ্চিতভাবে অ্যাড ব্যানার '${title}' মুছে ফেলতে চান?`))) return;
    try {
      await deleteDoc(doc(db, "ad_campaigns", adId));
      setAdCampaignsList(adCampaignsList.filter((a) => a.id !== adId));
      await logAdminAction("Ad Campaign Deleted", t(`Deleted ad banner '${title}'.`, `অ্যাড ব্যানার '${title}' মুছে ফেলা হয়েছে।`));
    } catch (err) {
      alert(`${t("Delete failed:", "ডিলিট করতে সমস্যা:")} ${err}`);
    }
  };

  const handleDeleteSubAdmin = async (adminId: string, adminEmail: string, adminRole: string) => {
    if (!isSuperAdmin) {
      alert(t("Security alert: Only Super Admin can delete administrative officers!", "নিরাপত্তা সতর্কতা: শুধুমাত্র সুপার এডমিনই অন্যান্য প্রশাসনিক কর্মকর্তাদের ডিলিট করতে পারেন!"));
      return;
    }

    if (adminRole === "Super Admin") {
      alert(t("Security policy: Super Admin accounts cannot be deleted.", "নিরাপত্তা পলিসি: সুপার এডমিন অ্যাকাউন্ট কখনোই ডিলিট করা সম্ভব নয়!"));
      return;
    }

    if (!confirm(t(`Delete officer '${adminEmail}'?`, `আপনি কি নিশ্চিতভাবে প্রশাসনিক কর্মকর্তা '${adminEmail}' কে ডিলিট করতে চান?`))) {
      return;
    }

    try {
      await deleteDoc(doc(db, "users", adminId));
      await logAdminAction(
        "RBAC Deletion",
        t(`Deleted officer '${adminEmail}' (${adminRole}).`, `প্রশাসনিক কর্মকর্তা '${adminEmail}' (${adminRole}) ডিলিট করা হয়েছে।`)
      );
      alert(t("Officer deleted successfully!", "প্রশাসনিক কর্মকর্তা সফলভাবে ডিলিট করা হয়েছে!"));
      fetchSubAdmins();
    } catch (err: any) {
      alert(`${t("Delete error:", "ডিলিট করতে ত্রুটি ঘটেছে:")} ${err.message || err}`);
    }
  };

  const fetchDirectoryData = async () => {
    setLoadingDir(true);
    try {
      if (selectedDirectory === "hospitals") {
        const querySnapshot = await getDocs(collection(db, "hospitals"));
        const list: HospitalItem[] = [];
        querySnapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as HospitalItem);
        });
        setHospitals(list);
      }
    } catch (err) {
      console.warn("Hospital list retrieval error:", err);
      setHospitals([]);
    } finally {
      setLoadingDir(false);
    }
  };

  useEffect(() => {
    const fetchBranding = async () => {
      try {
        const brandingRef = doc(db, "platform_config", "branding");
        const docSnap = await getDoc(brandingRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setAppName(data.appName || "স্মার্ট নাগরিক ও বিজনেস সহায়ক");
          setAppSubtitle(data.appSubtitle || "Smart Nagorik & Business Assistant");
          setLogoIcon(data.logoIcon || "Building2");
          setPrimaryColor(data.primaryColor || "#006A4E");
          setLogoUrl(data.logoUrl || "");
          setLogoSource(data.logoSource === "custom" && data.logoUrl ? "custom" : "permanent");
          setWebsiteHeroTitle(data.websiteHeroTitle || "বাংলাদেশের প্রথম এআই চালিত আইনি, সরকারি ও নাগরিক সহকারী।");
          setAppNoticeBar(data.appNoticeBar || "স্মার্ট বাংলাদেশ ২০৪১ অর্জনে আমরা আপনার পাশে আছি সবসময়।");
        }
      } catch {
        // continue with defaults
      }
    };

    const fetchAboutCms = async () => {
      try {
        const cmsSnap = await getDoc(doc(db, "platform_config", "about_cms"));
        if (cmsSnap.exists()) {
          setAboutCms((prev) => ({ ...prev, ...(cmsSnap.data() as AboutCmsData) }));
        }
      } catch {
        // continue with defaults
      }
    };

    const fetchSavedRoadmap = async () => {
      try {
        const rSnap = await getDoc(doc(db, "platform_config", "admin_roadmap"));
        if (rSnap.exists() && Array.isArray(rSnap.data().items)) {
          setSavedRoadmap(rSnap.data().items);
        }
      } catch {
        // ignore roadmap read error
      }
    };

    fetchBranding();
    fetchAboutCms();
    fetchSavedRoadmap();
    fetchUserLogs();
    fetchActionLogs();
    fetchSubAdmins();
    fetchAllUsers();
    fetchAnalyticsSessions();
    fetchAdCampaigns();
  }, []);

  useEffect(() => {
    if (activeSubTab === "Directory Database") {
      fetchDirectoryData();
    } else if (activeSubTab === "Analytics & Heatmap" || activeSubTab === "AI Growth Advisor") {
      fetchAnalyticsSessions();
    } else if (activeSubTab === "Ad Campaigns") {
      fetchAdCampaigns();
    } else if (activeSubTab === "User Roles") {
      fetchAllUsers();
    }
  }, [activeSubTab, selectedDirectory]);

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBrandingSaving(true);
    setBrandingSuccess(false);

    const data = {
      appName: appName.trim(),
      appSubtitle: appSubtitle.trim(),
      logoIcon,
      primaryColor,
      logoUrl: logoUrl.trim(),
      logoSource: logoSource === "custom" && logoUrl.trim() ? "custom" : "permanent",
      websiteHeroTitle: websiteHeroTitle.trim(),
      appNoticeBar: appNoticeBar.trim(),
      lastUpdated: new Date()
    };

    try {
      await setDoc(doc(db, "platform_config", "branding"), data);
      localStorage.setItem("platform_branding", JSON.stringify(data));
      setBrandingSuccess(true);
      await logAdminAction(
        "Branding Update",
        t(`Updated platform branding to '${appName}'.`, `ব্র্যান্ডিং সেটিংস পরিবর্তন করে নাম '${appName}' করা হয়েছে।`)
      );
      setTimeout(() => setBrandingSuccess(false), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "platform_config/branding");
    } finally {
      setBrandingSaving(false);
    }
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementMessage.trim()) return;

    setNoticeSaving(true);
    setNoticeSuccess(false);

    try {
      const noticeDoc = {
        title: announcementTitle.trim(),
        message: announcementMessage.trim(),
        timestamp:
          new Date().toLocaleDateString(isEn ? "en-US" : "bn-BD") +
          " " +
          new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
        createdAt: new Date()
      };

      await addDoc(collection(db, "announcements"), noticeDoc);
      setAnnouncementTitle("");
      setAnnouncementMessage("");
      setNoticeSuccess(true);
      await logAdminAction(
        "Notice Announcement",
        t(`Broadcasted live notice: "${announcementTitle}"`, `নতুন সিস্টেম নোটিশ ব্রডকাস্ট করা হয়েছে: "${announcementTitle}"`)
      );
      setTimeout(() => setNoticeSuccess(false), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "announcements");
    } finally {
      setNoticeSaving(false);
    }
  };

  const saveSubAdminProfileDoc = async (docId: string) => {
    await setDoc(
      doc(db, "users", docId),
      {
        email: subAdminEmail.trim(),
        displayName: subAdminName.trim(),
        role: subAdminRole,
        permissions: {
          legal: permLegal,
          health: permHealth,
          agri: permAgri
        },
        createdAt: new Date().toISOString().split("T")[0],
        updatedAt: new Date()
      },
      { merge: true }
    );

    await logAdminAction(
      "RBAC Assignment",
      t(
        `Assigned role ${subAdminRole} to '${subAdminName}' (${subAdminEmail}).`,
        `প্রশাসনিক একাউন্ট '${subAdminName}' (${subAdminEmail}) এর জন্য ${subAdminRole} রোল সংরক্ষণ করা হয়েছে।`
      )
    );

    setSubAdminEmail("");
    setSubAdminName("");
    setSubAdminPassword("");
    setSubAdminError(null);
    setSubAdminExistingEmail(false);
    setSubAdminSuccess(true);
    fetchSubAdmins();
    fetchAllUsers();
    setTimeout(() => setSubAdminSuccess(false), 4000);
  };

  const handleAssignExistingSubAdminRole = async () => {
    if (!isSuperAdmin || !subAdminEmail.trim() || !subAdminName.trim()) return;
    setSubAdminSaving(true);
    setSubAdminError(null);
    const docId = subAdminEmail.trim().replace(/[\.\#\$\[\]]/g, "_");
    try {
      await saveSubAdminProfileDoc(docId);
    } catch (err: any) {
      setSubAdminError(
        `${t("Failed to assign role:", "রোল সংরক্ষণ করতে ব্যর্থ হয়েছে:")} ${err?.message || err}`
      );
    } finally {
      setSubAdminSaving(false);
    }
  };

  const handleCreateSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubAdminError(null);
    setSubAdminExistingEmail(false);

    if (!isSuperAdmin) {
      setSubAdminError(
        t("Only Super Admin can create administrative accounts!", "দুঃখিত, শুধুমাত্র সুপার এডমিনই সাব-এডমিন তৈরি করতে পারবেন!")
      );
      return;
    }
    if (!subAdminEmail.trim() || !subAdminName.trim() || !subAdminPassword.trim()) {
      setSubAdminError(
        t("Please provide email, name, and password!", "দয়া করে ইমেইল, নাম এবং পাসওয়ার্ড সবগুলো সঠিকভাবে প্রদান করুন!")
      );
      return;
    }
    if (subAdminPassword.trim().length < 6) {
      setSubAdminError(
        t("Password must be at least 6 characters!", "পাসওয়ার্ড অবশ্যই কমপক্ষে ৬ অক্ষরের হতে হবে!")
      );
      return;
    }

    setSubAdminSaving(true);
    setSubAdminSuccess(false);

    const docId = subAdminEmail.trim().replace(/[\.\#\$\[\]]/g, "_");

    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : "";
      const { ok, status, data: resData } = await postApiJson<{ success?: boolean; uid?: string; alreadyExists?: boolean }>("/api/admin/create-user", {
        email: subAdminEmail.trim(),
        password: subAdminPassword.trim(),
        displayName: subAdminName.trim()
      }, { headers: idToken ? { Authorization: `Bearer ${idToken}` } : {} });

      if (!ok && (status === 401 || status === 403)) {
        setSubAdminError(
          t(
            "Your Super Admin session could not be verified. Please sign out and sign in again.",
            "আপনার সুপার এডমিন সেশন যাচাই করা যায়নি। দয়া করে লগআউট করে আবার লগইন করুন।"
          )
        );
        return;
      }

      if (!ok) {
        const rawErr = resData.error || "";
        if (rawErr.includes("EMAIL_EXISTS") || resData.alreadyExists) {
          setSubAdminExistingEmail(true);
          setSubAdminError(
            t(
              "This email is already registered in Firebase Auth. You can assign the selected admin role to the existing account below without changing its password.",
              "এই ইমেইলটি ইতিমধ্যে Firebase Auth-এ নিবন্ধিত রয়েছে। পাসওয়ার্ড পরিবর্তন না করেই নিচের বাটনে ক্লিক করে এই একাউন্টকে নির্বাচিত এডমিন রোল দিতে পারেন।"
            )
          );
          return;
        }
        if (rawErr.includes("WEAK_PASSWORD")) {
          setSubAdminError(t("Password must be at least 6 characters.", "পাসওয়ার্ড অবশ্যই কমপক্ষে ৬ অক্ষরের হতে হবে।"));
          return;
        }
        if (rawErr.includes("INVALID_EMAIL")) {
          setSubAdminError(t("Please enter a valid email address.", "অনুগ্রহ করে একটি সঠিক ইমেইল লিখুন।"));
          return;
        }
        setSubAdminError(
          resData.error || t("Failed to create authentication credentials.", "অথেন্টিকেশন ক্রেডেনশিয়াল তৈরি করতে ব্যর্থ হয়েছে।")
        );
        return;
      }

      await saveSubAdminProfileDoc(docId);
    } catch (err: any) {
      setSubAdminError(`${t("Failed to create account:", "অ্যাকাউন্ট তৈরি করতে ব্যর্থ হয়েছে:")} ${err?.message || err}`);
    } finally {
      setSubAdminSaving(false);
    }
  };

  const handleToggleBlockUser = async (log: UserLog) => {
    if (!isSuperAdmin) {
      alert(t("Only Super Admin can block/unblock users.", "নিরাপত্তা সতর্কতা: শুধুমাত্র সুপার এডমিন ব্লক অ্যাকশন পরিচালনা করতে পারেন।"));
      return;
    }
    const targetStatus = log.status === "blocked" ? "active" : "blocked";
    try {
      await updateDoc(doc(db, "user_logs", log.id), { status: targetStatus });
      setUserLogs(userLogs.map((l) => (l.id === log.id ? { ...l, status: targetStatus } : l)));
      await logAdminAction(
        "Security Action",
        t(`Changed status for ${log.userEmail} to '${targetStatus}'.`, `ব্যবহারকারী ${log.userEmail} এর স্ট্যাটাস '${targetStatus}' এ পরিবর্তন করা হয়েছে।`)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `user_logs/${log.id}`);
    }
  };

  const handleDeleteLog = async (logId: string, email: string) => {
    if (!isSuperAdmin) {
      alert(t("Only Super Admin can delete audit logs.", "নিরাপত্তা সতর্কতা: শুধুমাত্র সুপার এডমিন অডিট লগ ডিলিট করতে পারেন।"));
      return;
    }
    if (!confirm(t("Are you sure you want to delete this audit log?", "আপনি কি নিশ্চিতভাবে এই অডিট রেকর্ডটি মুছে ফেলতে চান?"))) return;

    try {
      await deleteDoc(doc(db, "user_logs", logId));
      setUserLogs(userLogs.filter((l) => l.id !== logId));
      await logAdminAction(
        "Security Deletion",
        t(`Deleted audit log '${logId}' (${email}).`, `অডিট ট্রেইল লগ আইডি '${logId}' (${email}) মুছে ফেলা হয়েছে।`)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `user_logs/${logId}`);
    }
  };

  const handleSaveHospital = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospNameBn.trim() || !hospLoc.trim()) return;

    const hId = editingHospId || hospNameEn.toLowerCase().replace(/[^a-z0-9]/g, "-") || "hospital-" + Date.now();

    try {
      const hospData = {
        nameBangla: hospNameBn.trim(),
        nameEnglish: hospNameEn.trim() || hospNameBn.trim(),
        location: hospLoc.trim(),
        type: hospType.trim(),
        ticketFee: hospFee.trim(),
        helpline: hospHelp.trim(),
        services: ["Emergency Care", "Government Dispensary", "OPD Services"]
      };

      await setDoc(doc(db, "hospitals", hId), hospData);

      await logAdminAction(
        editingHospId ? "Directory Edit" : "Directory Add",
        t(`Saved '${hospNameEn || hospNameBn}' in hospitals directory.`, `হাসপাতাল ডিরেক্টরিতে '${hospNameBn}' সংযুক্ত/আপডেট করা হয়েছে।`)
      );

      setHospNameBn("");
      setHospNameEn("");
      setHospLoc("");
      setHospType("");
      setHospFee("");
      setHospHelp("");
      setEditingHospId(null);
      fetchDirectoryData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `hospitals/${hId}`);
    }
  };

  const handleDeleteHospital = async (hospId: string, name: string) => {
    if (!confirm(t(`Delete '${name}' from directory?`, `আপনি কি '${name}' ডিরেক্টরি থেকে মুছে ফেলতে চান?`))) return;
    try {
      await deleteDoc(doc(db, "hospitals", hospId));
      await logAdminAction("Directory Delete", t(`Removed '${name}' from directory.`, `হাসপাতাল ডিরেক্টরি থেকে '${name}' মুছে ফেলা হয়েছে।`));
      fetchDirectoryData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `hospitals/${hospId}`);
    }
  };

  const handleStartEditHosp = (hosp: HospitalItem) => {
    setEditingHospId(hosp.id);
    setHospNameBn(hosp.nameBangla);
    setHospNameEn(hosp.nameEnglish);
    setHospLoc(hosp.location);
    setHospType(hosp.type);
    setHospFee(hosp.ticketFee);
    setHospHelp(hosp.helpline);
  };

  const filteredLogs = userLogs.filter(
    (log) =>
      (log.userEmail || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.userName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.location || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.deviceModel || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportCSV = async () => {
    try {
      if (filteredLogs.length === 0) {
        alert(t("No audit log records available to export!", "এক্সপোর্ট করার মতো কোনো অডিট লগ রেকর্ড নেই!"));
        return;
      }

      const headers = [
        "Log ID",
        "Citizen Name",
        "Email Address",
        "Device Model",
        "Operating System",
        "IP Address",
        "Estimated Location",
        "Logins Count",
        "Last Login Time",
        "Security Status"
      ];

      const csvRows = [
        headers.join(","),
        ...filteredLogs.map((log) => {
          const rowData = [
            log.id,
            log.userName || "",
            log.userEmail || "",
            log.deviceModel || "",
            log.os || "",
            isSuperAdmin ? log.ipAddress : "***.***.***.***",
            log.location || "",
            log.loginsCount?.toString() || "0",
            log.lastLogin || "",
            log.status || "active"
          ];
          return rowData.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",");
        })
      ];

      const csvContent = "\uFEFF" + csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `smart_nagorik_login_logs_${new Date().toISOString().split("T")[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await logAdminAction(
        "CSV Export",
        t(`Exported ${filteredLogs.length} login audit logs to CSV.`, `ব্যবহারকারী লগইন ডাটা অডিটের জন্য CSV ফরম্যাটে এক্সপোর্ট করা হয়েছে (${filteredLogs.length} টি রেকর্ড)।`)
      );
    } catch (err) {
      console.error("Failed to export logs as CSV:", err);
      alert(t("Failed to export CSV.", "দুঃখিত, CSV এক্সপোর্ট করার সময় একটি সমস্যা হয়েছে।"));
    }
  };

  // Real calculated analytics KPIs (strictly 0 when empty)
  const todayKey = getTodayDateKey();
  const totalTrackedSessions = analyticsSessions.length;
  const allUniqueVisitorsSet = new Set<string>();
  const todayUniqueVisitorsSet = new Set<string>();
  analyticsSessions.forEach((s) => {
    const vid = s.visitorId || s.userEmail || s.sessionId || s.id;
    allUniqueVisitorsSet.add(vid);
    if (getDateKeyFromItem(s) === todayKey) {
      todayUniqueVisitorsSet.add(vid);
    }
  });
  userAnalyticsDocs.forEach((u) => {
    const vid = u.visitorId || u.userId || u.userEmail || u.sessionId;
    if (vid) {
      allUniqueVisitorsSet.add(vid);
      if (getDateKeyFromItem(u) === todayKey) {
        todayUniqueVisitorsSet.add(vid);
      }
    }
  });

  const todayVisitorsCount = todayUniqueVisitorsSet.size;
  const allTimeUniqueVisitorsCount = allUniqueVisitorsSet.size;
  const todaySectionViewsCount = userAnalyticsDocs.filter((u) => getDateKeyFromItem(u) === todayKey).length;
  const topPopularSection = sectionBreakdown[0] || null;

  const avgDwellSeconds =
    totalTrackedSessions > 0
      ? Math.floor(analyticsSessions.reduce((acc, s) => acc + (s.dwellTimeSeconds || 0), 0) / totalTrackedSessions)
      : 0;
  const avgDwellMins = Math.floor(avgDwellSeconds / 60);
  const avgDwellRemSecs = avgDwellSeconds % 60;
  const googleAuthPct =
    totalTrackedSessions > 0
      ? Math.round((analyticsSessions.filter((s) => s.authChannel === "google").length / totalTrackedSessions) * 100)
      : 0;
  const mobilePct =
    totalTrackedSessions > 0
      ? Math.round((analyticsSessions.filter((s) => s.deviceType === "mobile").length / totalTrackedSessions) * 100)
      : 0;
  const desktopPct =
    totalTrackedSessions > 0
      ? Math.round((analyticsSessions.filter((s) => s.deviceType === "desktop").length / totalTrackedSessions) * 100)
      : 0;

  const handleFetchAiSuggestions = async (overrideFocus?: string) => {
    setAiAdvisorLoading(true);
    setAiAdvisorError(null);
    try {
      const payload = {
        lang,
        focusArea: overrideFocus || aiAdvisorFocus,
        customPrompt: aiAdvisorPrompt.trim(),
        stats: {
          todayDate: todayKey,
          todayUniqueVisitors: todayVisitorsCount,
          todaySectionViews: todaySectionViewsCount,
          allTimeUniqueVisitors: allTimeUniqueVisitorsCount,
          totalTrackedSessions,
          avgDwellSeconds,
          mobilePct,
          desktopPct,
          dailyHistory: dailyAnalyticsTotals.slice(-14),
          topSections: sectionBreakdown.slice(0, 8).map((s) => ({
            section: s.label,
            visits: s.visits,
            uniqueVisitors: s.uniqueVisitors,
            sharePct: s.sharePct
          })),
          zeroOrLowSections: sectionBreakdown.filter((s) => s.visits <= 1).map((s) => s.label),
          existingFeatures: Object.values(SECTION_CATALOG).map((v) => v.en)
        }
      };

      const { ok, data } = await postApiJson<{ suggestion?: any }>("/api/admin/suggest-upgrades", payload);
      if (!ok || !data?.suggestion) {
        throw new Error(data?.error || "AI advisor could not respond right now.");
      }
      setAiSuggestion(data.suggestion);
    } catch (err: any) {
      setAiAdvisorError(err?.message || "Failed to load AI upgrade suggestions.");
    } finally {
      setAiAdvisorLoading(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === "AI Growth Advisor" && !hasAutoSuggestedRef.current && !aiSuggestion && !aiAdvisorLoading) {
      hasAutoSuggestedRef.current = true;
      handleFetchAiSuggestions();
    }
  }, [activeSubTab]);

  const handleBookmarkRoadmapItem = async (item: { title: string; category: string; priority: string }) => {
    if (savedRoadmap.some((r) => r.title === item.title)) return;
    const nextList = [
      {
        id: "rm_" + Date.now(),
        title: item.title,
        category: item.category,
        priority: item.priority,
        savedAt: new Date().toLocaleDateString(isEn ? "en-US" : "bn-BD")
      },
      ...savedRoadmap
    ];
    setSavedRoadmap(nextList);
    try {
      await setDoc(doc(db, "platform_config", "admin_roadmap"), { items: nextList, updatedAt: new Date() });
    } catch (err) {
      console.warn("Could not save roadmap item:", err);
    }
  };

  const handleRemoveRoadmapItem = async (id: string) => {
    const nextList = savedRoadmap.filter((r) => r.id !== id);
    setSavedRoadmap(nextList);
    try {
      await setDoc(doc(db, "platform_config", "admin_roadmap"), { items: nextList, updatedAt: new Date() });
    } catch (err) {
      console.warn("Could not remove roadmap item:", err);
    }
  };

  // Navigation items with complete bilingual support
  const navTabs = [
    { name: "Dashboard", label: t("Dashboard & Metrics", "ড্যাশবোর্ড ও দৈনিক ভিজিটর"), icon: <LayoutDashboard className="w-4 h-4" /> },
    { name: "Analytics & Heatmap", label: t("Daily & Section Analytics", "দৈনিক ও সেকশন এনালিটিক্স"), icon: <BarChart3 className="w-4 h-4" /> },
    { name: "AI Growth Advisor", label: t("Auto AI Upgrade Advisor", "Auto AI আপগ্রেড পরামর্শ"), icon: <Sparkles className="w-4 h-4" /> },
    { name: "About Page CMS", label: t("About Page CMS & Gallery", "এবাউট পেজ সিএমএস ও গ্যালারি"), icon: <FileText className="w-4 h-4" /> },
    { name: "Desh CMS", label: t("Desh 64 Districts CMS", "দেশ ও ৬৪ জেলা CMS"), icon: <MapPin className="w-4 h-4" /> },
    { name: "User Roles", label: t("User Roles & Permissions", "ইউজার রোলস ও পারমিশন"), icon: <UserCheck className="w-4 h-4" /> },
    { name: "Ad Campaigns", label: t("Ad Campaigns & Banners", "এডভার্টাইজমেন্ট ও ব্যানার"), icon: <Volume2 className="w-4 h-4" /> },
    { name: "Branding CMS", label: t("Metadata & Branding CMS", "মেটাডাটা ও ব্র্যান্ডিং CMS"), icon: <SettingsIcon className="w-4 h-4" /> },
    { name: "User Audit", label: t("User Audit & Device Logs", "ইউজার লগ ও ডিভাইস অডিট"), icon: <Users className="w-4 h-4" /> },
    { name: "RBAC Controls", label: t("Admin Roles & RBAC", "এডমিন রোল ও RBAC"), icon: <Lock className="w-4 h-4" /> },
    { name: "Directory Database", label: t("Directory Database Editor", "নাগরিক ডিরেক্টরি এডিটর"), icon: <Building2 className="w-4 h-4" /> },
    { name: "Security Action Logs", label: t("Security Action Logs", "নিরাপত্তা অ্যাকশন লগ"), icon: <ShieldAlert className="w-4 h-4" /> },
    { name: "System Health", label: t("System Health & API", "সিস্টেম হেলথ ও এপিআই"), icon: <Activity className="w-4 h-4" /> },
    { name: "SEO Audit", label: t("SEO Audit", "এসইও অডিট"), icon: <Globe className="w-4 h-4" /> }
  ];

  const activeNavObj = navTabs.find((n) => n.name === activeSubTab);

  return (
    <div className="w-full text-slate-800 relative py-2">
      <div className="w-full max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl md:rounded-3xl overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[720px] relative">
        {/* Left Sidebar */}
        <aside className="w-full md:w-68 bg-slate-50/70 border-r border-slate-200 p-5 flex flex-col justify-between gap-6 shrink-0 text-left">
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-200 shadow-3xs">
                <ShieldCheck className="w-5.5 h-5.5 text-[#006A4E]" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900 tracking-wide uppercase flex items-center gap-1.5">
                  {t("Command Center", "কমান্ড সেন্টার")}
                  <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block animate-ping" />
                </h2>
                <p className="text-[9px] text-slate-500 font-mono tracking-widest mt-0.5 uppercase">
                  {t("Super-Admin Console", "সুপার-এডমিন কনসোল")}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {navTabs.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setActiveSubTab(item.name)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeSubTab === item.name
                      ? "bg-emerald-50 text-[#006A4E] border border-emerald-200 font-extrabold shadow-3xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-900 border border-transparent"
                  }`}
                >
                  <span className={activeSubTab === item.name ? "text-[#006A4E]" : "text-slate-400"}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-3.5 bg-white border border-slate-200 rounded-2xl space-y-1.5 shadow-3xs">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#006A4E]" />
              <p className="text-[9px] font-extrabold text-[#006A4E] uppercase tracking-wider">
                {t("Operator Identity", "অপারেটর আইডেন্টিটি")}
              </p>
            </div>
            <p className="text-[10px] text-slate-800 font-bold truncate" title={currentOperatorEmail}>
              {currentOperatorEmail}
            </p>
            <div className="text-[8px] text-slate-500 font-mono flex items-center justify-between pt-1 border-t border-slate-100">
              <span>
                {t("Role:", "রোল:")}{" "}
                {isSuperAdmin ? t("Super Admin (Full Access)", "সুপার এডমিন (পূর্ণ অনুমতি)") : t("Sub-Admin (Limited)", "সাব-এডমিন (সীমিত)")}
              </span>
            </div>
          </div>
        </aside>

        {/* Right Main Console Area */}
        <main ref={adminMainRef} className="flex-1 p-5 md:p-8 flex flex-col justify-between overflow-y-auto bg-white scroll-smooth">
          <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200/50 gap-3 shrink-0 text-left">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
                <span>·</span>
                <span>{t("Smart Portal", "স্মার্ট পোর্টাল")}</span>
                <span>/</span>
                <span className="text-[#006A4E]">{activeNavObj ? activeNavObj.label : activeSubTab}</span>
              </div>
              <h1 className="text-base md:text-lg font-black text-slate-900 mt-1">
                {activeSubTab === "Dashboard" && t("Daily Visitor Overview & Section Traffic", "দৈনিক ভিজিটর ও সেকশন ট্রাফিক ড্যাশবোর্ড")}
                {activeSubTab === "Analytics & Heatmap" && t("Daily Visitor Count & Complete Section Tracker", "দৈনিক ভিজিটর হিসাব ও সম্পূর্ণ সেকশন ট্র্যাকার")}
                {activeSubTab === "AI Growth Advisor" && t("Auto AI Platform Upgrade & Feature Advisor", "Auto AI সিস্টেম আপগ্রেড ও ফিউচার ফিচার পরামর্শদাতা")}
                {activeSubTab === "About Page CMS" && t("About Us Dynamic Content, Founder Profile & Gallery Manager", "আমাদের কথা পেজ ডায়নামিক কন্টেন্ট, প্রতিষ্ঠাতা প্রোফাইল ও গ্যালারি ম্যানেজার")}
                {activeSubTab === "User Roles" && t("Registered Users & Role Management", "নিবন্ধিত ব্যবহারকারী তালিকা ও অ্যাকাউন্ট রোল পরিবর্তন")}
                {activeSubTab === "Ad Campaigns" && t("Advertisement Banners & Sponsorship Manager", "এডভার্টাইজমেন্ট ব্যানার ও স্পন্সরশিপ ক্যাম্পেইন ম্যানেজার")}
                {activeSubTab === "Branding CMS" && t("Site Metadata & Live Branding CMS", "সাইট মেটাডাটা ও লাইভ ব্র্যান্ডিং সিএমএস")}
                {activeSubTab === "User Audit" && t("User Audit Trail & Device Security Logs", "ব্যবহারকারী অডিট ট্রেইল ও ডিভাইস সিকিউরিটি")}
                {activeSubTab === "RBAC Controls" && t("Role-Based Admin Access Control (RBAC)", "রোল ভিত্তিক এডমিন ও এক্সেস কন্ট্রোল (RBAC)")}
                {activeSubTab === "Directory Database" && t("Citizen Directory Database Editor", "সরকারি নাগরিক ডিরেক্টরি ডেটাবেস সম্পাদক")}
                {activeSubTab === "Security Action Logs" && t("Security Action Logs & Audit History", "নিরাপত্তা ক্রিয়াকলাপ লগ ও অডিট হিস্ট্রি")}
                {activeSubTab === "System Health" && t("Server Uptime, API Traffic, Errors & Background Jobs", "সার্ভার, এপিআই ট্রাফিক, ত্রুটি ও স্বয়ংক্রিয় কাজের অবস্থা")}
                {activeSubTab === "SEO Audit" && t("Public Pages, Search Preview & Setup Checklist", "পাবলিক পাতা, সার্চ প্রিভিউ ও সেটআপ চেকলিস্ট")}
              </h1>
            </div>

            <button
              onClick={() => {
                fetchUserLogs();
                fetchActionLogs();
                fetchAllUsers();
                fetchAnalyticsSessions();
                fetchAdCampaigns();
              }}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs || loadingAnalytics ? "animate-spin" : ""}`} />
              <span>{t("Sync Live Data", "লাইভ ডাটা রিফ্রেশ")}</span>
            </button>
          </header>

          <div className="flex-1 py-6 space-y-6">
            {/* SUBVIEW 1: DASHBOARD (Accurate Zero-Start Daily Visitors & Section Metrics) */}
            {activeSubTab === "Dashboard" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                  {[
                    {
                      title: t("Today's Unique Visitors", "আজকের মোট ভিজিটর"),
                      val: todayVisitorsCount,
                      desc: t(`Date: ${todayKey} (No login required)`, `তারিখ: ${todayKey} (লগইন ছাড়াই ভিজিট)`),
                      glow: "#006A4E",
                      icon: <Users className="w-5 h-5 text-[#006A4E]" />
                    },
                    {
                      title: t("Today's Section Views", "আজকে মোট সেকশন দেখা হয়েছে"),
                      val: todaySectionViewsCount,
                      desc: t("All sections opened today", "আজ সবগুলো সেকশনে মোট ভিজিট"),
                      glow: "#2563EB",
                      icon: <Compass className="w-5 h-5 text-blue-600" />
                    },
                    {
                      title: t("Total Unique Visitors", "সর্বমোট ইউনিক ভিজিটর"),
                      val: allTimeUniqueVisitorsCount,
                      desc: t(`${totalTrackedSessions} total recorded sessions`, `মোট ${totalTrackedSessions} টি সেশন রেকর্ড`),
                      glow: "#7C3AED",
                      icon: <Activity className="w-5 h-5 text-purple-600" />
                    },
                    {
                      title: t("Most Visited Section", "সবচেয়ে জনপ্রিয় সেকশন"),
                      val: topPopularSection
                        ? isEn
                          ? SECTION_CATALOG[topPopularSection.key]?.en || topPopularSection.label
                          : SECTION_CATALOG[topPopularSection.key]?.bn || topPopularSection.label
                        : t("None yet", "এখনো নেই"),
                      desc: topPopularSection
                        ? t(
                            `${topPopularSection.visits} visits (${topPopularSection.sharePct}% share)`,
                            `${topPopularSection.visits} বার দেখা হয়েছে (${topPopularSection.sharePct}%)`
                          )
                        : t("Waiting for first visitor", "প্রথম ভিজিটরের অপেক্ষায়"),
                      glow: "#EA580C",
                      icon: <TrendingUp className="w-5 h-5 text-orange-600" />,
                      isTextVal: true
                    }
                  ].map((card, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 p-5 rounded-2xl relative overflow-hidden transition-all hover:shadow-xs flex items-center justify-between gap-3"
                      style={{ borderBottom: `3px solid ${card.glow}` }}
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{card.title}</p>
                        <h3
                          className={`${
                            card.isTextVal ? "text-base sm:text-lg truncate" : "text-2xl"
                          } font-black text-slate-900 leading-tight tabular-nums`}
                        >
                          {card.val}
                        </h3>
                        <p className="text-[10px] text-[#006A4E] font-bold leading-snug truncate">{card.desc}</p>
                      </div>
                      <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl shrink-0">{card.icon}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                  {/* Left Column: Top Sections Breakdown + Live Public Visitor Stream */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* Top Sections Visited */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                            <BarChart3 className="w-4 h-4 text-[#006A4E]" />
                            {t("Which Sections Visitors Open Most", "কোন সেকশন মানুষ সবচেয়ে বেশি ব্যবহার করছে")}
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {t(
                              "Automatic tracking of every section across public visitors (without login).",
                              "লগইন ছাড়াই সাধারণ ভিজিটররা কোন সেকশনে কতবার যাচ্ছেন তার সরাসরি হিসাব।"
                            )}
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveSubTab("Analytics & Heatmap")}
                          className="text-[11px] font-extrabold text-[#006A4E] hover:text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg cursor-pointer transition-colors shrink-0"
                        >
                          {t("View Full Breakdown", "বিস্তারিত দেখুন")}
                        </button>
                      </div>

                      {sectionBreakdown.length === 0 ? (
                        <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 font-semibold">
                          {t(
                            "No section visits recorded yet (0 visits). As citizens browse sections, usage bars appear here automatically.",
                            "এখনো কোনো সেকশন ভিজিট রেকর্ড হয়নি (০ টি)। ব্যবহারকারীরা সেকশন দেখামাত্র এখানে হিসাব যুক্ত হবে।"
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {sectionBreakdown.slice(0, 6).map((sec) => {
                            const cat = SECTION_CATALOG[sec.key];
                            const displayName = cat ? (isEn ? cat.en : cat.bn) : sec.label;
                            return (
                              <div
                                key={sec.key}
                                className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3 space-y-2"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-slate-900 truncate">{displayName}</span>
                                  <span className="text-xs font-mono font-black text-[#006A4E] tabular-nums shrink-0">
                                    {sec.visits} {t("visits", "বার")} ({sec.sharePct}%)
                                  </span>
                                </div>
                                <div className="w-full h-2 bg-slate-200 rounded-md overflow-hidden">
                                  <div
                                    className="h-full bg-[#006A4E] rounded-md transition-all"
                                    style={{ width: `${Math.max(sec.sharePct, 4)}%` }}
                                  />
                                </div>
                                <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold tabular-nums">
                                  <span>
                                    {t("Unique Visitors:", "ইউনিক ভিজিটর:")} {sec.uniqueVisitors}
                                  </span>
                                  <span>
                                    {t("Dwell:", "সময়:")} {Math.floor(sec.totalSeconds / 60)}m {sec.totalSeconds % 60}s
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Live Public Visitor Stream from analytics_sessions */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-blue-600" />
                            {t("Live Public Visitor Stream (No Login Required)", "পাবলিক ভিজিটর লাইভ স্ট্রিম (লগইন ছাড়াই)")}
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            {t(
                              "Tracks every public visitor's daily access, visited sections, and device from zero.",
                              "সাইন-আপ ছাড়াই ওয়েবসাইটে আসা প্রতিটি ভিজিটরের তারিখ, দেখা সেকশন এবং ডিভাইসের তথ্য (০ থেকে শুরু)।"
                            )}
                          </p>
                        </div>
                        <span className="text-[10px] bg-slate-100 border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 font-mono font-bold shrink-0">
                          {t("LIVE MONITOR", "লাইভ মনিটর")}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                              <th className="p-3">{t("Visitor", "ভিজিটর")}</th>
                              <th className="p-3">{t("Date & Region", "তারিখ ও বিভাগ")}</th>
                              <th className="p-3">{t("Sections Visited", "ভিজিটকৃত সেকশন")}</th>
                              <th className="p-3">{t("Device & Dwell", "ডিভাইস ও সময়")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {loadingAnalytics ? (
                              <tr>
                                <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                                  {t("Loading live visitor sessions...", "লাইভ ভিজিটর সেশন লোড হচ্ছে...")}
                                </td>
                              </tr>
                            ) : analyticsSessions.length === 0 ? (
                              <tr>
                                <td colSpan={4} className="p-8 text-center text-slate-400 font-semibold italic">
                                  {t(
                                    "No visitor sessions recorded yet (0 records). Open sections on the site to see live tracking.",
                                    "এখনো কোনো ভিজিটর সেশন রেকর্ড হয়নি (০ টি)। ওয়েবসাইট ব্রাউজ করলেই এখানে রিয়েল-টাইম তথ্য আসবে।"
                                  )}
                                </td>
                              </tr>
                            ) : (
                              analyticsSessions.slice(0, 8).map((s) => {
                                const isAdminSession = s.authChannel === "super_admin";
                                const sectionsList: string[] = Array.isArray(s.sectionsVisited) ? s.sectionsVisited : [];
                                const dwellSec = Number(s.dwellTimeSeconds || 0);
                                return (
                                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="p-3">
                                      <div className="flex flex-col gap-0.5">
                                        <span className="font-bold text-slate-900">
                                          {isAdminSession
                                            ? t("Super Admin", "সুপার এডমিন")
                                            : t("Public Citizen (Guest)", "সাধারণ নাগরিক (লগইন ছাড়া)")}
                                        </span>
                                        <span className="text-[10px] text-slate-500 font-mono truncate max-w-[170px]">
                                          {isAdminSession
                                            ? s.userEmail
                                            : s.visitorId || s.sessionId || s.id}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="p-3 text-slate-700 font-medium tabular-nums">
                                      <div className="flex flex-col">
                                        <span className="font-mono text-[11px] font-bold text-slate-800">
                                          {getDateKeyFromItem(s)}
                                        </span>
                                        <span className="text-[10px] text-slate-500">
                                          {s.division || t("Bangladesh", "বাংলাদেশ")}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="p-3">
                                      {sectionsList.length === 0 ? (
                                        <span className="text-[10px] text-slate-400 font-medium">
                                          {t("Home", "হোম")}
                                        </span>
                                      ) : (
                                        <div className="flex flex-wrap gap-1 max-w-[230px]">
                                          {sectionsList.slice(0, 4).map((secKey) => {
                                            const cat = SECTION_CATALOG[secKey];
                                            return (
                                              <span
                                                key={secKey}
                                                className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-[#006A4E] border border-emerald-200/80"
                                              >
                                                {cat ? (isEn ? cat.en : cat.bn) : secKey}
                                              </span>
                                            );
                                          })}
                                          {sectionsList.length > 4 && (
                                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                              +{sectionsList.length - 4}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                    <td className="p-3 text-slate-600 font-mono text-[10px] tabular-nums">
                                      <div className="flex flex-col">
                                        <span className="uppercase font-bold text-slate-800">
                                          {s.deviceType || "desktop"}
                                        </span>
                                        <span className="text-slate-500">
                                          {Math.floor(dwellSec / 60)}m {dwellSec % 60}s
                                        </span>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Auto AI Advisor Quick-Launch + Notice Broadcaster + Security Guidelines */}
                  <div className="lg:col-span-4 space-y-4">
                    {/* Auto AI Upgrade Advisor Launch Card */}
                    <div className="bg-gradient-to-br from-[#006A4E] to-emerald-900 text-white rounded-2xl p-5 space-y-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          {t("Auto AI Upgrade Advisor", "Auto AI আপগ্রেড পরামর্শ")}
                        </span>
                        <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded-md">
                          {t("Smart Insights", "স্মার্ট বিশ্লেষণ")}
                        </span>
                      </div>
                      <h3 className="text-sm font-black leading-snug">
                        {t(
                          "Discover What Features to Add Next Based on Live Usage",
                          "ব্যবহারকারীর ডাটা বিশ্লেষণ করে জানুন ভবিষ্যতে নতুন কী ফিচার যোগ করবেন"
                        )}
                      </h3>
                      <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                        {t(
                          `Analyzing ${allTimeUniqueVisitorsCount} unique visitors across ${sectionBreakdown.length} tracked sections to recommend high-impact citizen upgrades.`,
                          `মোট ${allTimeUniqueVisitorsCount} জন ভিজিটর ও ${sectionBreakdown.length} টি সেকশনের তথ্য বিশ্লেষণ করে AI আপনাকে সিস্টেম আপগ্রেডের পরামর্শ দেবে।`
                        )}
                      </p>
                      <button
                        onClick={() => setActiveSubTab("AI Growth Advisor")}
                        className="w-full py-2.5 px-4 bg-white text-[#006A4E] hover:bg-emerald-50 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{t("Open Auto AI Advisor", "Auto AI পরামর্শ খুলুন")}</span>
                      </button>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Bell className="w-4 h-4 text-[#006A4E]" />
                        {t("System Notice Broadcaster", "সিস্টেম নোটিশ ব্রডকাস্টার")}
                      </h3>
                      <p className="text-[10px] text-slate-500 leading-normal">
                        {t(
                          "Notices posted here are broadcasted live to all users across the platform.",
                          "যেকোনো নোটিশ দেওয়ার সাথে সাথে এটি সমস্ত নাগরিকের উইন্ডোতে পপ-আপ আকারে ভেসে উঠবে।"
                        )}
                      </p>

                      <form onSubmit={handlePostNotice} className="space-y-3 text-xs">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                            {t("Announcement Title", "ঘোষণার টাইটেল")}
                          </label>
                          <input
                            type="text"
                            required
                            value={announcementTitle}
                            onChange={(e) => setAnnouncementTitle(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold text-slate-800"
                            placeholder={t("e.g., System Maintenance Update", "যেমন: জরুরি সরকারি সেবা নোটিশ")}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                            {t("Detailed Message", "বিস্তারিত তথ্য")}
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={announcementMessage}
                            onChange={(e) => setAnnouncementMessage(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] text-slate-700"
                            placeholder={t("Write the notice details for citizens...", "নাগরিকদের জন্য নোটিশের বিস্তারিত লিখুন...")}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div>
                            {noticeSuccess && (
                              <p className="text-[9px] text-[#006A4E] font-bold">
                                {t("✓ Broadcasted live!", "✓ সফলভাবে ব্রডকাস্ট হয়েছে!")}
                              </p>
                            )}
                          </div>
                          <button
                            type="submit"
                            disabled={noticeSaving}
                            className="bg-[#006A4E] text-white hover:bg-[#00523C] font-extrabold px-4 py-2 rounded-xl shadow-xs hover:shadow-sm transition-all cursor-pointer text-[10px] shrink-0 active:scale-95 whitespace-nowrap"
                          >
                            {noticeSaving ? t("Posting...", "পোস্ট হচ্ছে...") : t("Broadcast Notice", "ব্রডকাস্ট করুন")}
                          </button>
                        </div>
                      </form>
                    </div>

                    <div className="bg-blue-50/70 border border-blue-200/50 rounded-2xl p-4 flex gap-3 text-left">
                      <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[10px] font-bold text-blue-800 uppercase tracking-wide">
                          {t("Security Recommendations", "নিরাপত্তা সুপারিশমালা")}
                        </h4>
                        <p className="text-[9px] text-slate-600 leading-normal mt-0.5">
                          {t(
                            "Public users never need an account. Only Super Admin credentials can unlock this Command Center.",
                            "সাধারণ নাগরিকদের কোনো একাউন্ট বা লগইন প্রয়োজন নেই। শুধুমাত্র সুপার এডমিন ইমেইল দিয়ে এই কনসোলে প্রবেশ করা যায়।"
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 2: ABOUT PAGE CMS & GALLERY MANAGER */}
            {activeSubTab === "About Page CMS" && (
              <div className="space-y-6 text-left animate-fade-in">
                <div className="bg-gradient-to-r from-[#006A4E] to-emerald-900 rounded-3xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200">
                        {t("Live About Page CMS & Media Gallery", "লাইভ এবাউট পেজ সিএমএস ও মিডিয়া গ্যালারি")}
                      </span>
                    </div>
                    <h2 className="text-xl font-black">
                      {t("About Us Page Content & Gallery Manager", "আমাদের কথা পেজের তথ্য ও গ্যালারি ম্যানেজার")}
                    </h2>
                    <p className="text-xs text-emerald-100 max-w-xl">
                      {t(
                        "Edit Founder profile, company logo, office photos, platform screenshots, and dynamic gallery items.",
                        "প্রতিষ্ঠাতা প্রোফাইল, লোগো, অফিস টিম ছবি, প্ল্যাটফর্ম স্ক্রিনশট ও গ্যালারি ফটো আপডেট করুন।"
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {aboutCmsSuccess && (
                      <span className="text-xs font-bold text-amber-300 animate-bounce">
                        {t("✓ Published Live!", "✓ ওয়েবসাইটে সেভ হয়েছে!")}
                      </span>
                    )}
                    <button
                      onClick={handlePublishAboutCms}
                      disabled={aboutCmsSaving}
                      className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-2 shrink-0"
                    >
                      {aboutCmsSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{aboutCmsSaving ? t("Publishing...", "পাবলিশ হচ্ছে...") : t("Publish Changes to Public Site", "ওয়েবসাইটে লাইভ সেভ করুন")}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Founder Profile */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4 shadow-3xs">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <UserCheck className="w-5 h-5 text-[#006A4E]" />
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                        {t("1. Founder Profile Section (Joy Dutta)", "১. প্রতিষ্ঠাতা প্রোফাইল (Joy Dutta)")}
                      </h3>
                    </div>

                    <div className="flex items-start gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-200/80">
                      <div className="w-20 h-20 rounded-2xl bg-slate-200 overflow-hidden shrink-0 border border-slate-300 flex items-center justify-center text-slate-500 font-bold text-xs">
                        {aboutCms.founderProfile.photoUrl ? (
                          <img src={aboutCms.founderProfile.photoUrl} alt="Joy Dutta" className="w-full h-full object-cover object-top" />
                        ) : (
                          <span className="text-center px-1">{t("Founder Photo", "প্রতিষ্ঠাতার ছবি")}</span>
                        )}
                      </div>

                      <div className="space-y-2 flex-1">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#006A4E] hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-all shadow-3xs active:scale-95">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{t("Upload Founder Photo", "প্রতিষ্ঠাতার ছবি আপলোড")}</span>
                          <input type="file" accept="image/*" onChange={handleFounderPhotoUpload} className="hidden" />
                        </label>
                        <p className="text-[10px] text-slate-500 font-medium">
                          {t("JPG, PNG or WebP up to 3MB", "JPG, PNG বা WebP (সর্বোচ্চ ৩MB)")}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Founder Name", "প্রতিষ্ঠাতার নাম")}</label>
                        <input
                          type="text"
                          value={aboutCms.founderProfile.name}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              founderProfile: { ...prev.founderProfile, name: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl font-bold text-slate-900"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Designation (Bangla)", "পদবি (বাংলা)")}</label>
                          <input
                            type="text"
                            value={aboutCms.founderProfile.titleBn}
                            onChange={(e) =>
                              setAboutCms((prev) => ({
                                ...prev,
                                founderProfile: { ...prev.founderProfile, titleBn: e.target.value }
                              }))
                            }
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Designation (English)", "পদবি (ইংরেজি)")}</label>
                          <input
                            type="text"
                            value={aboutCms.founderProfile.titleEn}
                            onChange={(e) =>
                              setAboutCms((prev) => ({
                                ...prev,
                                founderProfile: { ...prev.founderProfile, titleEn: e.target.value }
                              }))
                            }
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl font-mono text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Biography (Bangla)", "জীবনী (বাংলা)")}</label>
                        <textarea
                          rows={2}
                          value={aboutCms.founderProfile.bioBn}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              founderProfile: { ...prev.founderProfile, bioBn: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Biography (English)", "জীবনী (ইংরেজি)")}</label>
                        <textarea
                          rows={2}
                          value={aboutCms.founderProfile.bioEn}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              founderProfile: { ...prev.founderProfile, bioEn: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl font-mono text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Company Info */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-4 shadow-3xs">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Building2 className="w-5 h-5 text-[#006A4E]" />
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                        {t("2. Company Information & Office Photos", "২. কোম্পানি তথ্য ও অফিস ছবি")}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Company Logo", "কোম্পানি লোগো")}</span>
                        <div className="w-16 h-16 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center">
                          {aboutCms.companyInfo.logoUrl ? (
                            <img src={aboutCms.companyInfo.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            <Building2 className="w-6 h-6 text-slate-400" />
                          )}
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#006A4E] hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] cursor-pointer transition-all">
                          <Upload className="w-3 h-3" />
                          <span>{t("Upload Logo", "লোগো আপলোড")}</span>
                          <input type="file" accept="image/*" onChange={handleCompanyLogoUpload} className="hidden" />
                        </label>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                        <span className="text-[9px] font-bold text-slate-500 uppercase block">{t("Office / Team Photo", "অফিস / টিম ফটো")}</span>
                        <div className="w-16 h-16 rounded-xl bg-white border border-slate-300 overflow-hidden flex items-center justify-center">
                          {aboutCms.companyInfo.officePhotoUrl ? (
                            <img src={aboutCms.companyInfo.officePhotoUrl} alt="Office" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                          )}
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#006A4E] hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] cursor-pointer transition-all">
                          <Upload className="w-3 h-3" />
                          <span>{t("Upload Office Photo", "অফিস ছবি আপলোড")}</span>
                          <input type="file" accept="image/*" onChange={handleOfficePhotoUpload} className="hidden" />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Website URL Link", "ওয়েবসাইট লিংক")}</label>
                        <input
                          type="url"
                          value={aboutCms.companyInfo.websiteUrl}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              companyInfo: { ...prev.companyInfo, websiteUrl: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl font-mono text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Company Description (Bangla)", "কোম্পানি বিবরণ (বাংলা)")}</label>
                        <textarea
                          rows={2}
                          value={aboutCms.companyInfo.descriptionBn}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              companyInfo: { ...prev.companyInfo, descriptionBn: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">{t("Company Description (English)", "কোম্পানি বিবরণ (ইংরেজি)")}</label>
                        <textarea
                          rows={2}
                          value={aboutCms.companyInfo.descriptionEn}
                          onChange={(e) =>
                            setAboutCms((prev) => ({
                              ...prev,
                              companyInfo: { ...prev.companyInfo, descriptionEn: e.target.value }
                            }))
                          }
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl font-mono text-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Screenshots Showcase Manager */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-5 shadow-3xs">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Monitor className="w-5 h-5 text-[#006A4E]" />
                        {t("3. Platform Screenshots Gallery", "৩. প্ল্যাটফর্ম স্ক্রিনশট গ্যালারি")}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        {t("Upload screenshots displayed on the About Us gallery", "এবাউট পেজে প্রদর্শনের জন্য প্ল্যাটফর্ম স্ক্রিনশট আপলোড করুন")}
                      </p>
                    </div>

                    <span className="text-xs font-mono font-bold text-[#006A4E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      {aboutCms.screenshots.length} {t("Screenshots", "টি স্ক্রিনশট")}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-3 text-xs">
                    <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#006A4E]" />
                      {t("Upload & Add New Screenshot", "নতুন স্ক্রিনশট যুক্ত করুন")}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newShotTitleBn}
                        onChange={(e) => setNewShotTitleBn(e.target.value)}
                        placeholder={t("Title (Bangla)", "শিরোনাম (বাংলা)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-900 font-bold"
                      />
                      <input
                        type="text"
                        value={newShotTitleEn}
                        onChange={(e) => setNewShotTitleEn(e.target.value)}
                        placeholder={t("Title (English)", "শিরোনাম (ইংরেজি)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-900 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newShotCaptionBn}
                        onChange={(e) => setNewShotCaptionBn(e.target.value)}
                        placeholder={t("Caption (Bangla)", "ক্যাপশন (বাংলা)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                      />
                      <input
                        type="text"
                        value={newShotCaptionEn}
                        onChange={(e) => setNewShotCaptionEn(e.target.value)}
                        placeholder={t("Caption (English)", "ক্যাপশন (ইংরেজি)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 font-mono"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <select
                        value={newShotCategory}
                        onChange={(e) => setNewShotCategory(e.target.value as any)}
                        className="w-full sm:w-auto bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800"
                      >
                        <option value="learning_dashboard">Learning Dashboard</option>
                        <option value="ai_tutor">AI Tutor</option>
                        <option value="courses">Courses</option>
                        <option value="audio_lessons">Audio Lessons</option>
                        <option value="reports">Tax & Legal Reports</option>
                        <option value="other">Other</option>
                      </select>

                      <label className="w-full sm:w-auto px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#006A4E] border border-emerald-300 font-extrabold rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>{t("Select Image File", "ছবি ফাইল আপলোড করুন")}</span>
                        <input type="file" accept="image/*" onChange={handleScreenshotPhotoUpload} className="hidden" />
                      </label>

                      {newShotImageUrl && (
                        <div className="flex items-center gap-2">
                          <img src={newShotImageUrl} alt="Preview" className="w-10 h-10 object-cover rounded-lg border border-slate-300" />
                          <span className="text-[10px] text-emerald-700 font-bold">{t("✓ Ready", "✓ প্রস্তুত")}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if ((!newShotTitleBn.trim() && !newShotTitleEn.trim()) || !newShotImageUrl) {
                            alert(t("Please provide a title and uploaded image!", "অনুগ্রহ করে শিরোনাম ও ছবি প্রদান করুন!"));
                            return;
                          }
                          const newItem: PlatformScreenshot = {
                            id: "shot-" + Date.now(),
                            titleBn: newShotTitleBn.trim() || newShotTitleEn.trim(),
                            titleEn: newShotTitleEn.trim() || newShotTitleBn.trim(),
                            captionBn: newShotCaptionBn.trim() || newShotCaptionEn.trim(),
                            captionEn: newShotCaptionEn.trim() || newShotCaptionBn.trim(),
                            category: newShotCategory,
                            imageUrl: newShotImageUrl,
                            altText: newShotTitleEn.trim() || "Screenshot"
                          };
                          setAboutCms((prev) => ({
                            ...prev,
                            screenshots: [...prev.screenshots, newItem]
                          }));
                          setNewShotTitleBn("");
                          setNewShotTitleEn("");
                          setNewShotCaptionBn("");
                          setNewShotCaptionEn("");
                          setNewShotImageUrl("");
                        }}
                        className="w-full sm:w-auto px-5 py-2 bg-[#006A4E] hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs cursor-pointer transition-all shrink-0 ml-auto"
                      >
                        {t("Add to Screenshots", "স্ক্রিনশট গ্যালারিতে যোগ করুন")}
                      </button>
                    </div>
                  </div>

                  {aboutCms.screenshots.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      {t("No screenshots uploaded yet (0 items).", "এখনো কোনো স্ক্রিনশট যুক্ত করা হয়নি (০ টি)।")}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {aboutCms.screenshots.map((shot, idx) => (
                        <div key={shot.id} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between">
                          <div className="aspect-video bg-slate-900 relative group overflow-hidden">
                            <img src={shot.imageUrl} alt={shot.altText} className="w-full h-full object-cover" />
                            <span className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-wider bg-slate-900/80 text-white px-2 py-0.5 rounded-md">
                              {shot.category}
                            </span>
                          </div>
                          <div className="p-3.5 space-y-1.5 flex-1">
                            <h4 className="font-bold text-slate-900 text-xs leading-snug">{isEn ? shot.titleEn : shot.titleBn}</h4>
                            <p className="text-[10px] text-slate-500 leading-normal line-clamp-2">{isEn ? shot.captionEn : shot.captionBn}</p>
                          </div>
                          <div className="p-2 bg-white border-t border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const list = [...aboutCms.screenshots];
                                  [list[idx], list[idx - 1]] = [list[idx - 1], list[idx]];
                                  setAboutCms((prev) => ({ ...prev, screenshots: list }));
                                }}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === aboutCms.screenshots.length - 1}
                                onClick={() => {
                                  const list = [...aboutCms.screenshots];
                                  [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
                                  setAboutCms((prev) => ({ ...prev, screenshots: list }));
                                }}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setAboutCms((prev) => ({
                                  ...prev,
                                  screenshots: prev.screenshots.filter((s) => s.id !== shot.id)
                                }))
                              }
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Public Gallery Manager */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-5 shadow-3xs">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-[#006A4E]" />
                        {t("4. Public Platform Media Gallery Manager", "৪. পাবলিক প্ল্যাটফর্ম ফটো গ্যালারি এডিটর")}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        {t("Manage dynamic photo gallery items with captions and alt text", "গ্যালারি ছবি, শিরোনাম ও ক্যাপশন পরিচালনা করুন")}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#006A4E] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      {aboutCms.galleryItems.length} {t("Gallery Items", "টি গ্যালারি ফটো")}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-3 text-xs">
                    <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#006A4E]" />
                      {t("Upload & Add Gallery Photo", "নতুন গ্যালারি ফটো যুক্ত করুন")}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newGalTitleBn}
                        onChange={(e) => setNewGalTitleBn(e.target.value)}
                        placeholder={t("Image Title (Bangla)", "ছবির শিরোনাম (বাংলা)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-900 font-bold"
                      />
                      <input
                        type="text"
                        value={newGalTitleEn}
                        onChange={(e) => setNewGalTitleEn(e.target.value)}
                        placeholder={t("Image Title (English)", "ছবির শিরোনাম (ইংরেজি)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-900 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newGalCaptionBn}
                        onChange={(e) => setNewGalCaptionBn(e.target.value)}
                        placeholder={t("Caption (Bangla)", "ক্যাপশন (বাংলা)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                      />
                      <input
                        type="text"
                        value={newGalCaptionEn}
                        onChange={(e) => setNewGalCaptionEn(e.target.value)}
                        placeholder={t("Caption (English)", "ক্যাপশন (ইংরেজি)")}
                        className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 font-mono"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <input
                        type="text"
                        value={newGalAltText}
                        onChange={(e) => setNewGalAltText(e.target.value)}
                        placeholder={t("Alt Text for Accessibility", "অ্যাক্সেসিবিলিটি Alt Text")}
                        className="w-full sm:flex-1 bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800"
                      />

                      <label className="w-full sm:w-auto px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#006A4E] border border-emerald-300 font-extrabold rounded-xl text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 shrink-0">
                        <Upload className="w-4 h-4" />
                        <span>{t("Select Photo", "ফটো সিলেক্ট করুন")}</span>
                        <input type="file" accept="image/*" onChange={handleGalleryPhotoUpload} className="hidden" />
                      </label>

                      {newGalImageUrl && (
                        <div className="flex items-center gap-2">
                          <img src={newGalImageUrl} alt="Preview" className="w-10 h-10 object-cover rounded-lg border border-slate-300" />
                          <span className="text-[10px] text-emerald-700 font-bold">{t("✓ Ready", "✓ প্রস্তুত")}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if ((!newGalTitleBn.trim() && !newGalTitleEn.trim()) || !newGalImageUrl) {
                            alert(t("Please provide a title and uploaded photo!", "অনুগ্রহ করে শিরোনাম ও ফটো প্রদান করুন!"));
                            return;
                          }
                          const newItem: GalleryItem = {
                            id: "gal-" + Date.now(),
                            titleBn: newGalTitleBn.trim() || newGalTitleEn.trim(),
                            titleEn: newGalTitleEn.trim() || newGalTitleBn.trim(),
                            captionBn: newGalCaptionBn.trim() || newGalCaptionEn.trim(),
                            captionEn: newGalCaptionEn.trim() || newGalCaptionBn.trim(),
                            altText: newGalAltText.trim() || newGalTitleEn.trim() || "Gallery Image",
                            imageUrl: newGalImageUrl
                          };
                          setAboutCms((prev) => ({
                            ...prev,
                            galleryItems: [...prev.galleryItems, newItem]
                          }));
                          setNewGalTitleBn("");
                          setNewGalTitleEn("");
                          setNewGalCaptionBn("");
                          setNewGalCaptionEn("");
                          setNewGalAltText("");
                          setNewGalImageUrl("");
                        }}
                        className="w-full sm:w-auto px-5 py-2 bg-[#006A4E] hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs cursor-pointer transition-all shrink-0 ml-auto"
                      >
                        {t("Add to Gallery", "গ্যালারিতে যুক্ত করুন")}
                      </button>
                    </div>
                  </div>

                  {aboutCms.galleryItems.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      {t("No gallery photos uploaded yet (0 items).", "এখনো কোনো গ্যালারি ফটো যুক্ত করা হয়নি (০ টি)।")}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {aboutCms.galleryItems.map((gal, idx) => (
                        <div key={gal.id} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between">
                          <div className="aspect-video bg-slate-900 relative overflow-hidden">
                            <img src={gal.imageUrl} alt={gal.altText} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-3.5 space-y-1.5 flex-1">
                            <h4 className="font-bold text-slate-900 text-xs leading-snug">{isEn ? gal.titleEn : gal.titleBn}</h4>
                            <p className="text-[10px] text-slate-500 leading-normal line-clamp-2">{isEn ? gal.captionEn : gal.captionBn}</p>
                          </div>
                          <div className="p-2 bg-white border-t border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const list = [...aboutCms.galleryItems];
                                  [list[idx], list[idx - 1]] = [list[idx - 1], list[idx]];
                                  setAboutCms((prev) => ({ ...prev, galleryItems: list }));
                                }}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === aboutCms.galleryItems.length - 1}
                                onClick={() => {
                                  const list = [...aboutCms.galleryItems];
                                  [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
                                  setAboutCms((prev) => ({ ...prev, galleryItems: list }));
                                }}
                                className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setAboutCms((prev) => ({
                                  ...prev,
                                  galleryItems: prev.galleryItems.filter((g) => g.id !== gal.id)
                                }))
                              }
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBVIEW 3: USER ROLES MANAGEMENT */}
            {activeSubTab === "User Roles" && (
              <div className="space-y-6 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Total Registered Users", "মোট নিবন্ধিত ইউজার")}</p>
                    <h3 className="text-xl font-black text-slate-900 font-mono">{allUsersList.length}</h3>
                    <p className="text-[9px] text-[#006A4E] font-bold">{t("Live Firestore users collection", "ফায়ারস্টোর ইউজার ডেটাবেস")}</p>
                  </div>

                  <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Citizens", "সাধারণ নাগরিক")}</p>
                    <h3 className="text-xl font-black text-[#006A4E] font-mono">
                      {allUsersList.filter((u) => !u.role || u.role === "Citizen" || u.role === "Registered Citizen").length}
                    </h3>
                    <p className="text-[9px] text-slate-500 font-medium">{t("Standard citizen accounts", "স্মার্ট নাগরিক অ্যাকাউন্ট")}</p>
                  </div>

                  <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Moderators & Managers", "মডারেটর ও ম্যানেজার")}</p>
                    <h3 className="text-xl font-black text-blue-600 font-mono">
                      {allUsersList.filter((u) => u.role === "Moderator" || u.role === "Manager").length}
                    </h3>
                    <p className="text-[9px] text-blue-600 font-bold">{t("Sector support officers", "সেক্টর সহায়তা কর্মকর্তা")}</p>
                  </div>

                  <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Admins & Super Admins", "এডমিন ও সুপার এডমিন")}</p>
                    <h3 className="text-xl font-black text-purple-600 font-mono">
                      {allUsersList.filter((u) => u.role === "Admin" || u.role === "Super Admin" || u.role === "Sector Admin").length}
                    </h3>
                    <p className="text-[9px] text-purple-600 font-bold">{t("Full system permissions", "পূর্ণ সিস্টেম পারমিশনপ্রাপ্ত")}</p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#006A4E]" />
                        {t("Registered Account Roles Directory", "নিবন্ধিত ইউজার রোলস ডিরেক্টরি")}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        {t(
                          "Update user account roles directly in Firestore (Citizen -> Moderator -> Admin -> Super Admin).",
                          "ফায়ারস্টোরের users কালেকশনের যেকোনো ইউজারের অ্যাকাউন্ট রোল সরাসরি আপডেট করুন।"
                        )}
                      </p>
                    </div>

                    <button
                      onClick={fetchAllUsers}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#006A4E] border border-emerald-200/80 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingAllUsers ? "animate-spin" : ""}`} />
                      <span>{t("Refresh Users", "রিফ্রেশ ইউজারস")}</span>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={userRoleSearch}
                        onChange={(e) => setUserRoleSearch(e.target.value)}
                        placeholder={t("Search by name or email...", "নাম অথবা ইমেইল দিয়ে সার্চ করুন...")}
                        className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3 py-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#006A4E] focus:bg-white"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap">{t("Role Filter:", "রোল ফিল্টার:")}</span>
                      <select
                        value={selectedRoleFilter}
                        onChange={(e) => setSelectedRoleFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#006A4E]"
                      >
                        <option value="All">{t("All Roles", "সকল রোল")}</option>
                        <option value="Citizen">{t("Citizen", "সাধারণ নাগরিক")}</option>
                        <option value="Moderator">{t("Moderator", "মডারেটর")}</option>
                        <option value="Manager">{t("Manager", "ম্যানেজার")}</option>
                        <option value="Admin">{t("Admin", "এডমিন")}</option>
                        <option value="Super Admin">{t("Super Admin", "সুপার এডমিন")}</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                          <th className="p-3.5">{t("User Name & Email", "ব্যবহারকারীর নাম ও ইমেইল")}</th>
                          <th className="p-3.5">{t("Current Role", "বর্তমান রোল")}</th>
                          <th className="p-3.5">{t("Joined", "নিবন্ধন তারিখ")}</th>
                          <th className="p-3.5 text-center">{t("Update Role in Firestore", "নতুন রোল নির্বাচন ও আপডেট")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {loadingAllUsers ? (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-slate-500 font-bold italic">
                              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#006A4E]" />
                              {t("Loading users from Firestore...", "ফায়ারস্টোর থেকে ইউজার লিস্ট লোড হচ্ছে...")}
                            </td>
                          </tr>
                        ) : allUsersList.filter((u) => {
                            const matchesSearch =
                              (u.displayName || "").toLowerCase().includes(userRoleSearch.toLowerCase()) ||
                              (u.email || "").toLowerCase().includes(userRoleSearch.toLowerCase());
                            const matchesRole =
                              selectedRoleFilter === "All" ||
                              (selectedRoleFilter === "Citizen" && (!u.role || u.role.includes("Citizen"))) ||
                              (u.role && u.role.toLowerCase().includes(selectedRoleFilter.toLowerCase()));
                            return matchesSearch && matchesRole;
                          }).length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-8 text-center text-slate-400 font-bold italic">
                              {t("No registered users found (0 records).", "কোনো নিবন্ধিত ইউজার পাওয়া যায়নি (০ টি)।")}
                            </td>
                          </tr>
                        ) : (
                          allUsersList
                            .filter((u) => {
                              const matchesSearch =
                                (u.displayName || "").toLowerCase().includes(userRoleSearch.toLowerCase()) ||
                                (u.email || "").toLowerCase().includes(userRoleSearch.toLowerCase());
                              const matchesRole =
                                selectedRoleFilter === "All" ||
                                (selectedRoleFilter === "Citizen" && (!u.role || u.role.includes("Citizen"))) ||
                                (u.role && u.role.toLowerCase().includes(selectedRoleFilter.toLowerCase()));
                              return matchesSearch && matchesRole;
                            })
                            .map((usr) => {
                              const currentRole = usr.role || "Citizen";
                              const isSuper = currentRole === "Super Admin";

                              return (
                                <tr key={usr.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="p-3.5">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#006A4E] font-black flex items-center justify-center text-xs shrink-0">
                                        {(usr.displayName || usr.email || "U").substring(0, 1).toUpperCase()}
                                      </div>
                                      <div>
                                        <div className="font-extrabold text-slate-900">{usr.displayName || t("Registered User", "নিবন্ধিত ইউজার")}</div>
                                        <div className="text-[10px] text-slate-400 font-mono leading-none mt-0.5">{usr.email}</div>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="p-3.5">
                                    <span
                                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border inline-block ${
                                        currentRole === "Super Admin"
                                          ? "bg-purple-50 text-purple-800 border-purple-200"
                                          : currentRole === "Admin" || currentRole === "Sector Admin"
                                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                          : currentRole === "Moderator" || currentRole === "Manager"
                                          ? "bg-blue-50 text-blue-800 border-blue-200"
                                          : "bg-slate-100 text-slate-700 border-slate-200"
                                      }`}
                                    >
                                      {currentRole}
                                    </span>
                                  </td>

                                  <td className="p-3.5 font-mono text-[11px] text-slate-500">
                                    {typeof usr.createdAt === "string" ? usr.createdAt : "-"}
                                  </td>

                                  <td className="p-3.5 text-center">
                                    {isSuper && !isSuperAdmin ? (
                                      <span className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                                        <Lock className="w-3.5 h-3.5" /> {t("Super Admin Protected", "সুপার এডমিন সংরক্ষিত")}
                                      </span>
                                    ) : (
                                      <select
                                        value={currentRole}
                                        onChange={(e) => handleUpdateRegisteredUserRole(usr.id, usr.email, e.target.value)}
                                        disabled={roleUpdating}
                                        className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#006A4E] shadow-2xs cursor-pointer"
                                      >
                                        <option value="Citizen">{t("Citizen", "Citizen (সাধারণ নাগরিক)")}</option>
                                        <option value="Registered Citizen">{t("Registered Citizen", "Registered Citizen (নিবন্ধিত)")}</option>
                                        <option value="Moderator">{t("Moderator", "Moderator (মডারেটর)")}</option>
                                        <option value="Manager">{t("Manager", "Manager (ম্যানেজার)")}</option>
                                        <option value="Admin">{t("Admin", "Admin (এডমিন)")}</option>
                                        <option value="Super Admin">{t("Super Admin", "Super Admin (সুপার এডমিন)")}</option>
                                      </select>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 4: REAL-TIME USER ANALYTICS & HEATMAP (Zero-Start Accurate) */}
            {activeSubTab === "Analytics & Heatmap" && (
              <div className="space-y-6 text-left">
                <div className="bg-gradient-to-r from-[#006A4E]/10 via-emerald-500/10 to-teal-500/10 border border-emerald-300 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-3xs">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#006A4E] bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {t("Report Exporter & Clean Start", "রিপোর্ট এক্সপোর্ট ও জিরো রিসেট")}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900">
                      {t("Monthly Analytics CSV Export & Data Control", "মাসিক এনালিটিক্স CSV রিপোর্ট ডাউনলোড ও ডাটা কন্ট্রোল")}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t(
                        "100% accurate live Firestore analytics starting from 0. Export CSV or reset test sessions cleanly.",
                        "শতভাগ নির্ভুল লাইভ ফায়ারস্টোর এনালাইটিক্স (০ থেকে শুরু)। CSV এক্সপোর্ট করুন অথবা প্রয়োজন হলে কাউন্টার রিসেট করুন।"
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto shrink-0">
                    <input
                      type="month"
                      value={selectedReportMonth}
                      onChange={(e) => setSelectedReportMonth(e.target.value)}
                      className="bg-white border border-slate-300 px-3 py-2 rounded-xl text-xs font-mono font-bold text-slate-800 outline-none focus:border-[#006A4E]"
                    />
                    <button
                      onClick={handleExportMonthlyReport}
                      className="px-4 py-2.5 bg-[#006A4E] hover:bg-emerald-800 text-white font-black rounded-xl text-xs transition-all cursor-pointer shadow-md flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 text-white" />
                      <span>{t("Download CSV Report", "ডাউনলোড রিপোর্ট (CSV)")}</span>
                    </button>
                    {isSuperAdmin && (
                      <button
                        onClick={handleResetAnalyticsToZero}
                        disabled={resettingStats}
                        className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-black rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{resettingStats ? t("Resetting...", "রিসেট হচ্ছে...") : t("Reset to 0", "০-তে রিসেট করুন")}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* DAU / MAU Performance Bar Chart */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#006A4E]" />
                        {t("Interactive User Traffic Chart (DAU / MAU Analytics)", "ইন্টারঅ্যাক্টিভ ইউজার ট্রাফিক চার্ট (DAU / MAU)")}
                      </h3>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        {t("Live daily & monthly active user metrics from Firestore", "ফায়ারস্টোর থেকে প্রাপ্ত দৈনিক এবং মাসিক সক্রিয় ব্যবহারকারীর সঠিক গ্রাফ")}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-end sm:self-auto">
                      <button
                        onClick={() => setChartViewType("daily")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                          chartViewType === "daily" ? "bg-[#006A4E] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {t("Daily Traffic (DAU)", "দৈনিক ট্রাফিক (DAU)")}
                      </button>
                      <button
                        onClick={() => setChartViewType("monthly")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                          chartViewType === "monthly" ? "bg-[#006A4E] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {t("Monthly Trend (MAU)", "মাসিক ট্রেন্ড (MAU)")}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    {chartViewType === "daily" ? (
                      dailyAnalyticsTotals.length === 0 ? (
                        <div className="h-56 flex flex-col items-center justify-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-semibold">
                          {t("No daily analytics recorded yet (Starts cleanly from 0).", "এখনো কোনো দৈনিক এনালিটিক্স ডাটা রেকর্ড হয়নি (০ থেকে শুরু)।")}
                        </div>
                      ) : (
                        <div className="h-64 sm:h-72 w-full pt-4 pb-1 bg-slate-50/50 rounded-xl border border-slate-100">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dailyAnalyticsTotals} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#64748B", fontWeight: 600 }} />
                              <YAxis tick={{ fontSize: 10, fill: "#64748B", fontWeight: 600 }} />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#0F172A",
                                  borderColor: "#334155",
                                  borderRadius: "12px",
                                  color: "#FFFFFF",
                                  fontSize: "11px"
                                }}
                              />
                              <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 700, paddingTop: "6px" }} />
                              <Bar name={t("Active Users", "সক্রিয় ইউজার")} dataKey="activeUsers" fill="#006A4E" radius={[6, 6, 0, 0]} maxBarSize={32} />
                              <Bar name={t("Total Sessions", "মোট সেশনস")} dataKey="totalSessions" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={32} />
                              <Bar name={t("Total Minutes", "সেশন সময় (মিনিট)")} dataKey="totalMinutes" fill="#14B8A6" radius={[6, 6, 0, 0]} maxBarSize={32} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )
                    ) : monthlyAnalyticsTotals.length === 0 ? (
                      <div className="h-56 flex flex-col items-center justify-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-semibold">
                        {t("No monthly analytics recorded yet (Starts cleanly from 0).", "এখনো কোনো মাসিক এনালিটিক্স ডাটা রেকর্ড হয়নি (০ থেকে শুরু)।")}
                      </div>
                    ) : (
                      <div className="h-64 sm:h-72 w-full pt-4 pb-1 bg-slate-50/50 rounded-xl border border-slate-100">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={monthlyAnalyticsTotals} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#64748B", fontWeight: 600 }} />
                            <YAxis tick={{ fontSize: 10, fill: "#64748B", fontWeight: 600 }} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "#0F172A",
                                borderColor: "#334155",
                                borderRadius: "12px",
                                color: "#FFFFFF",
                                fontSize: "11px"
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 700, paddingTop: "6px" }} />
                            <Bar name={t("Monthly Visitors", "মাসিক ভিজিটর")} dataKey="visitors" fill="#006A4E" radius={[6, 6, 0, 0]} maxBarSize={36} />
                            <Bar name={t("Total Sessions", "মোট সেশনস")} dataKey="sessions" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={36} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>

                {/* Accurate Zero-Based Analytics KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Total Tracked Sessions", "মোট ট্র্যাকিং সেশনস")}</p>
                    <h3 className="text-2xl font-black text-slate-900 font-mono tabular-nums">{totalTrackedSessions}</h3>
                    <p className="text-[10px] text-[#006A4E] font-bold">{t("Live Firestore sessions", "রিয়েল-টাইম ক্লাউড ট্র্যাকিং")}</p>
                  </div>

                  <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Avg Dwell Time", "গড় সেশন স্থায়িত্ব")}</p>
                    <h3 className="text-2xl font-black text-slate-900 font-mono tabular-nums">
                      {avgDwellMins}m {avgDwellRemSecs}s
                    </h3>
                    <p className="text-[10px] text-blue-600 font-bold">{t("Average session duration", "ব্যবহারকারীদের গড় পোর্টালে থাকার সময়")}</p>
                  </div>

                  <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Google vs Guest Sign-In", "গুগল বনাম গেস্ট সাইন-ইন")}</p>
                    <h3 className="text-2xl font-black text-slate-900 font-mono tabular-nums">
                      {googleAuthPct}% {t("Google Auth", "গুগল Auth")}
                    </h3>
                    <p className="text-[10px] text-teal-600 font-bold">
                      {t("Guest Sessions:", "গেস্ট ইউজার:")} {analyticsSessions.filter((s) => s.authChannel === "guest").length}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1 shadow-3xs">
                    <p className="text-[9px] font-black uppercase tracking-wider text-slate-500">{t("Primary Device Platform", "প্রধান ব্যবহারকারী প্ল্যাটফর্ম")}</p>
                    <h3 className="text-2xl font-black text-slate-900 font-mono tabular-nums">
                      {mobilePct}% {t("Mobile", "মোবাইল")}
                    </h3>
                    <p className="text-[10px] text-purple-600 font-bold">{t("Desktop/Tablet accounts for the rest", "বাকি অংশ ডেস্কটপ/ট্যাবলেট")}</p>
                  </div>
                </div>

                {/* Division Breakdown Bars (Strictly real counts — zero Math.random) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-[#006A4E]" />
                      {t("Divisional Visitor Heatmap", "বিভাগভিত্তিক নাগরিক ভিজিটর বিভাজন")}
                    </h3>

                    <div className="space-y-3">
                      {[
                        { id: "Dhaka", bn: "ঢাকা বিভাগ", en: "Dhaka Division" },
                        { id: "Chattogram", bn: "চট্টগ্রাম বিভাগ", en: "Chattogram Division" },
                        { id: "Rajshahi", bn: "রাজশাহী বিভাগ", en: "Rajshahi Division" },
                        { id: "Khulna", bn: "খুলনা বিভাগ", en: "Khulna Division" },
                        { id: "Sylhet", bn: "সিলেট বিভাগ", en: "Sylhet Division" },
                        { id: "Barishal", bn: "বরিশাল বিভাগ", en: "Barishal Division" },
                        { id: "Rangpur", bn: "রংপুর বিভাগ", en: "Rangpur Division" },
                        { id: "Mymensingh", bn: "ময়মনসিংহ বিভাগ", en: "Mymensingh Division" }
                      ].map((div) => {
                        const count = analyticsSessions.filter((s) => s.division === div.id).length;
                        const pct = totalTrackedSessions > 0 ? Math.min(100, Math.round((count / totalTrackedSessions) * 100)) : 0;
                        return (
                          <div key={div.id} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-slate-800">
                              <span>{isEn ? div.en : div.bn}</span>
                              <span className="font-mono text-slate-500">
                                {count} {t("sessions", "টি সেশন")} ({pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                              <div className="bg-[#006A4E] h-2.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        {t("Auth Channel Breakdown", "লগইন পদ্ধতি বিভাজন")}
                      </h3>

                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-emerald-800 uppercase">{t("Google Sign-In", "গুগল সাইন-ইন")}</p>
                          <p className="text-lg font-black text-emerald-950 font-mono">
                            {analyticsSessions.filter((s) => s.authChannel === "google").length}
                          </p>
                        </div>
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-blue-800 uppercase">{t("Email/Password", "ইমেইল/পাসওয়ার্ড")}</p>
                          <p className="text-lg font-black text-blue-950 font-mono">
                            {analyticsSessions.filter((s) => s.authChannel === "email_password").length}
                          </p>
                        </div>
                        <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-slate-700 uppercase">{t("Guest Access", "গেস্ট অ্যাক্সেস")}</p>
                          <p className="text-lg font-black text-slate-900 font-mono">
                            {analyticsSessions.filter((s) => s.authChannel === "guest").length}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-purple-600" />
                        {t("Device Platform Distribution", "ডিভাইস টাইপ বিভাজন")}
                      </h3>

                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-purple-800 uppercase">{t("Mobile", "মোবাইল")}</p>
                          <p className="text-lg font-black text-purple-950 font-mono">
                            {analyticsSessions.filter((s) => s.deviceType === "mobile").length}
                          </p>
                        </div>
                        <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-sky-800 uppercase">{t("Desktop", "ডেস্কটপ")}</p>
                          <p className="text-lg font-black text-sky-950 font-mono">
                            {analyticsSessions.filter((s) => s.deviceType === "desktop").length}
                          </p>
                        </div>
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                          <p className="text-[9px] font-black text-amber-800 uppercase">{t("Tablet", "ট্যাবলেট")}</p>
                          <p className="text-lg font-black text-amber-950 font-mono">
                            {analyticsSessions.filter((s) => s.deviceType === "tablet").length}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* COMPLETE SECTION-BY-SECTION TRACKING & DAILY VISITOR HISTORY */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Per-Section Tracking Matrix */}
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <Compass className="w-4 h-4 text-[#006A4E]" />
                          {t("Complete Section-by-Section Tracking", "ওয়েবসাইটের প্রতিটি সেকশনে ভিজিটর পরিসংখ্যান")}
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {t("Shows exactly which features citizens open and how long they stay", "সাধারণ মানুষ কোন সেকশনটি কতবার ও কতক্ষণ ব্যবহার করছেন")}
                        </p>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                            <th className="p-2.5">{t("Website Section", "ওয়েবসাইট সেকশন")}</th>
                            <th className="p-2.5 text-right">{t("Views", "ভিজিট")}</th>
                            <th className="p-2.5 text-right">{t("Visitors", "ভিজিটর")}</th>
                            <th className="p-2.5 text-right">{t("Time", "সময়")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sectionBreakdown.map((sec) => (
                            <tr key={sec.key} className="hover:bg-slate-50/70">
                              <td className="p-2.5">
                                <div className="font-bold text-slate-900">{sec.label}</div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden max-w-[200px]">
                                  <div className="h-full bg-[#006A4E] rounded-full" style={{ width: `${sec.sharePct}%` }} />
                                </div>
                              </td>
                              <td className="p-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">{sec.visits}</td>
                              <td className="p-2.5 text-right font-mono text-slate-600 tabular-nums">{sec.uniqueVisitors}</td>
                              <td className="p-2.5 text-right font-mono text-slate-500 tabular-nums">
                                {sec.totalSeconds >= 60 ? `${Math.round(sec.totalSeconds / 60)}m` : `${sec.totalSeconds}s`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Day-by-Day Visitor Log Table */}
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-600" />
                        {t("Day-by-Day Visitor Count", "প্রতিদিনের ভিজিটর হিসাব (তারিখ অনুযায়ী)")}
                      </h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {t("Unique visitors and total section views recorded per calendar day", "প্রতিদিন কতজন মানুষ ওয়েবসাইটে প্রবেশ করেছেন তার তালিকা")}
                      </p>
                    </div>

                    {dailyAnalyticsTotals.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400 italic">
                        {t("No daily visitor logs yet (0).", "এখনো কোনো দৈনিক ভিজিটর রেকর্ড হয়নি (০)।")}
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                              <th className="p-2.5">{t("Date", "তারিখ")}</th>
                              <th className="p-2.5 text-right">{t("Visitors", "ভিজিটর")}</th>
                              <th className="p-2.5 text-right">{t("Sessions", "সেশন")}</th>
                              <th className="p-2.5 text-right">{t("Views", "ভিউ")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 tabular-nums">
                            {[...dailyAnalyticsTotals].reverse().slice(0, 14).map((day) => (
                              <tr key={day.dateKey} className="hover:bg-slate-50/70">
                                <td className="p-2.5 font-mono font-bold text-slate-800">{day.dateKey}</td>
                                <td className="p-2.5 text-right font-mono font-bold text-[#006A4E]">{day.activeUsers}</td>
                                <td className="p-2.5 text-right font-mono text-slate-600">{day.totalSessions}</td>
                                <td className="p-2.5 text-right font-mono text-slate-600">{day.sectionViews}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 4B: AUTO AI GROWTH & SYSTEM UPGRADE ADVISOR */}
            {activeSubTab === "AI Growth Advisor" && (
              <div className="space-y-6 text-left">
                <div className="bg-[#006A4E] text-white rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        <span>{t("Super Admin Auto AI Strategist", "সুপার এডমিন অটো এআই পরামর্শদাতা")}</span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold">
                        {t(
                          "AI-Driven Future Feature & Upgrade Roadmap",
                          "ভিজিটর ও সেকশন ডেটা বিশ্লেষণ করে ভবিষ্যতে যা যা যোগ করবেন (Auto AI)"
                        )}
                      </h2>
                      <p className="text-xs text-emerald-100 max-w-2xl">
                        {t(
                          "Analyzes your real daily visitor count, section traffic, and mobile adoption to recommend high-value upgrades for Smart Nagorik.",
                          "আপনার আজকের ভিজিটর সংখ্যা, কোন সেকশন মানুষ বেশি ব্যবহার করছে এবং মোবাইল ব্যবহারকারীর হার দেখে এআই স্বয়ংক্রিয়ভাবে পরবর্তী আপগ্রেড সাজেস্ট করে।"
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleFetchAiSuggestions()}
                      disabled={aiAdvisorLoading}
                      className="px-4 py-2.5 bg-white text-[#006A4E] hover:bg-emerald-50 font-bold rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${aiAdvisorLoading ? "animate-spin" : ""}`} />
                      <span>{aiAdvisorLoading ? t("Analyzing Data...", "বিশ্লেষণ চলছে...") : t("Refresh AI Suggestions", "নতুন AI পরামর্শ আনুন")}</span>
                    </button>
                  </div>

                  {/* Live Data Summary Sent to AI */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/15 text-xs">
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="text-emerald-200 block text-[10px]">{t("Today's Visitors", "আজকের ভিজিটর")}</span>
                      <span className="text-base font-bold font-mono tabular-nums">{todayVisitorsCount}</span>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="text-emerald-200 block text-[10px]">{t("Total Sessions", "মোট সেশন")}</span>
                      <span className="text-base font-bold font-mono tabular-nums">{totalTrackedSessions}</span>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="text-emerald-200 block text-[10px]">{t("Mobile Share", "মোবাইল ইউজার")}</span>
                      <span className="text-base font-bold font-mono tabular-nums">{mobilePct}%</span>
                    </div>
                    <div className="bg-white/10 rounded-xl p-3">
                      <span className="text-emerald-200 block text-[10px]">{t("Top Section", "শীর্ষ সেকশন")}</span>
                      <span className="text-xs font-bold truncate block mt-0.5">
                        {topPopularSection && topPopularSection.visits > 0 ? topPopularSection.label : t("Early Launch", "নতুন লঞ্চ")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Focus & Custom Question Bar */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: "balanced", label: t("All-Around Growth", "সামগ্রিক উন্নয়ন") },
                      { id: "growth", label: t("More Daily Visitors", "দৈনিক ভিজিটর বৃদ্ধি") },
                      { id: "civic_depth", label: t("Land, Law & Tax Depth", "জমি, আইন ও ট্যাক্স আপগ্রেড") },
                      { id: "sme_business", label: t("Business & Revenue Tools", "ব্যবসা ও আয় বৃদ্ধির ফিচার") },
                      { id: "mobile_ux", label: t("Mobile & Rural Accessibility", "মোবাইল ও গ্রামীণ সহজলভ্যতা") }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setAiAdvisorFocus(f.id);
                          handleFetchAiSuggestions(f.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          aiAdvisorFocus === f.id
                            ? "bg-[#006A4E] text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={aiAdvisorPrompt}
                      onChange={(e) => setAiAdvisorPrompt(e.target.value)}
                      placeholder={t(
                        "Ask AI a specific roadmap question (e.g., What new tool should we build for district users?)",
                        "এআই-কে নির্দিষ্ট প্রশ্ন করুন (যেমন: জেলা শহরের মানুষদের জন্য নতুন কী ফিচার যোগ করা যায়?)"
                      )}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#006A4E]"
                    />
                    <button
                      type="button"
                      onClick={() => handleFetchAiSuggestions()}
                      disabled={aiAdvisorLoading}
                      className="px-4 py-2.5 bg-[#006A4E] hover:bg-[#00523C] text-white font-bold rounded-xl text-xs cursor-pointer whitespace-nowrap"
                    >
                      {t("Ask AI Strategist", "পরামর্শ নিন")}
                    </button>
                  </div>
                </div>

                {aiAdvisorError && (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-800">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{aiAdvisorError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleFetchAiSuggestions()}
                      className="px-3 py-1.5 bg-white border border-rose-200 rounded-lg font-bold hover:bg-rose-100 cursor-pointer shrink-0"
                    >
                      {t("Retry", "আবার চেষ্টা")}
                    </button>
                  </div>
                )}

                {aiAdvisorLoading && !aiSuggestion && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-xs text-slate-500 space-y-2">
                    <RefreshCw className="w-6 h-6 text-[#006A4E] animate-spin mx-auto" />
                    <p className="font-bold">{t("Analyzing live visitor & section telemetry with AI...", "ভিজিটর ও সেকশন ডেটা বিশ্লেষণ করে এআই পরামর্শ তৈরি করছে...")}</p>
                  </div>
                )}

                {aiSuggestion && (
                  <div className="space-y-6">
                    {/* Executive Summary */}
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-1.5">
                      <p className="text-xs font-bold text-[#006A4E]">{t("AI Data Interpretation", "এআই ডেটা বিশ্লেষণ সারাংশ")}</p>
                      <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{aiSuggestion.executiveSummary}</p>
                    </div>

                    {/* Top Recommended New Features */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        {t("Recommended Features & Upgrades to Add Next", "ভবিষ্যতে যুক্ত করার জন্য সেরা নতুন ফিচারসমূহ")}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {aiSuggestion.topRecommendations.map((rec, i) => {
                          const isSaved = savedRoadmap.some((r) => r.title === rec.title);
                          return (
                            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                                  <span className="text-[#006A4E]">{rec.category} · {rec.priority}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleBookmarkRoadmapItem(rec)}
                                    disabled={isSaved}
                                    className={`inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer ${
                                      isSaved ? "text-emerald-700" : "text-slate-500 hover:text-[#006A4E]"
                                    }`}
                                  >
                                    <Bookmark className="w-3.5 h-3.5" />
                                    <span>{isSaved ? t("Saved", "সেভ করা হয়েছে") : t("Save to Roadmap", "রোডম্যাপে রাখুন")}</span>
                                  </button>
                                </div>
                                <h4 className="text-sm font-bold text-slate-950">{rec.title}</h4>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  <span className="font-semibold text-slate-800">{t("Why now:", "কেন এখন দরকার:")}</span> {rec.whyBasedOnData}
                                </p>
                                <p className="text-xs text-slate-700 leading-relaxed">
                                  <span className="font-semibold text-slate-900">{t("What to build:", "কীভাবে তৈরি করবেন:")}</span> {rec.whatToBuild}
                                </p>
                              </div>
                              <div className="pt-2 border-t border-slate-100 text-[11px] font-semibold text-[#006A4E] flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>{rec.expectedImpact}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Section Optimizations + Next 7 Days */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                          {t("Existing Section Optimizations", "বর্তমান সেকশনগুলোর উন্নয়ন পরামর্শ")}
                        </h3>
                        <div className="space-y-3">
                          {aiSuggestion.sectionOptimizations.map((opt, idx) => (
                            <div key={idx} className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1 text-xs">
                              <p className="font-bold text-slate-900">{opt.sectionName}</p>
                              <p className="text-slate-600">{opt.observation}</p>
                              <p className="text-[#006A4E] font-semibold">{opt.improvementIdea}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                          {t("7-Day Super Admin Action Plan", "আগামী ৭ দিনের করণীয় তালিকা")}
                        </h3>
                        <ul className="space-y-2.5 text-xs text-slate-700">
                          {aiSuggestion.nextWeekActions.map((act, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
                              <span className="font-mono font-bold text-[#006A4E]">0{idx + 1}.</span>
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>

                        {savedRoadmap.length > 0 && (
                          <div className="pt-3 border-t border-slate-100 space-y-2">
                            <h4 className="text-xs font-bold text-slate-900">{t("Saved Super Admin Roadmap", "আপনার সেভকৃত আপগ্রেড তালিকা")}</h4>
                            <div className="space-y-1.5">
                              {savedRoadmap.map((rm) => (
                                <div key={rm.id} className="flex items-center justify-between gap-2 text-xs bg-emerald-50/50 border border-emerald-200 rounded-lg px-3 py-2">
                                  <span className="font-semibold text-slate-800 truncate">{rm.title}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveRoadmapItem(rm.id)}
                                    className="text-rose-600 hover:text-rose-800 text-[11px] font-bold cursor-pointer shrink-0"
                                  >
                                    {t("Remove", "মুছুন")}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* SUBVIEW 5: ADVERTISEMENT & BANNER CAMPAIGN MANAGER */}
            {activeSubTab === "Ad Campaigns" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-[#006A4E]" />
                    {t("Create New Ad / Banner Campaign", "নতুন এডভার্টাইজমেন্ট / ব্যানার তৈরি করুন")}
                  </h3>

                  <form onSubmit={handleSaveAdCampaign} className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">{t("Ad Title", "বিজ্ঞাপনের শিরোনাম")}</label>
                      <input
                        type="text"
                        required
                        value={adTitle}
                        onChange={(e) => setAdTitle(e.target.value)}
                        placeholder={t("e.g., Digital Citizen Portal Announcement", "যেমন: ই-পর্চা নামজারি ও জমির রেকর্ড ফি পরিশোধ")}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">{t("Subtitle / Description", "সাবটাইটেল বা বিবরণ")}</label>
                      <textarea
                        rows={2}
                        value={adSubtitle}
                        onChange={(e) => setAdSubtitle(e.target.value)}
                        placeholder={t("Short description for the banner...", "সংক্ষিপ্ত বিবরণ লিখুন...")}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] text-slate-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">{t("Target Portal URL", "টার্গেট পোর্টাল ইউআরএল")}</label>
                      <input
                        type="url"
                        required
                        value={adTargetUrl}
                        onChange={(e) => setAdTargetUrl(e.target.value)}
                        placeholder="https://eporchia.gov.bd"
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono text-slate-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase block">{t("Sponsor Badge", "স্পন্সর ব্যাজ")}</label>
                      <input
                        type="text"
                        value={adSponsorBadge}
                        onChange={(e) => setAdSponsorBadge(e.target.value)}
                        placeholder={t("Official Notice", "সরকারী গণবিজ্ঞপ্তি")}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold text-slate-800"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      {adSuccess && <p className="text-[10px] text-[#006A4E] font-bold">{t("✓ Campaign published!", "✓ ব্যানার প্রকাশিত হয়েছে!")}</p>}
                      <button
                        type="submit"
                        disabled={adSaving}
                        className="bg-[#006A4E] text-white hover:bg-emerald-700 font-extrabold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                      >
                        {adSaving ? t("Publishing...", "পাবলিশ হচ্ছে...") : t("Publish Banner", "পাবলিশ করুন")}
                      </button>
                    </div>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2">
                    {t(`Published Ad Banners (${adCampaignsList.length})`, `প্রকাশিত অ্যাড ব্যানার তালিকা (${adCampaignsList.length} টি)`)}
                  </h3>

                  {adCampaignsList.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      {t("No active ad banners published yet (0 campaigns).", "এখনো কোনো অ্যাড ব্যানার প্রকাশ করা হয়নি (০ টি)।")}
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[460px] overflow-y-auto">
                      {adCampaignsList.map((ad) => (
                        <div key={ad.id} className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[9px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md">
                                  {ad.sponsorBadge || t("Ad", "বিজ্ঞাপন")}
                                </span>
                                <span
                                  className={`text-[9px] font-black px-2 py-0.5 rounded-md ${
                                    ad.active ? "bg-emerald-100 text-[#006A4E]" : "bg-slate-200 text-slate-600"
                                  }`}
                                >
                                  {ad.active ? t("Active", "সক্রিয়") : t("Paused", "নিষ্ক্রিয়")}
                                </span>
                              </div>
                              <h4 className="text-xs font-black text-slate-950 leading-snug">{ad.title}</h4>
                              <p className="text-[11px] text-slate-600 font-medium line-clamp-1">{ad.subtitle}</p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleToggleAdActive(ad)}
                                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                                  ad.active ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-[#006A4E]"
                                }`}
                              >
                                {ad.active ? t("Pause", "পজ করুন") : t("Resume", "অন করুন")}
                              </button>
                              <button
                                onClick={() => handleDeleteAd(ad.id, ad.title)}
                                className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] font-mono font-bold text-slate-500">
                            <span>{t("Impressions:", "ইম্প্রেশন:")} {ad.impressions || 0}</span>
                            <span>{t("Clicks:", "ক্লিকস:")} {ad.clicks || 0}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBVIEW 6: BRANDING CMS */}
            {activeSubTab === "Branding CMS" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-6 shadow-3xs">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/80 pb-2 flex items-center gap-2">
                    <SettingsIcon className="w-4 h-4 text-[#006A4E]" />
                    {t("Platform Metadata & Live Branding CMS", "প্ল্যাটফর্ম মেটাডাটা ও ব্র্যান্ডিং কাস্টমাইজেশন")}
                  </h3>

                  <form onSubmit={handleSaveBranding} className="space-y-4 text-xs">
                    <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                      <label className="text-[10px] font-black text-[#006A4E] uppercase tracking-wider flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        {t("1. Official Logo Photo Upload (SUPER ADMIN)", "১. অফিশিয়াল লোগো ছবি আপলোড (সুপার এডমিন)")}
                      </label>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-xs shrink-0 p-0.5">
                          <AppLogo
                            iconName={logoIcon}
                            logoUrl={logoUrl}
                            usePermanent={logoSource !== "custom"}
                            className="w-full h-full rounded-xl"
                          />
                        </div>

                        <div className="space-y-2 flex-1 w-full">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="bg-[#006A4E] hover:bg-emerald-700 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs cursor-pointer transition-all shadow-xs flex items-center gap-1.5 active:scale-95">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{t("Upload Custom Logo Override", "কাস্টম লোগো আপলোড করুন")}</span>
                              <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
                            </label>

                            {logoSource === "custom" && (
                              <button
                                type="button"
                                onClick={handleClearLogo}
                                className="bg-emerald-50 hover:bg-emerald-100 text-[#006A4E] border border-emerald-200 font-extrabold px-3 py-2 rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t("Restore Permanent Official Logo", "স্থায়ী অফিশিয়াল লোগো ফিরিয়ে আনুন")}</span>
                              </button>
                            )}
                          </div>

                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                            {t(
                              "Default uses the permanent Smart Nagorik Bangladesh emblem. Upload a PNG/JPG (Max 3MB) only if you want a custom override.",
                              "ডিফল্ট হিসেবে স্মার্ট নাগরিক বাংলাদেশের স্থায়ী অফিশিয়াল লোগো চালু রয়েছে। পরিবর্তন করতে চাইলে PNG/JPG (সর্বোচ্চ ৩MB) আপলোড করুন।"
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Or Enter External Logo Image URL", "অথবা এক্সটার্নাল লোগো ফটো লিংক (Logo URL)")}
                        </label>
                        <input
                          type="text"
                          value={logoUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLogoUrl(val);
                            setLogoSource(val.trim() ? "custom" : "permanent");
                          }}
                          className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono text-slate-800 text-xs"
                          placeholder={t("https://example.com/logo.png (Optional)", "যেমন: https://server.com/logo.png (ঐচ্ছিক)")}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("2. Website App Name (Bangla)", "২. সাইটের নাম (বাংলা)")}
                        </label>
                        <input
                          type="text"
                          required
                          value={appName}
                          onChange={(e) => setAppName(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-black text-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("3. App Subtitle (English)", "৩. সাবটাইটেল (ইংরেজি)")}
                        </label>
                        <input
                          type="text"
                          required
                          value={appSubtitle}
                          onChange={(e) => setAppSubtitle(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold text-slate-800 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        {t("4. Primary Theme Color (Hex)", "৪. প্রাথমিক কালার থিম (Hex)")}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-12 h-10 bg-transparent border border-slate-200 cursor-pointer rounded-xl shrink-0 p-0.5"
                        />
                        <input
                          type="text"
                          required
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold font-mono text-center text-slate-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        {t("5. Default Logo Icon (Fallback)", "৫. ডিফল্ট লোগো আইকন")}
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {[
                          { id: "Building2", label: t("Govt", "সরকারি") },
                          { id: "Scale", label: t("Law", "আইন") },
                          { id: "Briefcase", label: t("Business", "বাণিজ্য") },
                          { id: "Landmark", label: t("Parliament", "সংসদ") },
                          { id: "ShieldCheck", label: t("Security", "নিরাপত্তা") },
                          { id: "Heart", label: t("Health", "স্বাস্থ্য") }
                        ].map((ic) => (
                          <button
                            key={ic.id}
                            type="button"
                            onClick={() => setLogoIcon(ic.id)}
                            className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              logoIcon === ic.id ? "bg-[#006A4E]/10 border-[#006A4E] text-[#006A4E]" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                            }`}
                          >
                            <div className={logoIcon === ic.id ? "text-[#006A4E]" : "text-slate-400"}>
                              <AppLogo iconName={ic.id} className="w-4 h-4" />
                            </div>
                            <span className="text-[8px] font-bold leading-none">{ic.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        {t("6. Website Hero Welcome Text", "৬. ওয়েবসাইট মেইন হিরো বার্তা")}
                      </label>
                      <input
                        type="text"
                        required
                        value={websiteHeroTitle}
                        onChange={(e) => setWebsiteHeroTitle(e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-black text-slate-950"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        {t("7. Header Scrolling Announcement", "৭. হেডার নোটিশ স্ক্রোল বার লেখা")}
                      </label>
                      <input
                        type="text"
                        required
                        value={appNoticeBar}
                        onChange={(e) => setAppNoticeBar(e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] text-slate-800 font-medium"
                      />
                    </div>

                    <div className="pt-3.5 flex items-center justify-between gap-3 border-t border-slate-200/60">
                      <div>
                        {brandingSuccess && (
                          <p className="text-[10px] text-[#006A4E] font-bold animate-bounce">
                            {t("✓ Metadata & Branding updated successfully!", "✓ মেটাডাটা ও ব্র্যান্ডিং আপডেট সেভ হয়েছে!")}
                          </p>
                        )}
                      </div>
                      <button
                        type="submit"
                        disabled={brandingSaving}
                        className="bg-[#006A4E] text-white hover:bg-[#00523C] font-extrabold px-5 py-2.5 rounded-xl hover:shadow-md transition-all text-xs flex items-center gap-1.5 shrink-0 active:scale-95 whitespace-nowrap cursor-pointer"
                      >
                        {brandingSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        {brandingSaving ? t("Saving...", "আপডেট হচ্ছে...") : t("Save Branding Metadata", "ব্র্যান্ডিং মেটাডাটা আপডেট করুন")}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Live Preview Card (100% localized) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/80 pb-2">
                      {t("Live Metadata Preview", "লাইভ মেটাডাটা প্রিভিউ")}
                    </h3>
                    <p className="text-[9px] text-slate-500 leading-normal">
                      {t("How your theme and logo appear instantly across the platform.", "সম্পূর্ণ নাগরিক উইন্ডোতে থিমটি যেমন তাৎক্ষণিকভাবে দেখাবে।")}
                    </p>

                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400">{t("1. Main Header Mockup:", "১. মেইন হেডার বার মকআপ:")}</span>
                      <div
                        style={{ backgroundColor: primaryColor }}
                        className="h-12 text-white flex items-center justify-between px-3 rounded-xl shadow-xs overflow-hidden transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7.5 h-7.5 bg-white rounded-full flex items-center justify-center shadow-xs shrink-0">
                            {logoUrl ? (
                              <img src={logoUrl} alt="Logo" className="w-5.5 h-5.5 rounded-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div style={{ color: primaryColor }}>
                                <AppLogo iconName={logoIcon} className="w-4.5 h-4.5" />
                              </div>
                            )}
                          </div>
                          <div className="text-left leading-none">
                            <h4 className="text-[10px] font-bold line-clamp-1 text-white">{appName}</h4>
                            <p className="text-[7px] text-white/80 font-mono mt-0.5 line-clamp-1">{appSubtitle}</p>
                          </div>
                        </div>
                        <div className="w-8 h-4 bg-white/20 rounded" />
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] font-bold text-slate-400">{t("2. Scrolling Notice Headline:", "২. চলমান নোটিশ হেডলাইন:")}</span>
                      <div className="bg-amber-400 text-slate-950 px-3 py-1.5 rounded-lg text-[9px] font-extrabold flex items-center gap-1.5 animate-pulse">
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{appNoticeBar}</span>
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] font-bold text-slate-400">{t("3. Website Welcome Hero Banner:", "৩. ওয়েবসাইট স্বাগত হিরো ব্যানার:")}</span>
                      <div className="bg-white border border-slate-200/60 rounded-xl p-4 text-center space-y-1.5 relative overflow-hidden shadow-2xs">
                        <h4 className="text-xs font-black text-slate-900 leading-normal">{websiteHeroTitle}</h4>
                        <p className="text-[9px] text-slate-500">
                          {t("Access online citizen & business services seamlessly", "সহজেই অনলাইন সেবা গ্রহণ করুন ঘরে বসেই")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 7: USER AUDIT LOGS */}
            {activeSubTab === "User Audit" && (
              <div className="space-y-6 text-left">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-2xl shadow-3xs">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={t("Search by email, name, device, or location...", "ইমেল, নাম, ডিভাইস বা জেলা দিয়ে খুঁজুন...")}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-200 pl-9 pr-4 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] text-xs font-semibold text-slate-800 placeholder-slate-400 shadow-2xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={fetchUserLogs}
                      className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-950 px-3 py-2 rounded-xl bg-white border border-slate-200 font-extrabold active:scale-95 transition-all shadow-2xs cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {t("Reload Audit", "অডিট রিলোড")}
                    </button>

                    <button
                      onClick={handleExportCSV}
                      className="flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/85 border border-emerald-200 font-extrabold active:scale-95 transition-all shadow-2xs cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-700" />
                      {t("Export CSV", "CSV এক্সপোর্ট করুন")}
                    </button>

                    <span className="text-[10px] text-slate-500 font-mono font-bold whitespace-nowrap">
                      {t("Total Records:", "মোট অডিটেড রেকর্ডস:")} {filteredLogs.length}
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-3xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100/60 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200/60">
                          <th className="p-4">{t("Citizen Name & Email", "নাগরিক নাম ও ইমেইল")}</th>
                          <th className="p-4">{t("Device / Browser", "ডিভাইস / ব্রাউজার")}</th>
                          <th className="p-4">{t("OS", "ওএস (OS)")}</th>
                          <th className="p-4">{t("IP Address", "আইপি এড্রেস")}</th>
                          <th className="p-4">{t("Estimated Location", "অবস্থান")}</th>
                          <th className="p-4 text-center">{t("Total Logins", "মোট সেশন")}</th>
                          <th className="p-4">{t("Last Login", "সর্বশেষ লগইন সময়")}</th>
                          <th className="p-4 text-center">{t("Actions", "অ্যাকশন")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {loadingLogs ? (
                          <tr>
                            <td colSpan={8} className="p-12 text-center text-slate-500 font-bold italic">
                              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#006A4E]" />
                              {t("Loading audit logs...", "অডিট লগ লোড হচ্ছে...")}
                            </td>
                          </tr>
                        ) : filteredLogs.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="p-12 text-center text-slate-400 font-bold italic">
                              {t("No audit records found (0 records).", "কোনো অডিট রেকর্ড পাওয়া যায়নি (০ টি)।")}
                            </td>
                          </tr>
                        ) : (
                          filteredLogs.map((log) => {
                            const isBlocked = log.status === "blocked";
                            return (
                              <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="p-4">
                                  <div className="flex flex-col text-left">
                                    <span className="font-bold text-slate-900 text-xs">{log.userName}</span>
                                    <span className="text-[10px] text-slate-400 font-mono leading-none mt-0.5">{log.userEmail}</span>
                                  </div>
                                </td>
                                <td className="p-4 text-slate-700 font-medium">{log.deviceModel}</td>
                                <td className="p-4">
                                  <span className="font-mono text-[9px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-600">{log.os}</span>
                                </td>
                                <td className="p-4">
                                  <span className="font-mono text-xs text-blue-700 font-bold">
                                    {isSuperAdmin ? log.ipAddress : "***.***.***.***"}
                                  </span>
                                </td>
                                <td className="p-4 text-slate-800 font-bold">{log.location}</td>
                                <td className="p-4 font-mono font-bold text-slate-600 text-center">{log.loginsCount || 1}</td>
                                <td className="p-4 text-slate-500 text-[11px]">{log.lastLogin}</td>
                                <td className="p-4">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => handleToggleBlockUser(log)}
                                      disabled={!isSuperAdmin}
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                        isBlocked
                                          ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                                          : "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                                      } ${!isSuperAdmin && "opacity-40 cursor-not-allowed"}`}
                                    >
                                      {isBlocked ? <ShieldX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                                      {isBlocked ? t("Blocked", "ব্লকড") : t("Active", "সক্রিয়")}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteLog(log.id, log.userEmail)}
                                      disabled={!isSuperAdmin}
                                      className={`p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-slate-100 transition-all cursor-pointer ${
                                        !isSuperAdmin && "opacity-30 cursor-not-allowed"
                                      }`}
                                      title={t("Delete Record", "রেকর্ড মুছুন")}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 8: RBAC CONTROLS */}
            {activeSubTab === "RBAC Controls" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 md:p-6 space-y-5 shadow-3xs">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/80 pb-2 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-[#006A4E]" />
                    {t("Create Admin Account & Assign Role (RBAC)", "নতুন প্রশাসনিক একাউন্ট ও রোল এসাইনার (RBAC)")}
                  </h3>

                  {!isSuperAdmin ? (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center space-y-2">
                      <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
                      <h4 className="text-xs font-bold text-rose-800">{t("Access Denied", "এক্সেস অস্বীকৃত")}</h4>
                      <p className="text-[10px] text-slate-500 leading-normal">
                        {t(
                          "Only Super Admin accounts are permitted to create or modify sub-admin roles.",
                          "শুধুমাত্র সুপার এডমিনই সাব-এডমিন তৈরি বা পরিবর্তন করতে পারবেন।"
                        )}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleCreateSubAdmin} className="space-y-4 text-xs">
                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Officer Full Name", "প্রশাসনিক কর্মকর্তার পুরো নাম")}
                        </label>
                        <input
                          type="text"
                          required
                          value={subAdminName}
                          onChange={(e) => setSubAdminName(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] text-slate-900 font-bold"
                          placeholder={t("e.g., Ahsan Habib (Sector Admin)", "যেমন: আহসান হাবীব (সেক্টর এডমিন)")}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Official Email Address", "অফিসিয়াল ইমেইল এড্রেস")}
                        </label>
                        <input
                          type="email"
                          required
                          value={subAdminEmail}
                          onChange={(e) => setSubAdminEmail(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono text-slate-800"
                          placeholder="officer@smartnagorik.gov"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Account Password (Min 6 chars)", "লগইন পাসওয়ার্ড সেট করুন")}
                        </label>
                        <input
                          type="password"
                          required
                          value={subAdminPassword}
                          onChange={(e) => setSubAdminPassword(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono text-slate-800"
                          placeholder={t("At least 6 characters", "কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড")}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Assigned Role", "প্রশাসনিক রোল বরাদ্দ")}
                        </label>
                        <select
                          value={subAdminRole}
                          onChange={(e) => setSubAdminRole(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-[#006A4E] font-bold text-slate-800"
                        >
                          <option value="Super Admin">{t("Super Admin - All Access", "সুপার এডমিন (পূর্ণ অনুমতি)")}</option>
                          <option value="Admin">{t("Admin - Directory & User Controls", "এডমিন (ডিরেক্টরি ও ইউজার)")}</option>
                          <option value="Manager">{t("Manager - Sector Management", "ম্যানেজার (সেক্টর ম্যানেজমেন্ট)")}</option>
                          <option value="Moderator">{t("Moderator - Audit & Support", "মডারেটর (অডিট ও সাপোর্ট)")}</option>
                        </select>
                      </div>

                      <div className="space-y-2 pt-1 border-t border-slate-200/60">
                        <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">
                          {t("Sector Permissions Mapping", "সেক্টর ভিত্তিক অনুমতি বরাদ্দ")}
                        </label>
                        <div className="grid grid-cols-1 gap-2.5 bg-slate-50 border border-slate-200/60 p-3 rounded-2xl">
                          <label className="flex items-center justify-between cursor-pointer select-none">
                            <span className="flex items-center gap-2">
                              <Scale className="w-3.5 h-3.5 text-slate-500" />
                              <span className="font-bold text-slate-700">{t("Legal & e-GD Directory Editor", "আইন ও সাধারণ ডায়েরি ডিরেক্টরি এডিটর")}</span>
                            </span>
                            <input type="checkbox" checked={permLegal} onChange={(e) => setPermLegal(e.target.checked)} className="w-4 h-4 accent-[#006A4E]" />
                          </label>

                          <label className="flex items-center justify-between cursor-pointer select-none">
                            <span className="flex items-center gap-2">
                              <Heart className="w-3.5 h-3.5 text-slate-500" />
                              <span className="font-bold text-slate-700">{t("Health & SOS Directory Editor", "স্বাস্থ্য ও SOS ডিরেক্টরি এডিটর")}</span>
                            </span>
                            <input type="checkbox" checked={permHealth} onChange={(e) => setPermHealth(e.target.checked)} className="w-4 h-4 accent-[#006A4E]" />
                          </label>

                          <label className="flex items-center justify-between cursor-pointer select-none">
                            <span className="flex items-center gap-2">
                              <Sprout className="w-3.5 h-3.5 text-slate-500" />
                              <span className="font-bold text-slate-700">{t("Agri & SME Advisory Editor", "কৃষি ও ক্ষুদ্র ব্যবসা এডভাইস এডিটর")}</span>
                            </span>
                            <input type="checkbox" checked={permAgri} onChange={(e) => setPermAgri(e.target.checked)} className="w-4 h-4 accent-[#006A4E]" />
                          </label>
                        </div>
                      </div>

                      {subAdminError && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2 text-left">
                          <div className="flex items-start gap-2 text-amber-900">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                            <p className="text-[11px] font-semibold leading-relaxed">{subAdminError}</p>
                          </div>
                          {subAdminExistingEmail && (
                            <button
                              type="button"
                              onClick={handleAssignExistingSubAdminRole}
                              disabled={subAdminSaving}
                              className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] transition-colors cursor-pointer"
                            >
                              {subAdminSaving
                                ? t("Assigning role...", "রোল সংরক্ষণ হচ্ছে...")
                                : t(`Assign "${subAdminRole}" Role to Existing Account`, `বিদ্যমান একাউন্টে "${subAdminRole}" রোল দিন`)}
                            </button>
                          )}
                        </div>
                      )}

                      <div className="pt-2 flex items-center justify-between gap-2">
                        <div>
                          {subAdminSuccess && (
                            <p className="text-[10px] text-[#006A4E] font-bold">
                              {t("✓ Admin role saved in database!", "✓ এডমিন রোল ডাটাবেসে সংরক্ষিত হয়েছে!")}
                            </p>
                          )}
                        </div>
                        <button
                          type="submit"
                          disabled={subAdminSaving}
                          className="bg-[#006A4E] text-white hover:bg-[#00523C] font-extrabold px-5 py-2.5 rounded-xl shadow-xs transition-all text-xs cursor-pointer active:scale-95 whitespace-nowrap"
                        >
                          {subAdminSaving ? t("Please wait...", "অপেক্ষা করুন...") : t("Save Admin Account", "এডমিন একাউন্ট সেভ করুন")}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/50 pb-2">
                    {t(`Registered Admin Officers (${subAdminsList.length})`, `নিবন্ধিত প্রশাসনিক কর্মকর্তা তালিকা (${subAdminsList.length} জন)`)}
                  </h3>

                  <div className="space-y-3 max-h-[390px] overflow-y-auto pr-1">
                    {subAdminsList.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl text-center text-xs text-slate-400 italic">
                        {t("No sub-admin accounts found in Firestore (0 records).", "কোনো নিবন্ধিত সাব-এডমিন অ্যাকাউন্ট পাওয়া যায়নি (০ টি)।")}
                      </div>
                    ) : (
                      subAdminsList.map((admin) => (
                        <div key={admin.id} className="bg-white border border-slate-200/60 p-3.5 rounded-xl space-y-2 hover:border-slate-300 transition-colors">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{admin.displayName || t("Sector Admin", "সেক্টর এডমিন")}</h4>
                              <p className="text-[10px] text-slate-400 font-mono leading-none mt-0.5">{admin.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-200/60 px-2 py-0.5 rounded-full font-mono font-bold">
                                {t("Role:", "রোল:")} {admin.role || "Admin"}
                              </span>

                              {admin.role === "Super Admin" ? (
                                <span className="p-1 text-slate-400" title={t("Super Admin Protected", "সুপার এডমিন সংরক্ষিত")}>
                                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                                </span>
                              ) : (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => {
                                      setEditingUserRoleDocId(editingUserRoleDocId === admin.id ? null : admin.id);
                                      setNewRoleValue(admin.role || "Manager");
                                    }}
                                    className="p-1 text-[#006A4E] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                    title={t("Change Role", "রোল পরিবর্তন করুন")}
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSubAdmin(admin.id, admin.email, admin.role)}
                                    className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title={t("Delete Officer", "কর্মকর্তা ডিলিট করুন")}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {editingUserRoleDocId === admin.id && (
                            <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-xs">
                              <p className="text-[9px] font-black uppercase text-[#006A4E]">{t("Assign New Role:", "নতুন রোল বরাদ্দ করুন:")}</p>
                              <div className="flex gap-2">
                                <select
                                  value={newRoleValue}
                                  onChange={(e) => setNewRoleValue(e.target.value)}
                                  className="flex-1 bg-white border border-slate-300 px-2 py-1 rounded-lg text-xs font-bold text-slate-900"
                                >
                                  <option value="Super Admin">Super Admin</option>
                                  <option value="Admin">Admin</option>
                                  <option value="Manager">Manager</option>
                                  <option value="Moderator">Moderator</option>
                                  <option value="Registered Citizen">Registered Citizen</option>
                                </select>
                                <button
                                  onClick={() => handleUpdateUserRole(admin.id, admin.email)}
                                  disabled={roleUpdating}
                                  className="px-3 py-1 bg-[#006A4E] text-white rounded-lg text-xs font-black hover:bg-emerald-800 cursor-pointer"
                                >
                                  {roleUpdating ? "..." : t("Save", "সেভ")}
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-slate-100">
                            {admin.permissions?.legal && (
                              <span className="text-[8px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded">
                                {t("Legal & e-GD", "আইন ও জিডি")}
                              </span>
                            )}
                            {admin.permissions?.health && (
                              <span className="text-[8px] font-black bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                                {t("Health & SOS", "স্বাস্থ্য ও SOS")}
                              </span>
                            )}
                            {admin.permissions?.agri && (
                              <span className="text-[8px] font-black bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                                {t("Agri & SME", "কৃষি ও এসএমই")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW 9: DIRECTORY DATABASE */}
            {activeSubTab === "Directory Database" && (
              <div className="space-y-6 text-left">
                <div className="grid grid-cols-1 sm:grid-cols-4 bg-slate-100/70 border border-slate-200 p-1 rounded-2xl gap-1 shrink-0">
                  {[
                    { id: "hospitals", label: t("Hospitals & SOS Directory", "হাসপাতাল ও জরুরি SOS ডিরেক্টরি") },
                    { id: "services", label: t("Legal & e-GD Services", "আইনি ও জিডি নাগরিক সেবা") },
                    { id: "agri_tips", label: t("Agri & SME Advisory", "কৃষি ও ক্ষুদ্র বিজনেস এডভাইস") },
                    { id: "fees", label: t("Govt Fees & Charges", "সরকারি ফি ও চার্জ নির্দেশিকা") }
                  ].map((dbTab) => (
                    <button
                      key={dbTab.id}
                      onClick={() => {
                        setSelectedDirectory(dbTab.id);
                        setEditingHospId(null);
                      }}
                      className={`py-2 text-[11px] font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                        selectedDirectory === dbTab.id ? "bg-white text-[#006A4E] border-slate-200 shadow-3xs" : "bg-transparent text-slate-500 hover:text-slate-900 border-transparent"
                      }`}
                    >
                      {dbTab.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        {t(`Directory Records (${hospitals.length})`, `বিদ্যমান ডিরেক্টরি তালিকা (${hospitals.length} টি)`)}
                      </h3>
                      <button onClick={fetchDirectoryData} className="text-[10px] text-slate-500 hover:text-slate-900 font-mono flex items-center gap-1 cursor-pointer">
                        <RefreshCw className={`w-3 h-3 ${loadingDir ? "animate-spin" : ""}`} />
                        {t("Refresh", "রিফ্রেশ")}
                      </button>
                    </div>

                    {loadingDir ? (
                      <div className="p-12 text-center text-slate-400 italic">{t("Loading directory records...", "লোডিং ডিরেক্টরি ডাটা...")}</div>
                    ) : selectedDirectory !== "hospitals" ? (
                      <div className="p-10 text-center text-slate-400 italic">
                        {t("This module directory is managed via live Firestore rules.", "এই মডিউলটির ডিরেক্টরি ফায়ারস্টোর থেকে পরিচালিত হয়।")}
                      </div>
                    ) : hospitals.length === 0 ? (
                      <div className="p-10 text-center text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        {t("No hospital records published yet (0 records).", "এখনো কোনো হাসপাতাল রেকর্ড যুক্ত করা হয়নি (০ টি)।")}
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                        {hospitals.map((h) => (
                          <div key={h.id} className="bg-white border border-slate-200/60 p-3 rounded-xl flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors shadow-2xs">
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-slate-900">{isEn ? h.nameEnglish || h.nameBangla : h.nameBangla}</h4>
                              <p className="text-[10px] text-slate-400 font-mono">{h.nameEnglish}</p>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] text-slate-500 font-semibold">
                                <span>{h.location}</span>
                                <span>•</span>
                                <span>{t("Ticket:", "টিকিট ফি:")} {h.ticketFee}</span>
                                <span>•</span>
                                <span>{t("Help:", "হেল্প:")} {h.helpline}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button onClick={() => handleStartEditHosp(h)} className="p-1.5 bg-white border border-slate-200 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer" title={t("Edit", "এডিট করুন")}>
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleDeleteHospital(h.id, h.nameBangla)} className="p-1.5 bg-white border border-slate-200 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer" title={t("Delete", "মুছে ফেলুন")}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-3xs">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/50 pb-2">
                      {editingHospId ? t("Edit Directory Record", "ডিরেক্টরি রেকর্ড সংশোধন") : t("Add New Record", "নতুন রেকর্ড সংযুক্তকরণ")}
                    </h3>

                    {selectedDirectory === "hospitals" ? (
                      <form onSubmit={handleSaveHospital} className="space-y-3 text-xs">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Hospital Name (Bangla)", "হাসপাতালের নাম (বাংলায়)")}</label>
                          <input
                            type="text"
                            required
                            value={hospNameBn}
                            onChange={(e) => setHospNameBn(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E]"
                            placeholder={t("e.g., Dhaka Medical College Hospital", "যেমন: ঢাকা মেডিকেল কলেজ হাসপাতাল")}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Hospital Name (English)", "হাসপাতালের নাম (English Name)")}</label>
                          <input
                            type="text"
                            required
                            value={hospNameEn}
                            onChange={(e) => setHospNameEn(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono text-slate-800"
                            placeholder="Dhaka Medical College Hospital"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Location", "অবস্থান")}</label>
                          <input
                            type="text"
                            required
                            value={hospLoc}
                            onChange={(e) => setHospLoc(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E]"
                            placeholder={t("e.g., Dhaka, Bangladesh", "যেমন: ঢাকা, বাংলাদেশ")}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Ticket Fee (BDT)", "টিকেটের ফি")}</label>
                            <input
                              type="text"
                              value={hospFee}
                              onChange={(e) => setHospFee(e.target.value)}
                              className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E]"
                              placeholder="10 BDT"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Helpline", "হেল্পলাইন নম্বর")}</label>
                            <input
                              type="text"
                              value={hospHelp}
                              onChange={(e) => setHospHelp(e.target.value)}
                              className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E] font-mono"
                              placeholder="16263"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">{t("Hospital Category", "হাসপাতালের ধরণ")}</label>
                          <input
                            type="text"
                            value={hospType}
                            onChange={(e) => setHospType(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:border-[#006A4E]"
                            placeholder={t("Government Medical College Hospital", "সরকারি মেডিকেল কলেজ হাসপাতাল")}
                          />
                        </div>

                        <div className="pt-2 flex items-center justify-between gap-2">
                          {editingHospId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingHospId(null);
                                setHospNameBn("");
                                setHospNameEn("");
                                setHospLoc("");
                                setHospType("");
                                setHospFee("");
                                setHospHelp("");
                              }}
                              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                            >
                              {t("Cancel", "বাতিল করুন")}
                            </button>
                          )}
                          <button type="submit" className="w-full bg-[#006A4E] text-white font-extrabold py-2.5 rounded-xl hover:shadow-md transition-all cursor-pointer text-xs">
                            {editingHospId ? t("Save Updated Record", "সংশোধিত রেকর্ড সেভ করুন") : t("Submit Directory Record", "ডিরেক্টরি রেকর্ড সাবমিট করুন")}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="p-8 text-center text-slate-400 italic">
                        {t("Select Hospitals Directory to add or edit records.", "রেকর্ড যুক্ত বা সম্পাদনা করতে হাসপাতাল ডিরেক্টরি নির্বাচন করুন।")}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUBVIEW: DESH 64 DISTRICTS CMS */}
            {activeSubTab === "Desh CMS" && (
              <DeshAdminManager lang={lang} isSuperAdmin={isSuperAdmin} onLogAdminAction={logAdminAction} />
            )}

            {/* SUBVIEW 10: SECURITY ACTION LOGS */}
            {activeSubTab === "System Health" && <SystemHealthPanel lang={lang} />}
            {activeSubTab === "SEO Audit" && <SeoAuditPanel lang={lang} />}

            {activeSubTab === "Security Action Logs" && (
              <div className="space-y-6 text-left">
                <div className="bg-white border border-slate-200 p-4 flex items-center justify-between shadow-3xs rounded-2xl">
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4.5 h-4.5 text-[#006A4E]" />
                    {t("Administrative Security & Audit Action History", "এডমিন কার্যকলাপে নিরাপত্তা ও অডিট লগ হিস্ট্রি")}
                  </h3>
                  <button
                    onClick={fetchActionLogs}
                    className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 px-3 py-2 rounded-xl bg-white border border-slate-200 font-extrabold active:scale-95 transition-all shadow-2xs cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t("Refresh Logs", "লগ রিফ্রেশ")}
                  </button>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs max-h-[460px] overflow-y-auto space-y-3">
                  {loadingActions ? (
                    <div className="p-12 text-center text-slate-400 italic">{t("Loading security logs...", "লোডিং নিরাপত্তা লগ...")}</div>
                  ) : actionLogs.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 italic">
                      {t("No admin security actions recorded yet (0 records).", "এখনো কোনো নিরাপত্তা রেকর্ড পাওয়া যায়নি (০ টি)।")}
                    </div>
                  ) : (
                    actionLogs.map((act) => (
                      <div key={act.id} className="bg-white border border-slate-200/60 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-[#006A4E] uppercase tracking-wider bg-[#006A4E]/10 border border-[#006A4E]/20 px-2 py-0.5 rounded">
                              {act.actionType}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">{act.timestamp}</span>
                          </div>
                          <p className="text-xs text-slate-800 font-semibold">{act.details}</p>
                        </div>
                        <div className="flex flex-col text-left sm:text-right shrink-0">
                          <span className="text-[9px] text-slate-400 font-mono">{t("Operator Email:", "অপারেটর ইমেইল:")}</span>
                          <span className="text-xs font-bold text-blue-700 font-mono leading-tight">{act.operatorEmail}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <footer className="border-t border-slate-200/50 pt-4 text-center sm:text-right text-[9px] text-slate-400 font-mono tracking-widest uppercase shrink-0">
            {t("Smart Nagorik & Business Assistant © 2026 Audit Trail Secured", "স্মার্ট নাগরিক ও বিজনেস সহায়ক © ২০২৬ অডিট লগ ট্রেইল সিকিউরড")}
          </footer>
        </main>
      </div>
    </div>
  );
}
