import React, { useState, useEffect } from "react";
import { useEscapeKey } from "./ui/Motion";
import {
  Target,
  Eye,
  CheckCircle2,
  ExternalLink,
  UserCheck,
  Building2,
  ShieldCheck,
  Globe,
  Maximize2,
  X,
  Monitor,
  Image as ImageIcon,
  Compass,
  Clock,
  GitBranch,
  Scale,
  MapPin,
  Receipt,
  FileEdit,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Layers,
  Award
} from "lucide-react";
import FAQSection from "./FAQSection";
import { db } from "../lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { AboutCmsData } from "../types";

interface AboutUsPageProps {
  lang?: "bn" | "en";
  onNavigate?: (tabId: string, subView?: string | null) => void;
}

interface MindMapNode {
  id: string;
  phaseBn: string;
  phaseEn: string;
  durationBn: string;
  durationEn: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
  positionClass: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
}

export default function AboutUsPage({ lang = "bn", onNavigate }: AboutUsPageProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  const FOUNDER_PORTRAIT_PATH = "/assets/aistudio/36A6FA46-AB89-44CC-B270-303B959779F3_01012ed6.PNG";
  const [founderImgFailed, setFounderImgFailed] = useState(false);

  const [cms, setCms] = useState<AboutCmsData>({
    heroTitleBn: "স্মার্ট নাগরিক ও বিজনেস সহায়ক — বাংলাদেশের জন্য নির্মিত আধুনিক ডিজিটাল ইকোসিস্টেম",
    heroTitleEn: "Smart Nagorik & Business Assistant — A Modern Digital Ecosystem Built for Bangladesh",
    heroSubtitleBn:
      "দেড় থেকে দুই বছরের নিরলস গবেষণা, বাংলাদেশের প্রচলিত আইন, জমি-ফরায়েজ, এনবিআর আয়কর ও সরকারি সেবার বাস্তব কাঠামো বিশ্লেষণ করে মডার্ন ইনোভিক্স (Modern Innovix)-এর প্রতিষ্ঠাতা জয় দত্ত তৈরি করেছেন সবার জন্য উন্মুক্ত এই নাগরিক প্ল্যাটফর্ম।",
    heroSubtitleEn:
      "Crafted over 1.5 to 2 years of deep research into Bangladesh law, land inheritance, NBR taxation, and public digital portals by Joy Dutta, Founder of Modern Innovix.",
    founderProfile: {
      name: "Joy Dutta",
      titleBn: "প্রতিষ্ঠাতা ও প্রধান নির্মাতা, মডার্ন ইনোভিক্স (Modern Innovix)",
      titleEn: "Founder & Lead Architect, Modern Innovix",
      bioBn:
        "জয় দত্ত বাংলাদেশের একজন প্রযুক্তিপ্রেমী উদ্যোক্তা ও সফটওয়্যার নির্মাতা। সাধারণ মানুষ যেন দালাল বা জটিল ইংরেজি পরিভাষার ভয়ে না থেকে নিজের মোবাইল থেকেই জমি, আইন, আয়কর রিটার্ন ও সরকারি সেবার নির্ভুল সমাধান পান—সেই লক্ষ্য থেকেই প্রায় ১.৫ থেকে ২ বছর পরিশ্রম করে তিনি Smart Nagorik সফটওয়্যারটি গড়ে তুলেছেন।",
      bioEn:
        "Joy Dutta is a Bangladeshi software architect and entrepreneur focused on practical civic technology. Driven by the goal of empowering everyday citizens and small businesses to solve land, legal, tax, and public-service tasks without broker dependency or complex jargon, he spent 1.5 to 2 years researching and engineering Smart Nagorik.",
      photoUrl: FOUNDER_PORTRAIT_PATH,
      companyName: "Modern Innovix",
      websiteUrl: "https://moderninnovix.com"
    },
    companyInfo: {
      nameBn: "মডার্ন ইনোভিক্স (Modern Innovix)",
      nameEn: "Modern Innovix",
      logoUrl: "",
      officePhotoUrl: "",
      descriptionBn:
        "Modern Innovix একটি বাংলাদেশভিত্তিক প্রযুক্তি ও সফটওয়্যার উদ্ভাবন প্রতিষ্ঠান। সহজ, দ্রুত, নিরাপদ ও জনবান্ধব ডিজিটাল প্ল্যাটফর্ম নির্মাণের মাধ্যমে নাগরিক সেবা এবং ক্ষুদ্র-মাঝারি ব্যবসার ডিজিটাল রূপান্তর ঘটানোই আমাদের মূল উদ্দেশ্য।",
      descriptionEn:
        "Modern Innovix is a Bangladesh-based technology and software innovation company committed to building accessible, reliable, and privacy-first digital platforms for citizens and growing enterprises.",
      websiteUrl: "https://moderninnovix.com"
    },
    screenshots: [],
    galleryItems: [],
    customSections: []
  });

  // Mind Map Interactive State
  const [mindMapMode, setMindMapMode] = useState<"journey" | "ecosystem">("journey");
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>("phase-1");
  const [selectedEcoId, setSelectedEcoId] = useState<string>("land");
  const [openAboutFaqIds, setOpenAboutFaqIds] = useState<string[]>(["af-1"]);

  // Lightbox Modal state
  const [activeLightboxImage, setActiveLightboxImage] = useState<{
    imageUrl: string;
    title: string;
    caption: string;
    altText?: string;
  } | null>(null);
  useEscapeKey(!!activeLightboxImage, () => setActiveLightboxImage(null));
  const [activeShotFilter, setActiveShotFilter] = useState<string>("all");

  useEffect(() => {
    const cached = localStorage.getItem("about_cms_data");
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as AboutCmsData;
        setCms((prev) => ({
          ...prev,
          ...parsed,
          founderProfile: {
            ...prev.founderProfile,
            ...(parsed.founderProfile || {}),
            photoUrl: parsed.founderProfile?.photoUrl || FOUNDER_PORTRAIT_PATH
          }
        }));
      } catch {
        // ignore cache error
      }
    }

    const cmsRef = doc(db, "platform_config", "about_cms");
    const unsubscribe = onSnapshot(
      cmsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as AboutCmsData;
          setCms((prev) => ({
            ...prev,
            ...data,
            founderProfile: {
              ...prev.founderProfile,
              ...(data.founderProfile || {}),
              photoUrl: data.founderProfile?.photoUrl || FOUNDER_PORTRAIT_PATH
            },
            screenshots: (data.screenshots || []).filter((s) => !s.imageUrl?.includes("images.unsplash.com")),
            galleryItems: (data.galleryItems || []).filter((g) => !g.imageUrl?.includes("images.unsplash.com"))
          }));
          localStorage.setItem("about_cms_data", JSON.stringify(data));
        }
      },
      (err) => {
        console.warn("Firestore about_cms live subscription warning:", err);
      }
    );

    return () => unsubscribe();
  }, []);

  const journeyNodes: MindMapNode[] = [
    {
      id: "phase-1",
      phaseBn: "ধাপ ০১",
      phaseEn: "Phase 01",
      durationBn: "মাস ১ – ৫ (মাঠপর্যায়ের গবেষণা)",
      durationEn: "Months 1–5 (Field Research)",
      titleBn: "নাগরিক ভোগান্তি ও বাস্তব সমস্যা চিহ্নিতকরণ",
      titleEn: "Citizen Pain-Point & Legal Complexity Mapping",
      summaryBn:
        "বাংলাদেশের সাধারণ মানুষ ও ক্ষুদ্র ব্যবসায়ীরা কোথায় সবচেয়ে বেশি ভোগান্তিতে পড়েন—জমির হিসাব, নামজারি, আয়কর রিটার্ন নাকি আইনি কাগজপত্রে—তা গভীরভাবে বিশ্লেষণ দিয়েই যাত্রা শুরু হয়।",
      summaryEn:
        "The first five months focused on mapping real citizen struggles across Bangladesh—land measurement confusion, broker dependency, tax anxiety, and scattered government websites.",
      highlightsBn: [
        "জেলা-উপজেলা পর্যায়ের ভূমি ও দলিল প্রক্রিয়ার জটিলতা নথিভুক্তকরণ",
        "সাধারণ মানুষ যেন সহজ বাংলায় সব বুঝতে পারেন তার ভাষা কাঠামো তৈরি",
        "পাসপোর্ট, এনআইডি, ই-পর্চা ও ই-জিডি সংক্রান্ত ভুয়া তথ্যের তালিকা ও যাচাই"
      ],
      highlightsEn: [
        "Documented district/upazila land mutation and deed bottlenecks",
        "Designed an ultra-simple Bengali information architecture free of legal jargon",
        "Audited verified .gov.bd URLs to eliminate fake portal risks"
      ],
      positionClass: "top-left",
      accentText: "text-[#006A4E]",
      accentBg: "bg-emerald-50",
      accentBorder: "border-emerald-200"
    },
    {
      id: "phase-2",
      phaseBn: "ধাপ ০২",
      phaseEn: "Phase 02",
      durationBn: "মাস ৬ – ১১ (কোর ইঞ্জিন কোডিং)",
      durationEn: "Months 6–11 (Core Rules Engineering)",
      titleBn: "জমি, মুসলিম ফরায়েজ, আইন ও এনবিআর ট্যাক্স ইঞ্জিন",
      titleEn: "Land, Faraid, BD Law & NBR Tax Calculation Engine",
      summaryBn:
        "হাতে-কলমে অসংখ্য গাণিতিক ও আইনি সূত্র যাচাই করে শতাংশ-কাঠা-বিঘা ক্যালকুলেটর, মুসলিম উত্তরাধিকার (ফরায়েজ) বণ্টন এবং বাংলাদেশের আয়কর স্ল্যাব ও ভ্যাট হিসাবের নির্ভুল লজিক তৈরি করা হয়।",
      summaryEn:
        "Engineered accurate mathematical engines for Katha/Shotangsho/Bigha conversions, Muslim Faraid inheritance rules, deed stamp costs, and NBR income tax & VAT slabs.",
      highlightsBn: [
        "সাফ-কবলা ও হেবা দলিলের রেজিস্ট্রেশন খরচ এবং স্ট্যাম্প শুল্ক ক্যালকুলেটর",
        "বাড়ি ভাড়া আইন ১৯৯১, ভোক্তা আইন ২০০৯ ও ভূমি অপরাধ আইন ২০২৩ ডেটাবেস",
        "জিরো-রিটার্ন ও বিনিয়োগ রেয়াত (Tax Rebate) সহ স্ল্যাবভিত্তিক কর নির্ণয়"
      ],
      highlightsEn: [
        "Built Saf Kobla vs Heba deed registration & stamp duty estimator",
        "Structured Bangladesh Acts (Land Crime 2023, Tenant 1991, Consumer 2009)",
        "Implemented NBR tax-free thresholds, investment rebates, and VAT modes"
      ],
      positionClass: "top-right",
      accentText: "text-teal-800",
      accentBg: "bg-teal-50",
      accentBorder: "border-teal-200"
    },
    {
      id: "phase-3",
      phaseBn: "ধাপ ০৩",
      phaseEn: "Phase 03",
      durationBn: "মাস ১২ – ১৭ (এআই ও নিরাপত্তা)",
      durationEn: "Months 12–17 (AI & Cyber Shield)",
      titleBn: "বাংলা এআই সহকারী, চুক্তি স্ক্যানার ও সাইবার শিল্ড",
      titleEn: "Bengali Civic AI, Risk Scanner & Anti-Scam Shield",
      summaryBn:
        "কৃত্রিম বুদ্ধিমত্তাকে বাংলাদেশের আইন-কানুন ও সহজ বাংলায় ধাপে ধাপে উত্তর দেওয়ার উপযোগী করে গড়ে তোলা এবং চুক্তিপত্রের ঝুঁকি স্ক্যান ও ফিশিং লিংক শনাক্তকরণ সিস্টেম যুক্ত করা হয়।",
      summaryEn:
        "Trained structured Bengali civic AI prompts, automated legal agreement & police GD drafters, phishing/scam checkers, and fallback resilience for uninterrupted reliability.",
      highlightsBn: [
        "ভাড়া চুক্তি বা চাকরির নিয়োগপত্রের লুকানো ক্ষতিকর শর্ত চিহ্নিতকারী স্ক্যানার",
        "বিকাশ/নগদ প্রতারণা, ভুয়া কল ও হ্যাকিং অভিযোগপত্রের অটোমেটেড ড্রাফটিং",
        "এআই মডেল ব্যস্ত থাকলেও অফলাইন/লোকাল নলেজ ইঞ্জিন থেকে তাৎক্ষণিক উত্তর"
      ],
      highlightsEn: [
        "Built Legal Agreement Risk Scanner to flag hidden penalty/deposit traps",
        "Automated CID/PCSW cyber complaint drafting & scam URL verification",
        "Engineered multi-tier retry & domain fallback so citizens never hit errors"
      ],
      positionClass: "bottom-left",
      accentText: "text-slate-900",
      accentBg: "bg-slate-100",
      accentBorder: "border-slate-300"
    },
    {
      id: "phase-4",
      phaseBn: "ধাপ ০৪",
      phaseEn: "Phase 04",
      durationBn: "মাস ১৮ – ২৪ (উন্মুক্ত লঞ্চ ও সিএমএস)",
      durationEn: "Months 18–24 (Open-Access Launch)",
      titleBn: "জিরো-লগইন অ্যাক্সেস, ব্রাউজার লকার ও সুপার এডমিন",
      titleEn: "Zero-Login Direct Access, Local Locker & Live CMS",
      summaryBn:
        "সাধারণ মানুষের ব্যবহারে যেন কোনো বাধা না থাকে সেজন্য লগইন বাধ্যবাধকতা তুলে দিয়ে সরাসরি ব্যবহারযোগ্য হোমপেজ, ব্রাউজার-ভিত্তিক ডকুমেন্ট লকার এবং পূর্ণাঙ্গ ইংরেজি-বাংলা সাপোর্ট যুক্ত করা হয়।",
      summaryEn:
        "Removed login barriers so any visitor can immediately use all civic tools, added privacy-first browser document storage, bilingual switching, and real-time Super Admin management.",
      highlightsBn: [
        "কোনো অ্যাকাউন্ট খোলা ছাড়াই ১২+ টুলস ও অটো-প্রশ্ন এক ক্লিকে ব্যবহার",
        "ইউজার নিজের ব্রাউজারেই দলিল ও ট্যাক্স কপি সংরক্ষণ করার নিরাপদ লকার",
        "Modern Innovix এর তত্ত্বাবধানে নিয়মিত আইন ও কর হালনাগাদ ব্যবস্থা"
      ],
      highlightsEn: [
        "Instant zero-login homepage access to 12+ interactive modules & auto-questions",
        "Browser-local Document Locker ensuring citizen file privacy",
        "Continuous legal & tax slab updates overseen by Modern Innovix"
      ],
      positionClass: "bottom-right",
      accentText: "text-amber-900",
      accentBg: "bg-amber-50",
      accentBorder: "border-amber-200"
    }
  ];

  const ecosystemNodes = [
    {
      id: "land",
      labelBn: "জমি ও ফরায়েজ",
      labelEn: "Land & Faraid",
      icon: MapPin,
      targetSub: "land",
      problemBn: "শতাংশ-কাঠা, নামজারি খরচ ও উত্তরাধিকার অংশ নিয়ে বিভ্রান্তি",
      problemEn: "Confusion over Katha/Decimal math, mutation fees & inheritance shares",
      solutionBn: "তাৎক্ষণিক পরিমাপ কনভার্টার, দলিল খরচ হিসাব, মুসলিম ফরায়েজ ক্যালকুলেটর ও নিরাপদ জমি ক্রয় চেকলিস্ট।",
      solutionEn: "Instant unit converter, deed cost estimator, Faraid inheritance divider & safe purchase checklist."
    },
    {
      id: "law",
      labelBn: "বাংলাদেশ আইন",
      labelEn: "Bangladesh Law",
      icon: Scale,
      targetSub: "law",
      problemBn: "জটিল আইনি ধারা ও অধিকার সম্পর্কে অজ্ঞতা",
      problemEn: "Complex legal acts and uncertainty about everyday citizen rights",
      solutionBn: "ভূমি অপরাধ আইন ২০২৩, বাড়ি ভাড়া আইন, ভোক্তা অধিকার (১৬১২১) ও শ্রম আইনের সহজ বাংলা ব্যাখ্যা ও এআই।",
      solutionEn: "Plain-language breakdown of Land Crime 2023, Tenant, Consumer (16121) & Labour laws with AI help."
    },
    {
      id: "tax",
      labelBn: "ট্যাক্স ও ভ্যাট",
      labelEn: "Tax & VAT",
      icon: Receipt,
      targetSub: "tax",
      problemBn: "ই-রিটার্ন, জিরো-রিটার্ন ও ভ্যাট হিসাব নিয়ে ভীতি",
      problemEn: "Anxiety around NBR e-Return filing, Zero Return & business VAT",
      solutionBn: "এনবিআর স্ল্যাব অনুযায়ী বাৎসরিক কর ও রেয়াত হিসাব, জিরো-রিটার্ন নির্দেশিকা ও ইনক্লুসিভ/এক্সক্লুসিভ ভ্যাট।",
      solutionEn: "NBR slab calculator, rebate computation, Zero-Return guide & instant business VAT breakdown."
    },
    {
      id: "draft",
      labelBn: "দলিল ও ডকুমেন্ট",
      labelEn: "Docs & Drafter",
      icon: FileEdit,
      targetSub: "draft",
      problemBn: "অ্যাগ্রিমেন্টের লুকানো ফাঁদ ও আবেদন লিখতে ভোগান্তি",
      problemEn: "Hidden contract traps and difficulty drafting formal deeds/applications",
      solutionBn: "বাসা ভাড়া/বায়না/পুলিশ জিডি অটো-ড্রাফটিং ও এআই চুক্তিপত্র ঝুঁকি স্ক্যানার।",
      solutionEn: "Automated rental, Baina, Warishan & GD drafter plus AI legal agreement risk scanner."
    },
    {
      id: "cyber",
      labelBn: "সাইবার ও ৯৯৯",
      labelEn: "Cyber & 999",
      icon: ShieldCheck,
      targetSub: "cyber",
      problemBn: "ভুয়া লিংক, ওটিপি প্রতারণা ও জরুরি বিপদে দ্রুত সহায়তার অভাব",
      problemEn: "Phishing SMS, mobile banking scams & delayed emergency access",
      solutionBn: "স্ক্যাম লিংক স্ক্যানার, CID/PCSW অভিযোগ ফরম্যাট এবং ৯৯৯, ১৬১২২ ও ১৬৪৩০ হেল্পলাইন।",
      solutionEn: "Scam link analyzer, cyber complaint generator & 1-click 999 / 16122 / 16430 emergency numbers."
    },
    {
      id: "govt",
      labelBn: "সরকারি পোর্টাল",
      labelEn: "Govt Directory",
      icon: Globe,
      targetSub: "govt_directory",
      problemBn: "নকল ওয়েবসাইটের ভিড়ে আসল সরকারি লিংক খুঁজে না পাওয়া",
      problemEn: "Hard to find authentic .gov.bd portals amidst misleading lookalike sites",
      solutionBn: "ই-পাসপোর্ট, এনআইডি, ই-পর্চা, ই-টিন ও বিআরটিএ-সহ সব যাচাইকৃত সরকারি পোর্টাল এক তালিকায়।",
      solutionEn: "Centralized directory of verified e-Passport, NID, e-Porchia, e-TIN & BRTA official links."
    }
  ];

  const activeJourney = journeyNodes.find((n) => n.id === selectedJourneyId) || journeyNodes[0];
  const activeEco = ecosystemNodes.find((e) => e.id === selectedEcoId) || ecosystemNodes[0];

  const whyUseItems = [
    {
      num: "01",
      titleBn: "কোনো লগইন বা অ্যাকাউন্টের ঝামেলা নেই",
      titleEn: "Zero-Login Instant Public Access",
      descBn:
        "সাইন-আপ, ইমেইল বা পাসওয়ার্ড ছাড়াই যেকোনো নাগরিক ওয়েবসাইটে ঢুকেই জমি পরিমাপ, ট্যাক্স হিসাব, আইন জানা এবং এআই প্রশ্ন সরাসরি করতে পারেন।",
      descEn:
        "No sign-up walls. Anyone can immediately calculate land shares, estimate NBR taxes, read laws, and consult the AI assistant."
    },
    {
      num: "02",
      titleBn: "দেড় থেকে দুই বছরের বাস্তবভিত্তিক গবেষণা",
      titleEn: "1.5–2 Years of Domain-Grounded Research",
      descBn:
        "কেবল সাধারণ কোনো চ্যাটবট নয়—বাংলাদেশের প্রচলিত আইন, জেলা রেজিস্ট্রি খরচ, ফরায়েজ ফর্মুলা ও এনবিআর নিয়ম অনুযায়ী প্রতিটি টুল যাচাই করে তৈরি।",
      descEn:
        "Not a generic wrapper—every calculator and guide reflects actual Bangladesh legal acts, Faraid fractions, and NBR tax thresholds."
    },
    {
      num: "03",
      titleBn: "দালাল-নির্ভরতা ও ভুল তথ্যের ঝুঁকি কমায়",
      titleEn: "Reduces Middleman & Fraud Dependency",
      descBn:
        "সরকারি ফি কত, কী কী কাগজ লাগবে এবং সঠিক .gov.bd লিংক কোনটি—তা আগেই জেনে নেওয়ায় প্রতারিত হওয়ার সুযোগ থাকে না।",
      descEn:
        "Know exact official government fees, required documents, and verified .gov.bd URLs beforehand to avoid misinformation."
    },
    {
      num: "04",
      titleBn: "অতি সহজ বাংলা ও ইংরেজি উভয় ভাষায়",
      titleEn: "Ultra-Simple Bengali & English Support",
      descBn:
        "কঠিন আইনি বা অফিসিয়াল পরিভাষার বদলে সাধারণ মানুষ যেভাবে কথা বলেন, ঠিক সেই সহজ বাংলায় প্রতিটি নির্দেশিকা ও অটো-প্রশ্ন সাজানো।",
      descEn:
        "Switch seamlessly between plain everyday Bengali and crisp English across dashboards, calculators, and AI responses."
    },
    {
      num: "05",
      titleBn: "নিরাপদ ও প্রাইভেসি-ফার্স্ট ডিজাইন",
      titleEn: "Privacy-First Local Document Locker",
      descBn:
        "আপনার ব্যক্তিগত দলিল বা নথি আমাদের সার্ভারে জমা না রেখেই সরাসরি আপনার নিজস্ব ব্রাউজারে গুছিয়ে রাখার নিরাপদ ব্যবস্থা রয়েছে।",
      descEn:
        "Organize drafts, deeds, and tax summaries locally inside your own browser without handing personal files to third-party servers."
    },
    {
      num: "06",
      titleBn: "সর্বক্ষণিক সচল সিস্টেম ও ব্যাকআপ সুরক্ষা",
      titleEn: "High-Reliability Fallback Architecture",
      descBn:
        "ইন্টারনেট বা এআই সার্ভারে অতিরিক্ত চাপ থাকলেও বিল্ট-ইন নাগরিক নলেজ ইঞ্জিন থেকে জরুরি সমাধান ও হিসাব সবসময় সচল থাকে।",
      descEn:
        "Even during peak AI demand spikes, built-in retry failover and offline civic guides keep answers responsive."
    }
  ];

  const aboutSpecificFaqs: Array<{
    id: string;
    qBn: string;
    qEn: string;
    aBn: string;
    aEn: string;
    pointsBn?: string[];
    pointsEn?: string[];
  }> = [
    {
      id: "af-1",
      qBn: "কেন সাধারণ মানুষ ও ব্যবসায়ীরা Smart Nagorik ওয়েবসাইটটি ব্যবহার করেন?",
      qEn: "Why do people in Bangladesh use the Smart Nagorik website?",
      aBn:
        "বাংলাদেশের মানুষ প্রতিদিন জমি পরিমাপ, ফরায়েজ, সরকারি কাগজপত্র, আয়কর রিটার্ন কিংবা আইনি জটিলতায় পড়ে দালাল বা অসম্পূর্ণ তথ্যের ওপর নির্ভর করতে বাধ্য হন। Smart Nagorik সেই জটিল কাজগুলোকে এক জায়গায় সহজ বাংলা ও ইংরেজিতে সাধারণ মানুষের হাতের নাগালে নিয়ে এসেছে—যাতে কারও সাহায্যের অপেক্ষা না করেই সঠিক হিসাব ও দিকনির্দেশনা পাওয়া যায়।",
      aEn:
        "Everyday citizens and small business owners in Bangladesh often struggle with scattered government websites, difficult legal English, land measurement confusion, and tax anxiety. Smart Nagorik brings these essential civic solutions together in plain Bengali and English so anyone can get accurate answers independently before spending time or money.",
      pointsBn: [
        "জমি ও উত্তরাধিকার সমাধান: শতাংশ-কাঠা-বিঘা হিসাব, দলিল রেজিস্ট্রি খরচ এবং মুসলিম ফরায়েজ বণ্টন সেকেন্ডেই নির্ভুলভাবে জানা যায়।",
        "আইন ও চুক্তির সুরক্ষা: ভূমি অপরাধ আইন ২০২৩, বাড়ি ভাড়া আইন, ভোক্তা অধিকার ও যেকোনো চুক্তিপত্রের ঝুঁকিপূর্ণ শর্ত আগে থেকেই যাচাই করা যায়।",
        "আয়কর ও ভ্যাট সহজীকরণ: এনবিআর স্ল্যাব অনুযায়ী বাৎসরিক কর, বিনিয়োগ রেয়াত, জিরো-রিটার্ন এবং ব্যবসার ভ্যাট হিসাব ঘরে বসেই বোঝা যায়।",
        "যাচাইকৃত সরকারি লিংক ও সাইবার নিরাপত্তা: ভুয়া ওয়েবসাইট এড়িয়ে সঠিক .gov.bd পোর্টাল, স্ক্যাম লিংক চেকার ও ৯৯৯ জরুরি সেবা পাওয়া যায়।"
      ],
      pointsEn: [
        "Land & Inheritance Clarity: Convert Shotangsho/Katha/Bigha, estimate deed stamp costs, and compute Muslim Faraid shares accurately in seconds.",
        "Legal Rights & Agreement Screening: Understand Bangladesh laws (Land Crime 2023, Tenant, Consumer) and scan rental or job contracts for hidden traps.",
        "NBR Tax & Business VAT: Calculate annual income tax slabs, investment rebates, Zero Return eligibility, and business VAT without guesswork.",
        "Verified .gov.bd Access & Cyber Shield: Avoid phishing lookalike sites with verified official portals, scam link checks, and one-tap 999 help."
      ]
    },
    {
      id: "af-2",
      qBn: "কোন কোন শ্রেণির মানুষ এই ওয়েবসাইট থেকে সবচেয়ে বেশি উপকৃত হবেন?",
      qEn: "Who benefits most from using this platform in daily life?",
      aBn:
        "Smart Nagorik কোনো নির্দিষ্ট একটি পেশার মানুষের জন্য নয়; বরং বাংলাদেশের প্রতিটি পরিবারের দৈনন্দিন নাগরিক, আইনি ও অর্থনৈতিক প্রয়োজনকে সামনে রেখে এটি তৈরি করা হয়েছে।",
      aEn:
        "Smart Nagorik is designed for everyday households, professionals, and small enterprises across Bangladesh—not just legal or tax specialists.",
      pointsBn: [
        "জমি ক্রেতা, বিক্রেতা ও উত্তরাধিকারী: জমি কেনার আগে কাগজপত্র যাচাই, মাপজোখ ও ওয়ারিশদের প্রাপ্য অংশ হিসাব করার জন্য।",
        "চাকরিজীবী, ফ্রিল্যান্সার ও ক্ষুদ্র উদ্যোক্তা: ই-টিন, বার্ষিক আয়কর রিটার্ন, ট্রেড লাইসেন্স ও ভ্যাট নিয়ম সহজে বোঝার জন্য।",
        "ভাড়াটিয়া, শিক্ষার্থী ও সাধারণ ক্রেতা: বাড়ি ভাড়া চুক্তির শর্ত দেখা, পাসপোর্ট-এনআইডি গাইড জানা বা ভোক্তা অভিযোগ (১৬১২১) করার জন্য।",
        "পরিবারের প্রবীণ ও সচেতন নাগরিক: জরুরি স্বাস্থ্য, সাইবার প্রতারণা প্রতিরোধ ও ৯৯৯/১৬৪৩০ সহায়তা দ্রুত পাওয়ার জন্য।"
      ],
      pointsEn: [
        "Property Buyers & Heirs: Verify deed checklists, convert local land units, and calculate exact Faraid inheritance fractions before registration.",
        "Salaried Staff, Freelancers & SMEs: Estimate annual NBR income tax, understand Zero Return rules, and plan trade license & VAT compliance.",
        "Tenants, Students & Consumers: Review rental agreements, follow step-by-step NID/e-Passport guides, and draft consumer complaints (16121).",
        "Families & Everyday Citizens: Access verified emergency helplines (999 / 16430), health guidance, and online scam protection tools anytime."
      ]
    },
    {
      id: "af-3",
      qBn: "এই ওয়েবসাইট ব্যবহার করলে কীভাবে সময়, অর্থ ও দালালের হয়রানি থেকে বাঁচা যায়?",
      qEn: "How does using Smart Nagorik save time, money, and prevent middleman hassles?",
      aBn:
        "সাধারণত সরকারি ফি, প্রয়োজনীয় কাগজপত্র বা আইনি নিয়ম না জানার কারণেই মানুষ বারবার অফিসে ঘুরে সময় নষ্ট করেন অথবা অতিরিক্ত টাকা খরচ করেন। আমাদের প্রতিটি মডিউল আপনাকে অফিসে যাওয়ার আগেই সম্পূর্ণ প্রস্তুতি নিতে সাহায্য করে।",
      aEn:
        "Most delays and extra costs happen because people visit offices or sign papers without knowing the exact fee structure, required documents, or legal rules. Smart Nagorik gives you complete clarity beforehand.",
      pointsBn: [
        "আগেই সঠিক সরকারি ফি জানা: সাব-রেজিস্ট্রি বা সরকারি সেবার আনুমানিক খরচ ও কাগজপত্রের তালিকা আগে থেকে জানা থাকায় কেউ বাড়তি টাকা দাবি করতে পারে না।",
        "স্বয়ংক্রিয় খসড়া তৈরি: বাসা ভাড়া চুক্তিপত্র, বায়না বা সাধারণ ডায়েরি (জিডি)-এর প্রাথমিক খসড়া নিজেই তৈরি করে প্রিন্ট বা সম্পাদনা করা যায়।",
        "নকল ও প্রতারণামূলক লিংক শনাক্তকরণ: অজানা এসএমএস বা ভুয়া ওয়েবসাইটের ফাঁদে পড়ার আগে সাইবার শিল্ড দিয়ে ঝুঁকি পরীক্ষা করা যায়।"
      ],
      pointsEn: [
        "Transparent Pre-Visit Estimates: Knowing government fee breakdowns and required documents in advance protects you from overcharging.",
        "Instant Document Drafting: Generate clean starting drafts for rental deeds, Baina notices, or police GDs in minutes instead of starting from scratch.",
        "Fraud & Phishing Prevention: Screen suspicious links and access authentic government portals directly from one verified directory."
      ]
    },
    {
      id: "af-4",
      qBn: "সব সুবিধা ব্যবহার করতে লগইন লাগে না কেন এবং আমার ব্যক্তিগত তথ্য কি নিরাপদ?",
      qEn: "Why is there no login wall, and is my personal information kept private?",
      aBn:
        "জরুরি প্রয়োজনে বা দ্রুত কোনো হিসাব দেখার সময় অ্যাকাউন্ট খোলা ও পাসওয়ার্ড মনে রাখা সাধারণ মানুষের জন্য বড় বাধা। তাই জয় দত্ত ও Modern Innovix মূল নাগরিক টুলগুলো সবার জন্য লগইন ছাড়াই উন্মুক্ত রেখেছেন। পাশাপাশি আপনার সংরক্ষিত নথি বা খসড়া আপনার নিজের ব্রাউজারের লোকাল লকারে নিরাপদে থাকে।",
      aEn:
        "Requiring sign-ups slows down citizens when they need quick answers or emergency guidance. That is why core calculators, legal guides, document drafters, and AI help work immediately with zero login—while saved drafts remain safely inside your own browser's local Document Locker.",
      pointsBn: [
        "শূন্য রেজিস্ট্রেশন বাধা: ইমেইল বা ফোন নম্বর জমা না দিয়েই ওয়েবসাইটে ঢোকার সাথে সাথেই সব টুল ব্যবহার করা যায়।",
        "লোকাল প্রাইভেসি সুরক্ষা: ডকুমেন্ট লকার ও হিসাবের তথ্য আপনার নিজের ডিভাইসেই সুরক্ষিত থাকে, অযাচিতভাবে শেয়ার হয় না।"
      ],
      pointsEn: [
        "Zero Registration Friction: Open any calculator, law guide, or AI prompt immediately without sharing an email or password.",
        "Device-Local Privacy: Drafts saved in the Document Locker stay in your own browser storage under your control."
      ]
    },
    {
      id: "af-5",
      qBn: "Smart Nagorik প্ল্যাটফর্মটি কে তৈরি করেছে এবং দেড় থেকে দুই বছর সময় কেন লেগেছে?",
      qEn: "Who created Smart Nagorik, and why did it take 1.5 to 2 years to build?",
      aBn:
        "এই প্ল্যাটফর্মটির প্রতিষ্ঠাতা ও প্রধান নির্মাতা হলেন জয় দত্ত (Joy Dutta), যিনি তাঁর প্রযুক্তি প্রতিষ্ঠান 'মডার্ন ইনোভিক্স (Modern Innovix)'-এর মাধ্যমে দীর্ঘ প্রায় ১৮–২৪ মাস ধরে এটি গবেষণা ও নির্মাণ করেছেন।",
      aEn:
        "Smart Nagorik was conceived, researched, and built by Joy Dutta, Founder of Modern Innovix, over 18 to 24 months of dedicated engineering and domain verification.",
      pointsBn: [
        "আইন ও গণিতের নিখুঁত সমন্বয়: মুসলিম ফরায়েজের ভগ্নাংশ, জমি পরিমাপ, এনবিআর কর স্ল্যাব এবং বাংলাদেশ আইন ২০২৩ যাচাই করে নির্ভুল কোডে রূপান্তর করতে দীর্ঘ সময় লেগেছে।",
        "সহজ বাংলা এআই ও ব্যাকআপ ইঞ্জিন: সার্ভার ব্যস্ত থাকলেও যেন নাগরিকরা উত্তর পান সেজন্য মাল্টি-টিয়ার এআই ও লোকাল নলেজ ইঞ্জিন তৈরি করা হয়েছে।"
      ],
      pointsEn: [
        "Deep Local Rule Engineering: Validating Faraid fractions, land unit conversions, NBR tax brackets, and statutory acts required months of testing.",
        "Resilient Bilingual AI: Built multi-tier failover and local civic knowledge bases so citizens continue getting answers even during high traffic."
      ]
    },
    {
      id: "af-6",
      qBn: "এখানকার আইনি, জমি ও ট্যাক্স তথ্য কি নির্ভরযোগ্য এবং ভবিষ্যতে কী যুক্ত হবে?",
      qEn: "How reliable is the legal, land, and tax information, and what updates are planned?",
      aBn:
        "প্রতিটি ক্যালকুলেটর ও নির্দেশিকা বাংলাদেশের প্রচলিত আইন, ভূমি মন্ত্রণালয়, এনবিআর এবং অফিসিয়াল .gov.bd পোর্টালের নিয়ম মেনে তৈরি। Modern Innovix নিয়মিত নতুন অর্থবছরের কর হার, সরকারি গেজেট ও আরও সহজ বাংলা ভয়েস-সাপোর্ট যুক্ত করে যাচ্ছে।",
      aEn:
        "Every calculator and guide follows official Ministry of Land formulas, NBR Finance Act brackets, and statutory Bangladesh laws, with continuous updates by Modern Innovix. For high-value property registrations or formal court filings, reviewing final papers with a licensed advocate or Income Tax Practitioner (ITP) is always recommended."
    }
  ];

  const allFaqIds = aboutSpecificFaqs.map((f) => f.id);
  const allFaqsExpanded = allFaqIds.every((id) => openAboutFaqIds.includes(id));
  const toggleAboutFaq = (id: string) => {
    setOpenAboutFaqIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };
  const toggleAllAboutFaqs = () => {
    setOpenAboutFaqIds(allFaqsExpanded ? [] : allFaqIds);
  };

  const filteredScreenshots =
    activeShotFilter === "all"
      ? cms.screenshots
      : cms.screenshots.filter((s) => s.category === activeShotFilter);

  return (
    <div className="space-y-10 text-left max-w-6xl mx-auto pb-12">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="bg-gradient-to-br from-[#006A4E] via-emerald-800 to-teal-950 rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-200">
              <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("Modern Innovix", "মডার্ন ইনোভিক্স (Modern Innovix)")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("1.5–2 Years of Civic Tech Craft", "১.৫–২ বছরের পরিশ্রমের ফসল")}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight text-white [text-wrap:balance]">
              {isEn ? cms.heroTitleEn : cms.heroTitleBn}
            </h1>

            <p className="text-sm sm:text-base text-emerald-50/95 leading-relaxed max-w-2xl">
              {isEn ? cms.heroSubtitleEn : cms.heroSubtitleBn}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href={cms.companyInfo.websiteUrl || "https://moderninnovix.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-[#006A4E] hover:bg-emerald-50 px-4 py-2.5 rounded-xl font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <Building2 className="w-4 h-4" />
                <span>{t("Visit Modern Innovix", "Modern Innovix ওয়েবসাইট")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <a
                href="https://smartnagorik.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 px-4 py-2.5 rounded-xl font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="w-4 h-4 text-emerald-200" />
                <span>smartnagorik.vercel.app</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>

          {/* Permanent Official Emblem Showcase */}
          <div className="shrink-0 flex flex-col items-center lg:items-end gap-3">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white/10 border border-white/25 p-1.5 shadow-lg">
              <img
                src="/smart-nagorik-logo.svg"
                alt="Smart Nagorik Bangladesh Official Emblem"
                className="w-full h-full object-contain rounded-2xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-center lg:text-right text-xs text-emerald-100 font-semibold">
              <p>{t("Built in Bangladesh", "বাংলাদেশের নাগরিকদের জন্য নির্মিত")}</p>
              <p className="text-emerald-300 text-[11px]">{t("By Joy Dutta · Modern Innovix", "নির্মাতা: জয় দত্ত · মডার্ন ইনোভিক্স")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUNDER PROFILE (JOY DUTTA) & COMPANY PROFILE (MODERN INNOVIX) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Joy Dutta — Founder */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const photoSrc = cms.founderProfile.photoUrl || FOUNDER_PORTRAIT_PATH;
                  if (!founderImgFailed && photoSrc) {
                    setActiveLightboxImage({
                      imageUrl: photoSrc,
                      title: isEn ? `${cms.founderProfile.name || "Joy Dutta"}` : `জয় দত্ত (${cms.founderProfile.name || "Joy Dutta"})`,
                      caption: isEn ? cms.founderProfile.titleEn : cms.founderProfile.titleBn,
                      altText: cms.founderProfile.name || "Joy Dutta"
                    });
                  }
                }}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-slate-100 text-white flex items-center justify-center font-bold text-2xl shrink-0 overflow-hidden border border-slate-200 shadow-xs cursor-pointer group"
                title={t("View Founder Portrait", "প্রতিষ্ঠাতার ছবি বড় করে দেখুন")}
              >
                {!founderImgFailed && (cms.founderProfile.photoUrl || FOUNDER_PORTRAIT_PATH) ? (
                  <img
                    src={cms.founderProfile.photoUrl || FOUNDER_PORTRAIT_PATH}
                    alt={cms.founderProfile.name || "Joy Dutta"}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                    onError={() => setFounderImgFailed(true)}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#006A4E] to-teal-900">
                    <span className="text-2xl font-extrabold tracking-tight">JD</span>
                    <span className="text-[10px] text-emerald-200 font-semibold mt-0.5">FOUNDER</span>
                  </div>
                )}
              </button>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
                  <UserCheck className="w-4 h-4" />
                  <span>{t("Founder & Lead Software Architect", "প্রতিষ্ঠাতা ও প্রধান সফটওয়্যার নির্মাতা")}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-950">
                  {isEn ? `${cms.founderProfile.name || "Joy Dutta"}` : `জয় দত্ত (${cms.founderProfile.name || "Joy Dutta"})`}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-600">
                  {isEn ? cms.founderProfile.titleEn : cms.founderProfile.titleBn}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>{isEn ? cms.founderProfile.bioEn : cms.founderProfile.bioBn}</p>
              <p>
                {t(
                  "Over 18 to 24 months of dedicated evenings, research, and real-world testing, Joy Dutta studied land survey sheets, Faraid legal texts, NBR Finance Act brackets, and consumer protection circulars—turning fragmented bureaucracy into one fast, trustworthy digital experience anyone in Bangladesh can open without even creating an account.",
                  "গত দেড় থেকে দুই বছর ধরে অসংখ্য দিন-রাত পরিশ্রম করে জয় দত্ত খতিয়ান-মৌজার জটিল মাপ, মুসলিম ফরায়েজের ভগ্নাংশ, এনবিআর আয়কর স্ল্যাব, বাড়ি ভাড়া ও ভোক্তা অধিকার আইন গভীরভাবে বিশ্লেষণ করেছেন। তাঁর লক্ষ্য একটিই—বাংলাদেশের একজন সাধারণ নাগরিক বা ক্ষুদ্র ব্যবসায়ী যেন কোনো দালাল বা জটিলতা ছাড়াই লগইন ছাড়া সরাসরি সঠিক তথ্য ও আইনি খসড়া হাতে পান।"
                )}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E] tabular-nums">{t("1.5–2 Yrs", "১.৫–২ বছর")}</p>
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5">{t("R&D & Build Effort", "গবেষণা ও নির্মাণকাল")}</p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E] tabular-nums">12+</p>
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5">{t("Citizen Engines", "সমন্বিত নাগরিক মডিউল")}</p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E] tabular-nums">0</p>
              <p className="text-[11px] font-semibold text-slate-600 mt-0.5">{t("Login Wall Barriers", "লগইন বাধ্যবাধকতা")}</p>
            </div>
          </div>
        </div>

        {/* Modern Innovix — Company Details */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 p-1">
                {cms.companyInfo.logoUrl ? (
                  <img
                    src={cms.companyInfo.logoUrl}
                    alt="Modern Innovix Logo"
                    className="w-full h-full object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <img
                    src="/smart-nagorik-logo.svg"
                    alt="Modern Innovix & Smart Nagorik"
                    className="w-full h-full object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#006A4E]">
                  {t("Parent Technology Company", "নির্মাতা প্রযুক্তি প্রতিষ্ঠান")}
                </p>
                <h3 className="text-xl font-bold text-slate-950">
                  {isEn ? cms.companyInfo.nameEn : cms.companyInfo.nameBn}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {isEn ? cms.companyInfo.descriptionEn : cms.companyInfo.descriptionBn}
            </p>

            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-bold text-slate-900">
                {t("Core Engineering Pillars at Modern Innovix", "মডার্ন ইনোভিক্স-এর মূল কাজের ক্ষেত্র")}
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                {[
                  t("Civic & Legal AI Systems tailored for Bangladesh", "বাংলাদেশকেন্দ্রিক নাগরিক, আইন ও এআই সিস্টেম নির্মাণ"),
                  t("Accurate Land Measurement, Faraid & Tax Automation", "জমি পরিমাপ, ফরায়েজ ও আয়কর-ভ্যাট ক্যালকুলেশন অটোমেশন"),
                  t("Zero-Login, Fast, Mobile-First Public Accessibility", "লগইন ছাড়াই মোবাইল ও ডেস্কটপে দ্রুততম ব্যবহারযোগ্য ডিজাইন"),
                  t("Cyber Scam Protection & Verified Official Portals", "অনলাইন প্রতারণা সুরক্ষা ও যাচাইকৃত সরকারি পোর্টাল সংযোগ")
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700 block">{t("Official Website", "অফিশিয়াল ওয়েবসাইট")}</span>
              <span>{cms.companyInfo.websiteUrl || "https://moderninnovix.com"}</span>
            </div>
            <a
              href={cms.companyInfo.websiteUrl || "https://moderninnovix.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t("Open Website", "ভিজিট করুন")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Optional Office Photo Banner if set by Super Admin */}
      {cms.companyInfo.officePhotoUrl && (
        <section className="rounded-2xl overflow-hidden border border-slate-200 relative group">
          <img
            src={cms.companyInfo.officePhotoUrl}
            alt="Modern Innovix Workspace & Team"
            className="w-full h-56 sm:h-72 object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-emerald-300">
                {t("Modern Innovix Workspace", "মডার্ন ইনোভিক্স অফিস ও টিম")}
              </p>
              <p className="text-xs text-slate-200 mt-0.5">
                {isEn ? cms.companyInfo.descriptionEn : cms.companyInfo.descriptionBn}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. INTERACTIVE MIND MAP SECTION (1.5–2 YEARS EFFORT & ECOSYSTEM ARCHITECTURE) */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
              <GitBranch className="w-4 h-4" />
              <span>{t("Interactive Software Mind Map", "ইন্টারেক্টিভ সফটওয়্যার মাইন্ড ম্যাপ")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("1.5–2 Years Engineering Journey", "১.৫ থেকে ২ বছরের পরিশ্রমের পূর্ণ চিত্র")}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
              {t(
                "How 1.5–2 Years of Effort Built Smart Nagorik",
                "দেড় থেকে দুই বছরের পরিশ্রম যেভাবে এই সফটওয়্যারকে গড়ে তুলেছে"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              {t(
                "Click any node in the mind map below to inspect the research, legal validation, engineering work, and real citizen problems solved across each stage.",
                "নিচের মাইন্ড ম্যাপের যেকোনো ধাপে বা শাখায় ক্লিক করে দেখুন প্রতিটি পর্যায়ে কতটা গবেষণা, আইনি যাচাই এবং কোডিং পরিশ্রম যুক্ত হয়েছে।"
              )}
            </p>
          </div>

          {/* Mind Map Switcher Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setMindMapMode("journey")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                mindMapMode === "journey"
                  ? "bg-white text-[#006A4E] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("1.5–2 Year Build Map", "১.৫–২ বছরের পরিশ্রম ম্যাপ")}
            </button>
            <button
              type="button"
              onClick={() => setMindMapMode("ecosystem")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                mindMapMode === "ecosystem"
                  ? "bg-white text-[#006A4E] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("System Architecture Map", "সিস্টেম সমাধান মাইন্ড ম্যাপ")}
            </button>
          </div>
        </div>

        {/* MIND MAP 1: 1.5–2 YEAR JOURNEY RADIAL MIND MAP */}
        {mindMapMode === "journey" ? (
          <div className="space-y-6">
            {/* Visual Mind Map Diagram Canvas */}
            <div className="relative bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-8 overflow-hidden">
              {/* Desktop Connector Lines SVG */}
              <svg
                className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 1000 420"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {/* Center to Top-Left */}
                <path
                  d="M 500 210 C 370 210, 340 95, 220 95"
                  stroke={selectedJourneyId === "phase-1" ? "#006A4E" : "#CBD5E1"}
                  strokeWidth={selectedJourneyId === "phase-1" ? "3" : "2"}
                  strokeDasharray={selectedJourneyId === "phase-1" ? "none" : "6 5"}
                  fill="none"
                />
                {/* Center to Top-Right */}
                <path
                  d="M 500 210 C 630 210, 660 95, 780 95"
                  stroke={selectedJourneyId === "phase-2" ? "#006A4E" : "#CBD5E1"}
                  strokeWidth={selectedJourneyId === "phase-2" ? "3" : "2"}
                  strokeDasharray={selectedJourneyId === "phase-2" ? "none" : "6 5"}
                  fill="none"
                />
                {/* Center to Bottom-Left */}
                <path
                  d="M 500 210 C 370 210, 340 325, 220 325"
                  stroke={selectedJourneyId === "phase-3" ? "#006A4E" : "#CBD5E1"}
                  strokeWidth={selectedJourneyId === "phase-3" ? "3" : "2"}
                  strokeDasharray={selectedJourneyId === "phase-3" ? "none" : "6 5"}
                  fill="none"
                />
                {/* Center to Bottom-Right */}
                <path
                  d="M 500 210 C 630 210, 660 325, 780 325"
                  stroke={selectedJourneyId === "phase-4" ? "#006A4E" : "#CBD5E1"}
                  strokeWidth={selectedJourneyId === "phase-4" ? "3" : "2"}
                  strokeDasharray={selectedJourneyId === "phase-4" ? "none" : "6 5"}
                  fill="none"
                />
              </svg>

              {/* 3-Column Interactive Radial Layout */}
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                {/* Left Branches (Phase 1 & Phase 3) */}
                <div className="lg:col-span-4 space-y-5">
                  {[journeyNodes[0], journeyNodes[2]].map((node) => {
                    const active = selectedJourneyId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedJourneyId(node.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? "bg-white border-[#006A4E] ring-2 ring-emerald-500/20 shadow-sm"
                            : "bg-white/90 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#006A4E]">
                          <span>{isEn ? node.phaseEn : node.phaseBn}</span>
                          <span className="text-slate-500 font-semibold">{isEn ? node.durationEn : node.durationBn}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                          {isEn ? node.titleEn : node.titleBn}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {isEn ? node.summaryEn : node.summaryBn}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Central Hub Node */}
                <div className="lg:col-span-4 flex flex-col items-center justify-center">
                  <div className="bg-[#006A4E] text-white rounded-3xl p-6 text-center shadow-md border-4 border-white max-w-xs w-full space-y-2.5">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/25 p-1">
                      <img
                        src="/smart-nagorik-logo.svg"
                        alt="Smart Nagorik Hub"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-emerald-200">
                      {t("Central R&D Core", "কেন্দ্রীয় নির্মাণ কেন্দ্র")}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold leading-snug">
                      {t("Smart Nagorik & Business AI", "স্মার্ট নাগরিক ও বিজনেস সহায়ক")}
                    </h3>
                    <p className="text-xs text-emerald-100 leading-relaxed">
                      {t(
                        "1.5–2 Years · Joy Dutta · Modern Innovix",
                        "১.৫–২ বছরের পরিশ্রম · জয় দত্ত · মডার্ন ইনোভিক্স"
                      )}
                    </p>
                  </div>
                </div>

                {/* Right Branches (Phase 2 & Phase 4) */}
                <div className="lg:col-span-4 space-y-5">
                  {[journeyNodes[1], journeyNodes[3]].map((node) => {
                    const active = selectedJourneyId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedJourneyId(node.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? "bg-white border-[#006A4E] ring-2 ring-emerald-500/20 shadow-sm"
                            : "bg-white/90 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#006A4E]">
                          <span>{isEn ? node.phaseEn : node.phaseBn}</span>
                          <span className="text-slate-500 font-semibold">{isEn ? node.durationEn : node.durationBn}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-1 leading-snug">
                          {isEn ? node.titleEn : node.titleBn}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {isEn ? node.summaryEn : node.summaryBn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Active Node Inspector Card */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-200/60 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#006A4E]">
                    <Clock className="w-4 h-4" />
                    <span>{isEn ? activeJourney.phaseEn : activeJourney.phaseBn}</span>
                    <span aria-hidden="true">·</span>
                    <span>{isEn ? activeJourney.durationEn : activeJourney.durationBn}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-950 mt-1">
                    {isEn ? activeJourney.titleEn : activeJourney.titleBn}
                  </h3>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {isEn ? activeJourney.summaryEn : activeJourney.summaryBn}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(isEn ? activeJourney.highlightsEn : activeJourney.highlightsBn).map((hl, idx) => (
                  <div key={idx} className="bg-white border border-emerald-100 rounded-xl p-3.5 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                    <span className="text-xs font-medium text-slate-800 leading-relaxed">{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* MIND MAP 2: SYSTEM ARCHITECTURE & CITIZEN SOLUTION MIND MAP */
          <div className="space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6">
              {/* Top Root Node */}
              <div className="flex flex-col items-center text-center">
                <div className="bg-slate-900 text-white rounded-2xl px-6 py-4 max-w-md w-full space-y-1">
                  <p className="text-[11px] font-semibold text-emerald-300">
                    {t("Unified Citizen Architecture", "একক নাগরিক ও ব্যবসায়িক সমাধান কাঠামো")}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold">
                    {t("1 Platform → 6 Essential Daily Life Branches", "১টি প্ল্যাটফর্ম → দৈনন্দিন জীবনের ৬টি মূল সমাধান শাখা")}
                  </h3>
                </div>
                <div className="w-0.5 h-6 bg-slate-300" aria-hidden="true" />
              </div>

              {/* Connected 6 Branch Nodes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ecosystemNodes.map((node) => {
                  const Icon = node.icon;
                  const active = selectedEcoId === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedEcoId(node.id)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-2 ${
                        active
                          ? "bg-white border-[#006A4E] ring-2 ring-emerald-500/20 shadow-xs"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                              active ? "bg-[#006A4E] text-white" : "bg-emerald-50 text-[#006A4E]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-bold text-slate-900">
                            {isEn ? node.labelEn : node.labelBn}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isEn ? node.problemEn : node.problemBn}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Ecosystem Branch Explanation */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-bold text-[#006A4E]">
                  {isEn ? activeEco.labelEn : activeEco.labelBn} · {t("Problem → Direct Solution", "বাস্তব সমস্যা → তাৎক্ষণিক সমাধান")}
                </p>
                <h4 className="text-base font-bold text-slate-900">
                  {t("Challenge:", "যে সমস্যার সমাধান করে:")} {isEn ? activeEco.problemEn : activeEco.problemBn}
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {isEn ? activeEco.solutionEn : activeEco.solutionBn}
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate("home", activeEco.targetSub)}
                  className="px-4 py-2.5 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t("Open This Module →", "সরাসরি ব্যবহার করুন →")}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4. WHY PEOPLE SHOULD USE THIS SYSTEM */}
      <section className="space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
            <Compass className="w-4 h-4" />
            <span>{t("Why Choose Smart Nagorik", "কেন আমাদের এই সিস্টেমটি ব্যবহার করবেন?")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950">
            {t(
              "Built to Save Citizens Time, Money, and Broker Hassles",
              "সাধারণ মানুষ ও ব্যবসায়ীরা কেন Smart Nagorik বেছে নেবেন?"
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            {t(
              "Every section is engineered around real Bangladeshi laws, land formulas, tax rules, and direct official portals—without requiring registration.",
              "একজন সাধারণ নাগরিকের সময়, অর্থ ও ভোগান্তি কমাতে বাংলাদেশের প্রচলিত আইন, জমির হিসাব ও কর কাঠামো অনুযায়ী সাজানো প্রতিটি সুবিধা।"
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {whyUseItems.map((item) => (
            <div key={item.num} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
              <span className="text-xs font-bold text-[#006A4E] tabular-nums">{item.num}.</span>
              <h3 className="text-base font-bold text-slate-900">
                {isEn ? item.titleEn : item.titleBn}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isEn ? item.descEn : item.descBn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. MISSION & VISION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{t("Our Mission", "আমাদের লক্ষ্য (Our Mission)")}</h3>
              <p className="text-xs text-slate-500">{t("Accessible digital help for every Bangladeshi", "প্রযুক্তির মাধ্যমে নাগরিক ও ব্যবসার ক্ষমতায়ন")}</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t(
              "To create an open, understandable digital environment where citizens and entrepreneurs across Bangladesh solve land, legal, tax, and public-service questions independently without unnecessary middlemen.",
              "প্রযুক্তির সর্বোত্তম ব্যবহারের মাধ্যমে এমন একটি উন্মুক্ত ডিজিটাল পরিবেশ গড়ে তোলা, যেখানে বাংলাদেশের সাধারণ নাগরিক ও ক্ষুদ্র ব্যবসায়ীরা কারও উপর নির্ভর না করেই জমি, আইন, ট্যাক্স এবং সরকারি সেবার সঠিক পথ খুঁজে পান।"
            )}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{t("Our Vision", "আমাদের ভিশন (Our Vision)")}</h3>
              <p className="text-xs text-slate-500">{t("Modern Innovix long-term civic commitment", "মডার্ন ইনোভিক্স-এর দীর্ঘমেয়াদী স্বপ্ন")}</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t(
              "To establish Smart Nagorik as Bangladesh's most trusted citizen-first digital guide—bridging complex law books, land records, tax returns, and emergency protection into plain language on every phone.",
              "Smart Nagorik-কে বাংলাদেশের সবচেয়ে নির্ভরযোগ্য নাগরিক ডিজিটাল সহায়ক হিসেবে প্রতিষ্ঠা করা—যাতে আইনের কঠিন বই, খতিয়ানের হিসাব, আয়কর রিটার্ন এবং জরুরি সুরক্ষা প্রতিটি মানুষের হাতের মুঠোয় থাকে।"
            )}
          </p>
        </div>
      </section>

      {/* DYNAMIC ADMIN SCREENSHOTS & GALLERY (IF PUBLISHED BY SUPER ADMIN) */}
      {filteredScreenshots.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
                <Monitor className="w-4 h-4" />
                <span>{t("Platform Showcase", "প্ল্যাটফর্ম স্ক্রিনশট গ্যালারি")}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                {t("Interactive Platform Screenshots", "প্ল্যাটফর্মের বিভিন্ন ফিচারের ঝলক")}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              {[
                { id: "all", label: t("All", "সকল") },
                { id: "ai_tutor", label: t("AI Tutor", "এআই সহায়ক") },
                { id: "learning_dashboard", label: t("Dashboard", "ড্যাশবোর্ড") },
                { id: "reports", label: t("Calculators", "ক্যালকুলেটর") }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveShotFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeShotFilter === tab.id ? "bg-white text-[#006A4E] shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredScreenshots.map((shot) => (
              <div
                key={shot.id}
                onClick={() =>
                  setActiveLightboxImage({
                    imageUrl: shot.imageUrl,
                    title: isEn ? shot.titleEn : shot.titleBn,
                    caption: isEn ? shot.captionEn : shot.captionBn,
                    altText: shot.altText
                  })
                }
                className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden cursor-pointer group"
              >
                <div className="aspect-video bg-slate-900 relative overflow-hidden">
                  <img
                    src={shot.imageUrl}
                    alt={shot.altText || "Screenshot"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <span className="px-3 py-1.5 bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5">
                      <Maximize2 className="w-4 h-4" />
                      <span>{t("Zoom", "বড় করে দেখুন")}</span>
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-slate-900 text-sm">{isEn ? shot.titleEn : shot.titleBn}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{isEn ? shot.captionEn : shot.captionBn}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {cms.galleryItems && cms.galleryItems.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
              <ImageIcon className="w-4 h-4" />
              <span>{t("Media Gallery", "মিডিয়া গ্যালারি")}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {t("Platform & Team Gallery", "মডার্ন ইনোভিক্স ও প্ল্যাটফর্ম গ্যালারি")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cms.galleryItems.map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  setActiveLightboxImage({
                    imageUrl: item.imageUrl,
                    title: isEn ? item.titleEn : item.titleBn,
                    caption: isEn ? item.captionEn : item.captionBn,
                    altText: item.altText
                  })
                }
                className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden cursor-pointer group"
              >
                <div className="aspect-video bg-slate-900 relative overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.altText || "Gallery photo"}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-slate-900 text-sm">{isEn ? item.titleEn : item.titleBn}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{isEn ? item.captionEn : item.captionBn}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {cms.customSections && cms.customSections.length > 0 && (
        <section className="space-y-4">
          {[...cms.customSections]
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((sec) => (
              <div key={sec.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
                  <Layers className="w-4 h-4" />
                  <span>{t("Additional Information", "অতিরিক্ত তথ্য")}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{isEn ? sec.headingEn : sec.headingBn}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {isEn ? sec.contentEn : sec.contentBn}
                </p>
                {sec.imageUrl && (
                  <img
                    src={sec.imageUrl}
                    alt={isEn ? sec.headingEn : sec.headingBn}
                    className="w-full max-h-80 object-cover rounded-xl border border-slate-200 mt-2"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
            ))}
        </section>
      )}

      {/* 6. WHY PEOPLE USE THIS WEBSITE & FOUNDER/PLATFORM FAQ */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#006A4E]">
              <Award className="w-4 h-4" />
              <span>{t("Why Use Smart Nagorik · Platform FAQ", "কেন মানুষ এই ওয়েবসাইট ব্যবহার করেন · বিস্তারিত FAQ")}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-slate-950">
              {t(
                "Why People Use This Website & How It Helps Every Citizen",
                "মানুষ কেন Smart Nagorik ব্যবহার করবেন — সহজ ও বিস্তারিত ব্যাখ্যা (FAQ)"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t(
                "Clear answers explaining why citizens, families, and businesses across Bangladesh rely on Smart Nagorik, how it saves time and money, and how Joy Dutta & Modern Innovix built it.",
                "সাধারণ মানুষ, জমির মালিক, শিক্ষার্থী ও ক্ষুদ্র ব্যবসায়ীরা কেন এই ওয়েবসাইটটি ব্যবহার করেন, এটি কীভাবে সময় ও অর্থ বাঁচায় এবং জয় দত্ত ও Modern Innovix কীভাবে এটি গড়ে তুলেছেন—তার সহজ উত্তর।"
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={toggleAllAboutFaqs}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {allFaqsExpanded
              ? t("Collapse All Answers", "সবগুলো বন্ধ করুন")
              : t("Expand All Answers", "সবগুলো উত্তর দেখুন")}
          </button>
        </div>

        <div className="space-y-3">
          {aboutSpecificFaqs.map((faq, index) => {
            const isOpen = openAboutFaqIds.includes(faq.id);
            const points = isEn ? faq.pointsEn : faq.pointsBn;
            return (
              <div
                key={faq.id}
                className={`border rounded-2xl transition-colors ${
                  isOpen ? "border-[#006A4E] bg-emerald-50/35" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAboutFaq(faq.id)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`text-xs font-bold tabular-nums mt-0.5 shrink-0 ${
                        isOpen ? "text-[#006A4E]" : "text-slate-400"
                      }`}
                    >
                      0{index + 1}.
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {isEn ? faq.qEn : faq.qBn}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#006A4E] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-0 pl-10 sm:pl-12 space-y-3">
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {isEn ? faq.aEn : faq.aBn}
                    </p>
                    {points && points.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {points.map((pt, pIdx) => (
                          <li
                            key={pIdx}
                            className="bg-white border border-emerald-100 rounded-xl p-3 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. CITIZEN LEGAL, TAX & TRADE LICENSE FAQ */}
      <FAQSection lang={lang} />

      {/* LIGHTBOX MODAL */}
      {activeLightboxImage && (
        <div
          onClick={() => setActiveLightboxImage(null)}
          className="sn-modal-overlay fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4 sm:p-8 cursor-pointer"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="sn-modal-panel bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden max-w-4xl w-full text-white shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setActiveLightboxImage(null)}
              className="absolute top-4 right-4 bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-full z-10 cursor-pointer border border-white/20"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-h-[70vh] bg-black flex items-center justify-center overflow-hidden">
              <img
                src={activeLightboxImage.imageUrl}
                alt={activeLightboxImage.altText || activeLightboxImage.title}
                className="max-h-[70vh] w-auto max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-6 space-y-2 text-left bg-slate-900">
              <h3 className="text-lg font-bold text-white">{activeLightboxImage.title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{activeLightboxImage.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
