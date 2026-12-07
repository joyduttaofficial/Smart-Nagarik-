import React from "react";
import {
  MapPin,
  Scale,
  Receipt,
  FileEdit,
  Building2,
  Heart,
  ShieldCheck,
  Sprout,
  ClipboardCheck,
  Megaphone,
  FolderLock,
  PhoneCall,
  ArrowRight,
  Compass,
  Volume2,
  ListChecks,
  BarChart3
} from "lucide-react";

interface HomeDashboardProps {
  onNavigate: (tabId: string) => void;
  onSearchInput?: (query: string) => void;
  onVoiceTrigger?: () => void;
  onImageTrigger?: () => void;
  userName?: string;
  lang?: "bn" | "en";
}

export default function HomeDashboard({ onNavigate, lang = "bn" }: HomeDashboardProps) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);

  const flagshipSuites = [
    {
      id: "land",
      number: "01",
      title: t("Land Measurement, Deed Cost & Faraid Hub", "জমি পরিমাপ, দলিল খরচ ও ফরায়েজ হাব"),
      meta: t("Converter · Registration Fee · Inheritance · e-Porchia", "শতাংশ-কাঠা কনভার্টার · রেজিস্ট্রি খরচ · উত্তরাধিকার হিসাব"),
      description: t(
        "Convert Katha, Bigha, Decimal and Sq Ft accurately, estimate Sub-Registry stamp & registration fees, calculate Muslim Faraid inheritance shares, and check land fraud prevention steps.",
        "সহজেই শতাংশ-কাঠা-বিঘা-অযুতাংশ রূপান্তর, জমি বা ফ্ল্যাট রেজিস্ট্রির সরকারি ফি ও স্ট্যাম্প হিসাব, মুসলিম ফরায়েজ উত্তরাধিকার বণ্টন এবং নিরাপদে জমি কেনার সম্পূর্ণ গাইড।"
      ),
      icon: MapPin,
      span: "lg:col-span-7"
    },
    {
      id: "law",
      number: "02",
      title: t("Bangladesh Laws & Citizen Rights Center", "বাংলাদেশের আইন ও নাগরিক অধিকার কেন্দ্র"),
      meta: t("Land Crime Act 2023 · Rent Law · Consumer · Labour", "ভূমি অপরাধ আইন ২০২৩ · বাড়ি ভাড়া · ভোক্তা ও শ্রম আইন"),
      description: t(
        "Browse plain-language rights under Bangladesh Land Crime Act, House Rent Control, Consumer 25% reward, Family Law & Cyber laws, plus ask the Law AI directly.",
        "বাংলাদেশের প্রচলিত ভূমি আইন, বাড়িওয়ালা-ভাড়াটিয়া আইন, ভোক্তা অধিকার, পারিবারিক ও শ্রম আইন সহজ ভাষায় জানুন এবং তাৎক্ষণিক এআই আইনি পরামর্শ নিন।"
      ),
      icon: Scale,
      span: "lg:col-span-5"
    },
    {
      id: "tax",
      number: "03",
      title: t("Income Tax Return (e-Return) & VAT Center", "আয়কর রিটার্ন (e-Return) ও ভ্যাট ক্যালকুলেটর"),
      meta: t("NBR Slabs · Minimum Zone Tax · 15% VAT · Zero Return", "আয়কর স্ল্যাব · কর রেয়াত · ভ্যাট হিসাব · জিরো রিটার্ন"),
      description: t(
        "Calculate payable income tax with City Corporation minimum rules, check Zero-Return eligibility, compute 15%/7.5%/5% business VAT, and download a full summary.",
        "এনবিআর নিয়ম অনুযায়ী বাৎসরিক আয়কর, বিনিয়োগ রেয়াত, সিটি কর্পোরেশন ন্যূনতম কর এবং ব্যবসার ভ্যাট (১৫%/৭.৫%/৫%) হিসাব করে রিপোর্ট ডাউনলোড করুন।"
      ),
      icon: Receipt,
      span: "lg:col-span-5"
    },
    {
      id: "draft",
      number: "04",
      title: t("Automated Legal Deed, Baina & e-GD Drafter", "স্বয়ংক্রিয় দলিল, বায়না, ওয়ারিশান ও জিডি খসড়া"),
      meta: t("Rent Deed · Land Baina · Warishan · Legal Notice · e-GD", "ভাড়া চুক্তি · জমির বায়না · ওয়ারিশান · আইনি নোটিশ"),
      description: t(
        "Fill in basic fields to instantly generate editable House Rent Agreements, Land Baina Deeds, Warishan Applications, Consumer Complaints, Police GDs, and Legal Notices.",
        "সাধারণ তথ্য দিলেই কয়েক সেকেন্ডে তৈরি হয়ে যাবে বাসা ভাড়ার চুক্তিপত্র, জমির বায়না দলিল, ওয়ারিশান সনদ আবেদন, পুলিশ জিডি এবং আইনি নোটিশ।"
      ),
      icon: FileEdit,
      span: "lg:col-span-7"
    }
  ];

  const allCitizenTools = [
    {
      id: "document",
      title: t("Smart Contract & Risk Scanner", "চুক্তিপত্র ও ডকুমেন্ট স্ক্যানার"),
      meta: t("AI Trap Detection · Agreement Check", "দলিল ঝুঁকি যাচাই · এআই বিশ্লেষণ"),
      desc: t("Scan rental deeds, job letters, or land agreements to spot unfair clauses.", "ভাড়া চুক্তি, নিয়োগপত্র বা বায়না দলিলের গোপন ঝুঁকি ও ভুল সনাক্ত করুন।"),
      icon: ClipboardCheck
    },
    {
      id: "govt_directory",
      title: t("Official Bangladesh Govt Portals", "সরকারি অফিসিয়াল সেবা ডিরেক্টরি"),
      meta: t("NID · e-Passport · BRTA · e-Porchia", "এনআইডি · ই-পাসপোর্ট · বিআরটিএ · শিক্ষা"),
      desc: t("Verified direct links for BRTA, NID, e-Passport, BDRIS, NBR, and Land portals.", "বিআরটিএ, পাসপোর্ট, এনআইডি, জন্ম নিবন্ধন ও শিক্ষা বোর্ডের ভেরিফাইড লিংক।"),
      icon: Building2
    },
    {
      id: "guides",
      title: t("Step-by-Step Citizen Guides", "নাগরিক আবেদন ও সেবা নির্দেশিকা"),
      meta: t("Fees · Required Papers · Process", "সরকারি ফি · কাগজপত্র · আবেদন ধাপ"),
      desc: t("Check exact fees and required papers for e-TIN, RJSC, Trade License & Freelancer ID.", "ই-টিন, ট্রেড লাইসেন্স, ফ্রিল্যান্সার কর রেয়াত ও পাসপোর্ট সংশোধনের ধাপসমূহ।"),
      icon: Compass
    },
    {
      id: "cyber",
      title: t("Cyber Shield & Scam Checker", "সাইবার নিরাপত্তা ও স্ক্যাম শিল্ড"),
      meta: t("Phishing · MFS Fraud · Complaint Draft", "বিকাশ/নগদ প্রতারণা · হ্যাকিং সুরক্ষা"),
      desc: t("Verify suspicious links/messages and draft CID or Police Cyber Support complaints.", "সন্দেহজনক লিংক বা প্রতারণা যাচাই করুন এবং সাইবার অভিযোগ খসড়া তৈরি করুন।"),
      icon: ShieldCheck
    },
    {
      id: "grievance",
      title: t("Civic Grievance & e-GD Helper", "নাগরিক অভিযোগ ও ই-জিডি কেন্দ্র"),
      meta: t("Police e-GD · Consumer · Utility", "থানায় জিডি · এলাকায় অভিযোগ"),
      desc: t("Draft structured civic complaints and lost-item General Diaries smoothly.", "থানায় না গিয়েই হারানো জিনিসের জিডি এবং নাগরিক সমস্যার অভিযোগ তৈরি করুন।"),
      icon: Megaphone
    },
    {
      id: "health",
      title: t("Govt Healthcare & Medicine Guide", "সরকারি হাসপাতাল ও ফ্রি ওষুধ গাইড"),
      meta: t("Hospitals · OPD Tickets · 16263", "সরকারি চিকিৎসা · বিনামূল্যে ওষুধ"),
      desc: t("Hospital directories, OPD ticket rules, and government subsidized medicine access.", "সরকারি হাসপাতালের টিকিট নিয়ম, জরুরি সেবা ও ফ্রি ওষুধ পাওয়ার গাইড।"),
      icon: Heart
    },
    {
      id: "agri",
      title: t("Agriculture & SME Business Hub", "কৃষি সহায়তা ও ক্ষুদ্র উদ্যোক্তা হাব"),
      meta: t("Crop Leaf AI · Market Price · SME Loan", "ফসলের রোগ নির্ণয় · বাজারদর · কৃষি ঋণ"),
      desc: t("Detect crop diseases from leaf photos, check market prices, and explore SME loans.", "ফসলের পাতার ছবি দিয়ে রোগ নির্ণয়, বাজারদর ও উদ্যোক্তা ঋণের তথ্য দেখুন।"),
      icon: Sprout
    },
    {
      id: "locker",
      title: t("Local Digital Document Locker", "সুরক্ষিত ডিজিটাল ডকুমেন্ট লকার"),
      meta: t("Browser Storage · Zero Login Needed", "ব্রাউজার স্টোরেজ · লগইন ছাড়াই"),
      desc: t("Keep your generated drafts, tax sheets, and copies organized right in your browser.", "আপনার প্রয়োজনীয় দলিল ও ট্যাক্স কপি ব্রাউজারেই গুছিয়ে সংরক্ষণ করুন।"),
      icon: FolderLock
    },
    {
      id: "sos",
      title: t("Emergency 999 & GPS SOS", "জরুরি হেল্পলাইন ৯৯৯ ও জিপিএস এলার্ট"),
      meta: t("999 · 16263 · 109 · 16122", "পুলিশ · স্বাস্থ্য · নারী সহায়তা · ভূমি"),
      desc: t("Instant access to Bangladesh emergency numbers and live location SOS trigger.", "জাতীয় জরুরি সেবা ৯৯৯, স্বাস্থ্য বাতায়ন ও ভূমি হটলাইন ১৬১২২ এক ক্লিকে।"),
      icon: PhoneCall
    },
    {
      id: "tracker",
      title: t("Application Tracker & Reminders", "আবেদন ট্র্যাকার ও রিমাইন্ডার"),
      meta: t("Passport · NID · Licence · Follow-up", "পাসপোর্ট · এনআইডি · লাইসেন্স · ফলো-আপ"),
      desc: t("Track the status of your government applications and get follow-up reminders, privately in your browser.", "সরকারি আবেদনের অবস্থা ট্র্যাক করুন ও ফলো-আপ রিমাইন্ডার পান, সম্পূর্ণ আপনার ব্রাউজারেই।"),
      icon: ListChecks
    },
    {
      id: "open_data",
      title: t("Bangladesh Open Data Statistics", "এক নজরে বাংলাদেশ: ওপেন ডেটা"),
      meta: t("Population · GDP · Inflation · Literacy", "জনসংখ্যা · জিডিপি · মূল্যস্ফীতি · সাক্ষরতা"),
      desc: t("Latest official national statistics from public open data, updated automatically every day.", "পাবলিক ওপেন ডেটা থেকে সর্বশেষ সরকারি জাতীয় পরিসংখ্যান, প্রতিদিন স্বয়ংক্রিয়ভাবে হালনাগাদ।"),
      icon: BarChart3
    },
    {
      id: "about",
      title: t("About Joy Dutta & Modern Innovix", "আমাদের সম্পর্কে (জয় দত্ত · Modern Innovix)"),
      meta: t("1.5–2 Year Mind Map · Why Use · FAQ", "১.৫–২ বছরের মাইন্ড ম্যাপ · FAQ"),
      desc: t("Explore the 1.5–2 year engineering mind map, founder story, why citizens trust this platform & FAQ.", "জয় দত্ত ও মডার্ন ইনোভিক্স-এর পরিচিতি, দেড়-দুই বছরের পরিশ্রমের মাইন্ড ম্যাপ ও FAQ দেখুন।"),
      icon: Compass
    }
  ];

  return (
    <div className="space-y-10 text-left max-w-7xl mx-auto pb-12">
      {/* SECTION 1: FLAGSHIP CAPABILITIES BENTO GRID */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#006A4E]">
              {t("Assalamu Alaikum & Nomoshkar! · Core Citizen & Business Solutions", "আসসালামু আলাইকুম ও নমস্কার! · প্রধান নাগরিক ও ব্যবসায়িক সমাধানসমূহ")}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t("What You Can Do Right Now — Without Login", "এই ওয়েবসাইট থেকে সরাসরি যে সকল সুবিধা পাবেন")}
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {t("Click any card to open instantly", "যেকোনো কার্ডে ক্লিক করে সরাসরি ব্যবহার শুরু করুন")}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {flagshipSuites.map((suite) => {
            const Icon = suite.icon;
            return (
              <button
                key={suite.id}
                type="button"
                onClick={() => onNavigate(suite.id)}
                className={`${suite.span} bg-white border border-slate-200 hover:border-[#006A4E] rounded-2xl p-6 sm:p-7 text-left sn-card cursor-pointer flex flex-col justify-between group`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="sn-card-icon w-11 h-11 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500">{suite.meta}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-300 tabular-nums">{suite.number}</span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 group-hover:text-[#006A4E] transition-colors">
                      {suite.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{suite.description}</p>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#006A4E]">
                  <span>{t("Open Tool Directly", "সরাসরি চালু করুন")}</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: ALL INTERACTIVE CITIZEN SERVICES DIRECTORY */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#006A4E]">
            {t("Assalamu Alaikum & Nomoshkar! · Complete Service Suite", "আসসালামু আলাইকুম ও নমস্কার! · সম্পূর্ণ স্মার্ট নাগরিক সেবাসমূহ")}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("Everyday Digital Tools, Official Portals & AI Assistance", "দৈনন্দিন ডিজিটাল টুলস, সরকারি পোর্টাল ও জরুরি সহায়তা")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allCitizenTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className="bg-white border border-slate-200 hover:border-[#006A4E] rounded-2xl p-5 text-left sn-card cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="sn-card-icon w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-emerald-50 text-[#006A4E] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-500 truncate">{tool.meta}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#006A4E] transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
                  </div>
                </div>

                <div className="pt-3.5 mt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#006A4E]">
                  <span>{t("Use Now", "ব্যবহার করুন")}</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: HOW TO USE IN 3 SIMPLE STEPS + PUBLIC NOTICE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <p className="text-xs font-semibold text-[#006A4E]">
            {t("Assalamu Alaikum & Nomoshkar! · Quick Onboarding", "আসসালামু আলাইকুম ও নমস্কার! · সহজ নির্দেশিকা")}
          </p>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {t("3 Simple Steps — Zero Registration Needed", "ব্যবহারের ৩টি সহজ ধাপ — কোনো লগইন লাগবে না")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: "01",
                title: t("Choose Your Need", "প্রয়োজনীয় সেবা বাছুন"),
                desc: t(
                  "Click Land, BD Law, Tax Return, or Document Drafter directly from the homepage.",
                  "হোমপেজ থেকেই জমি, আইন, ট্যাক্স রিটার্ন বা দলিল খসড়ায় সরাসরি প্রবেশ করুন।"
                )
              },
              {
                num: "02",
                title: t("Enter Simple Info", "সাধারণ তথ্য দিন"),
                desc: t(
                  "Fill in amounts, upload documents, or ask your question in Bengali or English.",
                  "জমির পরিমাণ, আয়ের তথ্য বা আপনার প্রশ্নটি সহজ বাংলা বা ইংরেজিতে লিখুন।"
                )
              },
              {
                num: "03",
                title: t("Get Instant Solution", "তাৎক্ষণিক ফলাফল নিন"),
                desc: t(
                  "Download reports, legal drafts, exact tax figures, or verified govt portal links.",
                  "সাথে সাথেই দলিলের খসড়া, ফরায়েজ বণ্টন, ট্যাক্স হিসাব ও সরকারি পোর্টাল পান।"
                )
              }
            ].map((step) => (
              <div key={step.num} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                <span className="text-xs font-bold text-[#006A4E] tabular-nums">{step.num}.</span>
                <h4 className="text-sm font-bold text-slate-900">{step.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <Volume2 className="w-4 h-4" />
              <span>{t("2026 Citizen Bulletin", "২০২৬ নাগরিক গুরুত্বপূর্ণ তথ্য")}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {t("Online e-Return & e-Namjari Mandatory", "অনলাইন ই-রিটার্ন ও ই-নামজারি সচেতনতা")}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t(
                "Submit Income Tax e-Return online at etaxnbr.gov.bd for instant PSR acknowledgment, and verify land Khatians digitally before any property transaction.",
                "সরকারি সেবা ও ব্যাংক কাজের জন্য অনলাইন ই-রিটার্ন (etaxnbr.gov.bd) দাখিল করুন এবং জমি কেনার আগে অবশ্যই বিএস/আরএস খতিয়ান ও নামজারি অনলাইনে যাচাই করুন।"
              )}
            </p>
          </div>
          <button
            onClick={() => onNavigate("tax")}
            className="w-full py-2.5 px-4 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
          >
            {t("Check Your Tax Eligibility Now", "এখনই আপনার ট্যাক্স যাচাই করুন")}
          </button>
        </div>
      </section>
    </div>
  );
}
