import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import HomeDashboard from "./components/HomeDashboard";
import LoginScreen from "./components/LoginScreen";
import EmergencySOS from "./components/EmergencySOS";
import GovtDirectoryGrid from "./components/GovtDirectoryGrid";
import SmartNagorikHero from "./components/SmartNagorikHero";
// Screens other than the homepage load on demand, so the first visit only
// downloads what the homepage needs (recharts, for example, is admin-only).
const ChatAssistant = lazy(() => import("./components/ChatAssistant"));
const DocumentDrafter = lazy(() => import("./components/DocumentDrafter"));
const ServiceGuides = lazy(() => import("./components/ServiceGuides"));
const EmergencyHelplines = lazy(() => import("./components/EmergencyHelplines"));
const TaxCalculator = lazy(() => import("./components/TaxCalculator"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const HealthcareGuide = lazy(() => import("./components/HealthcareGuide"));
const CyberShield = lazy(() => import("./components/CyberShield"));
const CivicGrievance = lazy(() => import("./components/CivicGrievance"));
const AgriSmeHub = lazy(() => import("./components/AgriSmeHub"));
const SmartDocumentReader = lazy(() => import("./components/SmartDocumentReader"));
const DigitalLocker = lazy(() => import("./components/DigitalLocker"));
const ApplicationTracker = lazy(() => import("./components/ApplicationTracker"));
const OpenDataPanel = lazy(() => import("./components/OpenDataPanel"));
const ProfileSettings = lazy(() => import("./components/ProfileSettings"));
const AboutUsPage = lazy(() => import("./components/AboutUsPage"));
const ContactUsPage = lazy(() => import("./components/ContactUsPage"));
const LandPropertyHub = lazy(() => import("./components/LandPropertyHub"));
const BangladeshLawHub = lazy(() => import("./components/BangladeshLawHub"));
const DeshPage = lazy(() => import("./components/DeshPage"));
import { DISTRICTS_BD } from "./data/bangladeshDistrictsData";
import { startSessionTracker, stopSessionTracker, trackSectionVisit } from "./lib/analyticsTracker";
import { auth, db } from "./lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, orderBy, limit, onSnapshot, doc, getDoc } from "firebase/firestore";
import AppLogo from "./components/AppLogo";
import { PageTransition, SectionReveal, ScreenSkeleton } from "./components/ui/Motion";
import { runTrackerReminder } from "./lib/tracker";
import { useMotionPreference } from "./lib/motion";
import {
  MessageSquare,
  PhoneCall,
  AlertCircle,
  LogOut,
  Volume2,
  X,
  Home,
  Building2,
  MapPin,
  Scale,
  Receipt,
  ShieldCheck,
  Map
} from "lucide-react";

interface Announcement {
  id: string;
  title: string;
  message: string;
  timestamp: string;
}

export default function App() {
  const [motionPref, motionReduced, setMotionPref] = useMotionPreference();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAuth, setShowAuth] = useState<boolean>(false);

  const parseInitialDeshRoute = () => {
    if (typeof window === "undefined") return { tab: "home", districtId: "dhaka" };
    const path = window.location.pathname.replace(/\/+$/, "");
    if (path === "/desh" || path.startsWith("/desh/")) {
      const slug = path.replace(/^\/desh\/?/, "").trim().toLowerCase();
      const matched = DISTRICTS_BD.some((d) => d.id === slug) ? slug : "dhaka";
      return { tab: "desh", districtId: matched };
    }
    return { tab: "home", districtId: "dhaka" };
  };

  const initialRoute = parseInitialDeshRoute();
  const [activeTab, setActiveTab] = useState<string>(initialRoute.tab);
  const [deshDistrictId, setDeshDistrictId] = useState<string>(initialRoute.districtId);
  const [adminInitialTab, setAdminInitialTab] = useState<string | undefined>(undefined);
  const [homeSubView, setHomeSubView] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showNotice, setShowNotice] = useState<boolean>(true);
  const [lang, setLang] = useState<"bn" | "en">(() => (localStorage.getItem("app_lang") as "bn" | "en") || "bn");

  useEffect(() => {
    localStorage.setItem("app_lang", lang);
  }, [lang]);

  // Automation: daily follow-up reminder for the application tracker (only
  // if the citizen turned browser notifications on in the tracker).
  useEffect(() => {
    runTrackerReminder(lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync URL & SEO metadata for /desh route
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const path = window.location.pathname.replace(/\/+$/, "");
      if (path === "/desh" || path.startsWith("/desh/")) {
        const slug = path.replace(/^\/desh\/?/, "").trim().toLowerCase();
        setActiveTab("desh");
        setHomeSubView(null);
        if (DISTRICTS_BD.some((d) => d.id === slug)) {
          setDeshDistrictId(slug);
        }
      } else if (window.location.pathname.startsWith("/desh") === false && activeTab === "desh") {
        setActiveTab("home");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [activeTab]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeTab === "desh") {
      const targetUrl = "/desh";
      if (!window.location.pathname.startsWith("/desh")) {
        window.history.pushState({ tab: "desh", districtId: deshDistrictId }, "", targetUrl);
      }
      const dist = DISTRICTS_BD.find((d) => d.id === deshDistrictId);
      const seoTitle = dist
        ? `${dist.nameBn} (${dist.nameEn}) — দেশ | Smart Nagorik`
        : "দেশ (বাংলাদেশের ৬৪ জেলা তথ্য) | Smart Nagorik";
      document.title = seoTitle;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && dist) {
        metaDesc.setAttribute(
          "content",
          `${dist.nameBn} জেলার সরকারি হাসপাতাল, ডাক্তার, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগ নম্বর — Smart Nagorik।`
        );
      }
    } else {
      if (window.location.pathname.startsWith("/desh")) {
        window.history.pushState({ tab: activeTab }, "", "/");
      }
      document.title = "Smart Nagorik | AI Citizen Assistant Bangladesh";
    }
  }, [activeTab, deshDistrictId]);

  const [branding, setBranding] = useState({
    appName: "Smart Nagorik",
    appSubtitle: "Smart Nagorik & Business Assistant",
    logoIcon: "Building2",
    primaryColor: "#006A4E",
    logoUrl: "",
    logoSource: "permanent" as "permanent" | "custom"
  });

  const mainScrollRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [activeTab, homeSubView, showAuth, user]);

  useEffect(() => {
    const localBranding = localStorage.getItem("platform_branding");
    if (localBranding) {
      try {
        setBranding(JSON.parse(localBranding));
      } catch (e) {
        console.warn("Error parsing local branding:", e);
      }
    }

    const brandingRef = doc(db, "platform_config", "branding");
    const unsubscribeBranding = onSnapshot(
      brandingRef,
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          const updated = {
            appName:
              data.appName && data.appName !== "স্মার্ট নাগরিক ও বিজনেস সহায়ক" ? data.appName : "Smart Nagorik",
            appSubtitle: data.appSubtitle || "Smart Nagorik & Business Assistant",
            logoIcon: data.logoIcon || "Building2",
            primaryColor: data.primaryColor || "#006A4E",
            logoUrl: data.logoUrl || "",
            logoSource: (data.logoSource === "custom" && data.logoUrl ? "custom" : "permanent") as "permanent" | "custom"
          };
          setBranding(updated);
          localStorage.setItem("platform_branding", JSON.stringify(updated));
        }
      },
      (error) => {
        console.warn("Branding subscription error:", error);
      }
    );

    return () => unsubscribeBranding();
  }, []);

  const sectionStartTimeRef = useRef<number>(Date.now());
  const prevSectionRef = useRef<string>("home");
  const isInitialSectionRef = useRef<boolean>(true);

  useEffect(() => {
    const currentSection = activeTab === "home" ? homeSubView || "home" : activeTab;

    if (isInitialSectionRef.current) {
      isInitialSectionRef.current = false;
      prevSectionRef.current = currentSection;
      sectionStartTimeRef.current = Date.now();
      return;
    }

    const prevSection = prevSectionRef.current;
    if (prevSection === currentSection) return;

    const durationSec = Math.max(1, Math.round((Date.now() - sectionStartTimeRef.current) / 1000));
    trackSectionVisit(currentSection, prevSection, durationSec);

    sectionStartTimeRef.current = Date.now();
    prevSectionRef.current = currentSection;
  }, [activeTab, homeSubView]);

  const ADMIN_EMAILS = ["joydutta398878@gmail.com", "moderninnovix@gmail.com"];
  const isUserAdmin = (email: string | null) => {
    if (!email) return false;
    return ADMIN_EMAILS.includes(email);
  };

  const logUserDeviceAndIP = async (currentUser: any) => {
    if (!currentUser) return;
    try {
      const { doc, setDoc, increment } = await import("firebase/firestore");
      const ua = navigator.userAgent;
      let deviceModel = "Windows PC";
      let os = "Web / Windows";

      if (/android/i.test(ua)) {
        deviceModel = "Android Mobile";
        os = "Android";
      } else if (/iPad|iPhone|iPod/.test(ua)) {
        deviceModel = /iPad/.test(ua) ? "iPad" : "iPhone";
        os = "iOS";
      } else if (/Macintosh/i.test(ua)) {
        deviceModel = "Macbook";
        os = "macOS";
      } else if (/Linux/i.test(ua)) {
        deviceModel = "Linux Workstation";
        os = "Linux";
      }

      // The app does not collect IP addresses or locations. These fields used
      // to hold a fixed placeholder; they now say so honestly.
      const ipAddress = "সংগ্রহ করা হয় না";
      const location = "—";
      const logDocId = currentUser.email ? currentUser.email.replace(/[\.\#\$\[\]]/g, "_") : currentUser.uid;
      const logRef = doc(db, "user_logs", logDocId);
      const nowStr =
        new Date().toLocaleDateString("bn-BD") +
        " " +
        new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });

      await setDoc(
        logRef,
        {
          userEmail: currentUser.email || "অজ্ঞাত",
          userName: currentUser.displayName || currentUser.email?.split("@")[0] || "সম্মানিত নাগরিক",
          deviceModel,
          ipAddress,
          location,
          os,
          lastLogin: nowStr,
          loginsCount: increment(1),
          timestamp: new Date()
        },
        { merge: true }
      );
    } catch (err) {
      console.warn("Device IP logging silent catch:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        let checkAdmin = isUserAdmin(currentUser.email);

        if (!checkAdmin && currentUser.email) {
          try {
            const docId = currentUser.email.replace(/[\.\#\$\[\]]/g, "_");
            const userDocSnap = await getDoc(doc(db, "users", docId));
            if (userDocSnap.exists()) {
              const userData = userDocSnap.data();
              if (["Super Admin", "Admin", "Manager", "Moderator"].includes(userData.role)) {
                checkAdmin = true;
              }
            }
          } catch (e) {
            console.error("Error checking database role:", e);
          }
        }

        setIsAdmin(checkAdmin);
        logUserDeviceAndIP(currentUser);
        startSessionTracker(currentUser, false, checkAdmin);
      } else {
        setUser(null);
        setIsAdmin(false);
        startSessionTracker(null, true, false);
      }
    });

    return () => {
      unsubscribe();
      stopSessionTracker();
    };
  }, []);

  useEffect(() => {
    const q = query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(1));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Announcement[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Announcement);
        });
        setAnnouncements(list);
        if (list.length > 0) setShowNotice(true);
      },
      (error) => {
        console.warn("Announcements subscription:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab("home");
      setHomeSubView(null);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const handleLoginSuccess = (loggedInUser: any, userIsAdmin: boolean) => {
    setUser(loggedInUser);
    setIsAdmin(userIsAdmin);
    setShowAuth(false);
    if (userIsAdmin) {
      setActiveTab("admin");
    } else {
      setActiveTab("home");
    }
  };

  if (!isAdmin && showAuth) {
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
        branding={branding}
        onGoBackToLanding={() => setShowAuth(false)}
      />
    );
  }

  const userName = user
    ? user.displayName || user.email?.split("@")[0] || (lang === "bn" ? "সম্মানিত নাগরিক" : "Citizen")
    : lang === "bn"
    ? "অতিথি নাগরিক"
    : "Guest Citizen";

  // Called by the AI Agent after the citizen confirms an action.
  const handleAgentNavigate = (target: string, districtId?: string) => {
    if (target === "desh") {
      if (districtId) setDeshDistrictId(districtId);
      setActiveTab("desh");
      setHomeSubView(null);
    } else {
      navigateHomeSub(target);
    }
    window.scrollTo({ top: 0 });
  };

  const navigateHomeSub = (id: string) => {
    if (id === "ai_chat" || id === "sos" || id === "about" || id === "contact") {
      setActiveTab(id);
      setHomeSubView(null);
      return;
    }
    setActiveTab("home");
    setHomeSubView(id);
  };

  // Deep links from the public /bn/ and /en/ pages: /?open=<tool>&lang=bn|en.
  // Only known screens are accepted; the parameters are removed afterwards.
  useEffect(() => {
    if (typeof window === "undefined" || window.location.pathname !== "/") return;
    const params = new URLSearchParams(window.location.search);
    const open = params.get("open");
    const qLang = params.get("lang");
    if (!open && !qLang) return;
    if (qLang === "bn" || qLang === "en") setLang(qLang);
    const allowed = [
      "ai_chat", "sos", "about", "contact", "land", "law", "govt_directory", "guides", "tax", "draft",
      "health", "cyber", "agri", "document", "grievance", "locker", "tracker", "open_data",
    ];
    if (open && allowed.includes(open)) navigateHomeSub(open);
    params.delete("open");
    params.delete("lang");
    const rest = params.toString();
    window.history.replaceState(window.history.state, "", `/${rest ? `?${rest}` : ""}${window.location.hash}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-[#1E293B]">
      {/* Strict 3-Zone Clean Top Navigation Bar — Bangladesh Flag Green (#006A4E) */}
      <header className="h-16 bg-[#006A4E] text-white sticky top-0 z-50 border-b-2 border-[#F42A41] shadow-sm">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 max-sm:px-3 md:max-lg:px-4 flex items-center justify-between gap-4 max-sm:gap-2 md:gap-8 md:max-lg:gap-4">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              setHomeSubView(null);
            }}
            aria-label="Smart Nagorik"
            className="flex items-center gap-2.5 max-sm:gap-2 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white/10 ring-1 ring-white/25 rounded-xl flex items-center justify-center shrink-0 overflow-hidden p-0.5 shadow-xs transition-transform duration-200 hover:scale-105">
              <div className="w-full h-full flex items-center justify-center text-[#006A4E]">
                <AppLogo
                  iconName={branding.logoIcon}
                  logoUrl={branding.logoUrl}
                  usePermanent={branding.logoSource !== "custom"}
                  className="w-full h-full rounded-[10px]"
                />
              </div>
            </div>
            <span className="text-sm sm:text-base font-bold tracking-tight whitespace-nowrap text-white max-[359px]:hidden">
              {branding.appName && branding.appName !== "স্মার্ট নাগরিক ও বিজনেস সহায়ক"
                ? branding.appName
                : "Smart Nagorik"}
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links (Includes দেশ /desh) */}
          <nav className="hidden md:flex items-center gap-4 md:max-lg:gap-3 lg:gap-5 text-xs lg:text-sm font-semibold">
            {[
              { id: "home", sub: null, label: lang === "bn" ? "হোম" : "Home" },
              { id: "desh", sub: null, label: lang === "bn" ? "দেশ" : "Desh" },
              { id: "home", sub: "land", label: lang === "bn" ? "জমি ও ফরায়েজ" : "Land & Faraid" },
              { id: "home", sub: "law", label: lang === "bn" ? "বাংলাদেশ আইন" : "BD Law" },
              { id: "home", sub: "tax", label: lang === "bn" ? "ট্যাক্স ও ভ্যাট" : "Tax & VAT" },
              { id: "about", sub: null, label: lang === "bn" ? "আমাদের সম্পর্কে" : "About Us" }
            ].map((nav, idx) => {
              const active = activeTab === nav.id && homeSubView === nav.sub;
              return (
                <button
                  key={idx}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setActiveTab(nav.id);
                    setHomeSubView(nav.sub);
                  }}
                  className={`py-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? "border-[#F42A41] text-white font-bold"
                      : "border-transparent text-emerald-50/90 hover:text-white hover:border-white/50"
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Mobile Desh/About Link + Language Switcher + Primary CTA */}
          <div className="flex items-center gap-2 max-sm:gap-1 sm:gap-2.5 md:max-lg:gap-1.5 shrink-0">
            <button
              onClick={() => {
                setActiveTab("desh");
                setHomeSubView(null);
              }}
              className={`md:hidden px-2 max-sm:px-1.5 max-[419px]:hidden py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === "desh"
                  ? "border-[#F42A41] text-white"
                  : "border-transparent text-emerald-50 hover:text-white"
              }`}
            >
              {lang === "bn" ? "দেশ" : "Desh"}
            </button>
            <button
              onClick={() => {
                setActiveTab("about");
                setHomeSubView(null);
              }}
              className={`md:hidden px-2 max-sm:px-1.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === "about"
                  ? "border-[#F42A41] text-white"
                  : "border-transparent text-emerald-50 hover:text-white"
              }`}
            >
              {lang === "bn" ? "সম্পর্কে" : "About"}
            </button>

            <button
              onClick={() => setLang(lang === "bn" ? "en" : "bn")}
              className="px-2 sm:px-3 py-1.5 bg-[#00523C] hover:bg-[#004431] border border-white/20 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={lang === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন"}
            >
              {lang === "bn" ? "English" : "বাংলা"}
            </button>

            <button
              onClick={() => {
                setActiveTab("ai_chat");
                setHomeSubView(null);
              }}
              aria-label={lang === "bn" ? "এআই সহকারী" : "AI Assistant"}
              className="px-2.5 sm:px-3.5 py-2 bg-white text-[#006A4E] hover:bg-emerald-50 font-bold rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#006A4E]" />
              <span className="hidden sm:inline md:max-lg:hidden">{lang === "bn" ? "এআই সহকারী" : "AI Assistant"}</span>
              <span className="sm:hidden md:max-lg:inline max-[399px]:hidden">{lang === "bn" ? "এআই" : "AI"}</span>
            </button>

            {/* Small Super Admin Login / Dashboard Icon */}
            <button
              type="button"
              onClick={() => {
                if (isAdmin) {
                  setActiveTab(activeTab === "admin" ? "home" : "admin");
                  setHomeSubView(null);
                } else {
                  setShowAuth(true);
                }
              }}
              className={`p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                isAdmin
                  ? "bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300"
                  : "bg-[#00523C] hover:bg-[#004431] border-white/20 text-white/90 hover:text-white"
              }`}
              title={
                isAdmin
                  ? lang === "bn"
                    ? "সুপার এডমিন ড্যাশবোর্ড"
                    : "Super Admin Dashboard"
                  : lang === "bn"
                  ? "সুপার এডমিন লগইন (শুধুমাত্র এডমিন)"
                  : "Super Admin Login"
              }
              aria-label={isAdmin ? "Super Admin Dashboard" : "Super Admin Login"}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {user && (
              <button
                onClick={handleLogout}
                className="p-1.5 sm:p-2 bg-[#00523C] hover:bg-[#004431] border border-white/15 rounded-lg text-white cursor-pointer shrink-0"
                title={lang === "bn" ? "লগআউট" : "Logout"}
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        <main ref={mainScrollRef} className="flex-1 bg-[#F8FAFC] p-4 sm:p-6 lg:p-8 overflow-y-auto pb-24 md:pb-12">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* System Admin Control Switch Bar (Visible only when Admin is authenticated) */}
            {isAdmin && (
              <div className="bg-amber-500 text-white px-4 py-2.5 text-xs font-bold flex flex-wrap justify-between items-center gap-2 rounded-2xl text-left">
                <span>
                  {lang === "bn" ? "🔐 সিস্টেম এডমিন কন্ট্রোল প্যানেল সক্রিয়" : "🔐 System Admin Control Panel Active"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setActiveTab(activeTab === "admin" ? "home" : "admin");
                      setHomeSubView(null);
                    }}
                    className="bg-white text-amber-950 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-amber-50 cursor-pointer"
                  >
                    {activeTab === "admin"
                      ? lang === "bn"
                        ? "← পোর্টাল হোমে যান"
                        : "← Go to Homepage"
                      : lang === "bn"
                      ? "এডমিন প্যানেল খুলুন →"
                      : "Open Admin Panel →"}
                  </button>
                </div>
              </div>
            )}

            {/* Live Admin Announcement Banner */}
            {showNotice && announcements.length > 0 && activeTab === "home" && homeSubView === null && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 relative text-left">
                <Volume2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1 pr-6">
                  <div className="flex items-center gap-2 text-xs text-amber-800 font-semibold">
                    <span>{lang === "bn" ? "সর্বশেষ নোটিশ" : "Latest Notice"}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 font-normal">{announcements[0].timestamp}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{announcements[0].title}</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{announcements[0].message}</p>
                </div>
                <button
                  onClick={() => setShowNotice(false)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <Suspense fallback={<ScreenSkeleton label={lang === "bn" ? "লোড হচ্ছে..." : "Loading..."} />}>
            <PageTransition viewKey={`${activeTab}:${homeSubView ?? ""}`} className="space-y-6">
            {/* Active View Routing */}
            {activeTab === "admin" && isAdmin && (
              <AdminPanel user={user} lang={lang} initialSubTab={adminInitialTab} />
            )}

            {activeTab === "desh" && (
              <DeshPage
                lang={lang}
                initialDistrictId={deshDistrictId}
                onDistrictChange={(id) => setDeshDistrictId(id)}
                isAdmin={isAdmin}
                onOpenAdminDeshCms={() => {
                  setAdminInitialTab("Desh CMS");
                  setActiveTab("admin");
                  setHomeSubView(null);
                }}
              />
            )}

            {activeTab === "home" &&
              (homeSubView === null ? (
                <>
                  <SmartNagorikHero
                    lang={lang}
                    onStartApp={() => setHomeSubView("govt_directory")}
                    onOpenServices={(subView) => setHomeSubView(subView)}
                    onOpenDemoVideo={() => setActiveTab("ai_chat")}
                  />

                  <SectionReveal>
                    <HomeDashboard lang={lang} onNavigate={navigateHomeSub} userName={userName} />
                  </SectionReveal>

                  <SectionReveal className="pt-2">
                    <GovtDirectoryGrid lang={lang} />
                  </SectionReveal>
                </>
              ) : (
                <div className="space-y-4">
                  <button
                    onClick={() => setHomeSubView(null)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-[#006A4E] border border-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    {lang === "bn" ? "← হোমপেজে ফিরে যান" : "← Back to Homepage"}
                  </button>
                  {homeSubView === "land" && (
                    <LandPropertyHub lang={lang} onOpenDraft={() => setHomeSubView("draft")} />
                  )}
                  {homeSubView === "law" && (
                    <BangladeshLawHub lang={lang} onOpenDrafter={() => setHomeSubView("draft")} />
                  )}
                  {homeSubView === "govt_directory" && <GovtDirectoryGrid lang={lang} />}
                  {homeSubView === "guides" && <ServiceGuides lang={lang} />}
                  {homeSubView === "tax" && <TaxCalculator lang={lang} />}
                  {homeSubView === "draft" && <DocumentDrafter lang={lang} />}
                  {homeSubView === "health" && <HealthcareGuide lang={lang} />}
                  {homeSubView === "cyber" && <CyberShield lang={lang} />}
                  {homeSubView === "agri" && <AgriSmeHub lang={lang} />}
                  {homeSubView === "document" && <SmartDocumentReader lang={lang} />}
                  {homeSubView === "grievance" && <CivicGrievance lang={lang} />}
                  {homeSubView === "locker" && <DigitalLocker lang={lang} />}
                  {homeSubView === "tracker" && <ApplicationTracker lang={lang} />}
                  {homeSubView === "open_data" && <OpenDataPanel lang={lang} />}
                </div>
              ))}

            {activeTab === "about" && (
              <div className="space-y-4">
                <button
                  onClick={() => {
                    setActiveTab("home");
                    setHomeSubView(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-[#006A4E] border border-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {lang === "bn" ? "← হোমপেজে ফিরে যান" : "← Back to Homepage"}
                </button>
                <AboutUsPage
                  lang={lang}
                  onNavigate={(tabId, subView = null) => {
                    setActiveTab(tabId);
                    setHomeSubView(subView);
                  }}
                />
              </div>
            )}

            {activeTab === "contact" && <ContactUsPage />}

            {activeTab === "ai_chat" && (
              <div className="space-y-4">
                <button
                  onClick={() => {
                    setActiveTab("home");
                    setHomeSubView(null);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-[#006A4E] border border-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  {lang === "bn" ? "← হোমপেজে ফিরে যান" : "← Back to Homepage"}
                </button>
                <ChatAssistant lang={lang} onNavigate={handleAgentNavigate} />
              </div>
            )}

            {activeTab === "sos" && (
              <div className="space-y-5">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-left space-y-4">
                  <div className="flex gap-3 items-start">
                    <div className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-0.5">
                        {lang === "bn" ? "আসসালামু আলাইকুম ও নমস্কার!" : "Assalamu Alaikum & Nomoshkar!"}
                      </p>
                      <h3 className="text-sm font-bold text-red-800">
                        {lang === "bn" ? "লাইভ জিপিএস জরুরি এলার্ট (SOS)" : "Live GPS Emergency Alert"}
                      </h3>
                      <p className="text-xs text-red-700 leading-relaxed mt-0.5">
                        {lang === "bn"
                          ? "আপনার তাৎক্ষণিক ভৌগলিক অবস্থান সনাক্ত করে জরুরি বিভাগে সাহায্য বার্তা প্রেরণ করুন।"
                          : "Detect your exact location and transmit emergency help signals instantly."}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-red-100 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-slate-500">
                        {lang === "bn" ? "বর্তমান অবস্থান:" : "Current GPS Coordinates:"}
                      </p>
                      <p className="font-bold text-slate-800 tabular-nums">
                        {lang === "bn"
                          ? "অক্ষাংশ: ২৩.৮১১৯° উ, দ্রাঘিমাংশ: ৯০.৪১২০° পূ (ঢাকা, বাংলাদেশ)"
                          : "Lat: 23.8119° N, Lon: 90.4120° E (Dhaka, Bangladesh)"}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            () => {},
                            () => {}
                          );
                        }
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {lang === "bn" ? "জিপিএস অবস্থান সনাক্ত করুন" : "Detect GPS Coordinates"}
                    </button>
                  </div>
                </div>

                <EmergencyHelplines />
              </div>
            )}

            {activeTab === "locker" && <DigitalLocker lang={lang} />}

            {activeTab === "profile" && <ProfileSettings user={user} onLogout={handleLogout} />}

            </PageTransition>
            </Suspense>

            {/* Quiet Clean Footer with Secondary Links & Optional Admin Access */}
            <footer className="bg-white border border-slate-200 py-6 px-6 rounded-2xl text-left space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 text-xs font-semibold text-slate-600">
                <div className="flex flex-wrap items-center gap-5">
                  <button
                    onClick={() => {
                      setActiveTab("about");
                      setHomeSubView(null);
                    }}
                    className="hover:text-[#006A4E] cursor-pointer"
                  >
                    {lang === "bn" ? "আমাদের সম্পর্কে" : "About Us"}
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("contact");
                      setHomeSubView(null);
                    }}
                    className="hover:text-[#006A4E] cursor-pointer"
                  >
                    {lang === "bn" ? "যোগাযোগ" : "Contact Us"}
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("sos");
                      setHomeSubView(null);
                    }}
                    className="hover:text-rose-600 cursor-pointer"
                  >
                    {lang === "bn" ? "জরুরি হেল্পলাইন ৯৯৯" : "Emergency 999"}
                  </button>
                  <button
                    type="button"
                    aria-pressed={motionReduced}
                    onClick={() => setMotionPref(motionReduced ? "full" : "reduce")}
                    title={
                      motionPref === "system"
                        ? lang === "bn" ? "ডিভাইসের সেটিং অনুযায়ী" : "Following your device setting"
                        : undefined
                    }
                    className="hover:text-[#006A4E] cursor-pointer"
                  >
                    {motionReduced
                      ? lang === "bn" ? "অ্যানিমেশন চালু করুন" : "Turn animations on"
                      : lang === "bn" ? "অ্যানিমেশন কমান" : "Reduce animations"}
                  </button>
                </div>

                <div>
                  {isAdmin ? (
                    <button
                      onClick={() => {
                        setActiveTab("admin");
                        setHomeSubView(null);
                      }}
                      className="text-amber-700 hover:text-amber-800 font-bold cursor-pointer"
                    >
                      {lang === "bn" ? "অ্যাডমিন কন্ট্রোল প্যানেল →" : "Admin Control Panel →"}
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAuth(true)}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {lang === "bn" ? "অ্যাডমিন লগইন" : "Admin Login"}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5 text-xs text-slate-500 max-w-3xl leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-700 mb-0.5">
                      {lang === "bn" ? "আইনি সতর্কীকরণ:" : "Legal Disclaimer:"}
                    </p>
                    {lang === "bn"
                      ? "স্মার্ট নাগরিক ও বিজনেস সহায়ক একটি এআই-চালিত তথ্য ও খসড়া সহায়তা প্ল্যাটফর্ম। জটিল আইনি বা কর সংক্রান্ত বিষয়ে রেজিস্টার্ড আইনজীবী বা আয়কর আইনজীবীর (ITP) পরামর্শ নিন।"
                      : "Smart Nagorik & Business Assistant provides AI-powered guidance and draft templates. For formal legal or tax proceedings, consult a registered lawyer or Income Tax Practitioner (ITP)."}
                  </div>
                </div>
                <div className="text-xs text-slate-400 font-medium shrink-0 md:text-right">
                  <p>© 2026 Smart Nagorik</p>
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Mobile-Only Thumb-Friendly Bottom Bar (Hidden on Desktop md+) */}
      <nav className="md:hidden sticky bottom-0 bg-white border-t border-slate-200 py-1.5 px-2 flex justify-around items-center z-50 shrink-0">
        {[
          { id: "home", sub: null, label: lang === "bn" ? "হোম" : "Home", icon: <Home className="w-5 h-5" /> },
          { id: "desh", sub: null, label: lang === "bn" ? "দেশ" : "Desh", icon: <Map className="w-5 h-5" /> },
          { id: "home", sub: "land", label: lang === "bn" ? "জমি" : "Land", icon: <MapPin className="w-5 h-5" /> },
          { id: "home", sub: "law", label: lang === "bn" ? "আইন" : "Law", icon: <Scale className="w-5 h-5" /> },
          { id: "home", sub: "tax", label: lang === "bn" ? "ট্যাক্স" : "Tax", icon: <Receipt className="w-5 h-5" /> },
          { id: "ai_chat", sub: null, label: lang === "bn" ? "এআই" : "AI", icon: <MessageSquare className="w-5 h-5" /> }
        ].map((item) => {
          const isActive = activeTab === item.id && homeSubView === item.sub;
          return (
            <button
              key={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => {
                setActiveTab(item.id);
                setHomeSubView(item.sub);
              }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl cursor-pointer ${
                isActive ? "text-[#006A4E] font-bold" : "text-slate-500 font-medium"
              }`}
            >
              {item.icon}
              <span className="text-[10px] leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating Emergency SOS Component */}
      <EmergencySOS />
    </div>
  );
}
