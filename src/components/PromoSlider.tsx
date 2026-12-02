import React, { useState, useEffect } from "react";
import { 
  Gavel, 
  Building2, 
  Phone, 
  ShieldAlert, 
  Sprout, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Scale,
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Sliders,
  Sparkle
} from "lucide-react";

interface CategorySlide {
  id: string;
  tabId: string;
  icon: React.ReactNode;
  titleBn: string;
  titleEn: string;
  taglineBn: string;
  taglineEn: string;
  gradient: string;
  accentColor: string;
  demoBadge: string;
  steps: {
    num: string;
    textBn: string;
    textEn: string;
  }[];
}

export default function PromoSlider({ onNavigate }: { onNavigate?: (tabId: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoplay, setIsAutoplay] = useState(true);

  // Core 6 categories config
  const CATEGORIES: CategorySlide[] = [
    {
      id: "legal",
      tabId: "guides",
      icon: <Gavel className="w-6 h-6 text-emerald-400" />,
      titleBn: "🏛️ নাগরিক ও আইনি সেবা AI",
      titleEn: "Civic & Legal AI Guide",
      taglineBn: "কঠিন সরকারি আইন ও সংবিধান পানির মতো সহজ বাংলায় বুঝুন",
      taglineEn: "Demystifying complex Bangladeshi laws and civic regulations in clear speech",
      gradient: "from-emerald-950/75 via-teal-950/40 to-slate-950/90",
      accentColor: "#00FF9D",
      demoBadge: "আইনি ধারা অ্যানালাইজার ডেমো",
      steps: [
        { num: "০১", textBn: "যেকোনো আইনি প্রশ্ন লিখুন বা মুখে বলুন", textEn: "Type or speak any civic legal query" },
        { num: "০২", textBn: "এআই মুহূর্তেই মূল আইনের ধারা বের করবে", textEn: "AI fetches original gazette sections instantly" },
        { num: "০৩", textBn: "সহজ বাংলা সারাংশ এবং ই-জিডি নির্দেশিকা নিন", textEn: "Get plain explanation and e-GD draft" }
      ]
    },
    {
      id: "tax",
      tabId: "tax",
      icon: <Building2 className="w-6 h-6 text-cyan-400" />,
      titleBn: "💼 বিজনেস, ভ্যাট ও ট্যাক্স Hub",
      titleEn: "Business & Tax Hub",
      taglineBn: "নতুন ইনকাম ট্যাক্স আইন অনুযায়ী লাইভ রিবেট ও কর প্রাক্কলন",
      taglineEn: "Sleek calculator matching NBR rules with income exemptions",
      gradient: "from-cyan-950/75 via-blue-950/40 to-slate-950/90",
      accentColor: "#00E5FF",
      demoBadge: "ট্যাক্স ক্যালকুলেটর ডেমো",
      steps: [
        { num: "০১", textBn: "আপনার বাৎসরিক মোট উপার্জন উল্লেখ করুন", textEn: "Specify your annual taxable income" },
        { num: "০২", textBn: "রেমিট্যান্স বা অন্যান্য কর রেয়াত যোগ করুন", textEn: "Add eligible investments & tax rebates" },
        { num: "০৩", textBn: "মুহূর্তেই আপনার প্রযোজ্য আয়কর হিসাব নিন", textEn: "Instantly view NBR compliant taxes" }
      ]
    },
    {
      id: "sos",
      tabId: "health",
      icon: <AlertTriangle className="w-6 h-6 text-rose-400 animate-pulse" />,
      titleBn: "🚨 ৯৯৯ ও স্মার্ট ইমার্জেন্সি SOS",
      titleEn: "999 & Smart Emergency SOS",
      taglineBn: "এক ক্লিকে আপনার জিপিএস অবস্থান ৩ স্বজনকে প্রচার করুন",
      taglineEn: "Instant GPS location sharing & nearby government hospital guides",
      gradient: "from-rose-950/70 via-red-950/45 to-slate-950/90",
      accentColor: "#FF2A4B",
      demoBadge: "লাইভ ৯৯৯ ট্র্যাকার ডেমো",
      steps: [
        { num: "০১", textBn: "বিপদের মুহূর্তে SOS বাটনে প্রেস করুন", textEn: "Tap SOS button during critical emergencies" },
        { num: "০২", textBn: "এআই তাৎক্ষণিক ৩টি নম্বরে লাইভ জিপিএস দেবে", textEn: "Broadcasting exact location to trusted contacts" },
        { num: "০৩", textBn: "নিকটস্থ থানা ও সরকারি হাসপাতালের তথ্য দেখুন", textEn: "See nearest emergency aid stations" }
      ]
    },
    {
      id: "cyber",
      tabId: "cyber",
      icon: <ShieldAlert className="w-6 h-6 text-indigo-400" />,
      titleBn: "🛡️ সাইবার স্ক্যাম ও ফিশিং শিল্ড",
      titleEn: "Cyber Security & Phishing Shield",
      taglineBn: "প্রতারণামূলক এসএমএস ও ভুয়া ব্যাংকিং ওয়েবসাইট শনাক্তকারী",
      taglineEn: "AI analysis of phishing links and financial fraud SMS warning triggers",
      gradient: "from-indigo-950/75 via-purple-950/40 to-slate-950/90",
      accentColor: "#818CF8",
      demoBadge: "লিংক স্ক্যানার এআই ডেমো",
      steps: [
        { num: "০১", textBn: "সন্দেহজনক কোনো মেসেজ বা লিংক পেস্ট করুন", textEn: "Paste suspicious SMS texts or bank links" },
        { num: "০২", textBn: "এআই লিংকটির ক্লোন ডিজাইন ও সার্ভার খুঁজবে", textEn: "AI parses host name, domain age & layout" },
        { num: "০৩", textBn: "ঝুঁকিপূর্ণ হলে লাল সতর্কবার্তা ও রিকভারি নিন", textEn: "Shows flash danger warning if blackmailed" }
      ]
    },
    {
      id: "agri",
      tabId: "agri",
      icon: <Sprout className="w-6 h-6 text-emerald-400" />,
      titleBn: "🌾 এআই ফসল চিকিৎসক ও কৃষি হাব",
      titleEn: "AI Crop Health Doctor",
      taglineBn: "আক্রান্ত ধানের পাতার ছবি তুলে রোগ শনাক্ত ও সরকারি চিকিৎসা",
      taglineEn: "Upload crop leaves to instantly diagnose pests and check wholesale prices",
      gradient: "from-emerald-950/80 via-green-950/45 to-slate-950/90",
      accentColor: "#10B981",
      demoBadge: "ফসল পাতার লেজার স্ক্যান ডেমো",
      steps: [
        { num: "০১", textBn: "আক্রান্ত গাছের পাতার একটি ছবি তুলুন", textEn: "Snap a photo of the damaged crop leaf" },
        { num: "০২", textBn: "এআই লেজার স্ক্যান করে রোগটি চিহ্নিত করবে", textEn: "AI performs real-time visual analysis" },
        { num: "০৩", textBn: "উপযুক্ত কীটনাশক ও নিকটস্থ কৃষি অফিসারের তথ্য", textEn: "Get perfect pesticide cures instantly" }
      ]
    },
    {
      id: "document",
      tabId: "document",
      icon: <FileText className="w-6 h-6 text-amber-400" />,
      titleBn: "📄 স্মার্ট চুক্তিপত্র ও আইনি দলিল রিডার",
      titleEn: "Smart Lease & Contract Analyzer",
      taglineBn: "বাসা ভাড়া বা চাকরি নিয়োগপত্রের ফাঁদ এআই দিয়ে শনাক্ত করুন",
      taglineEn: "AI clause scanning highlights unfair penalties in agreement templates",
      gradient: "from-amber-950/70 via-orange-950/40 to-slate-950/90",
      accentColor: "#F59E0B",
      demoBadge: "আইনি ফাঁদ ডিটেক্টর ডেমো",
      steps: [
        { num: "০১", textBn: "ভাড়া বা চাকরির যেকোনো চুক্তিপত্র আপলোড করুন", textEn: "Upload or drag agreement PDF / Photo" },
        { num: "০২", textBn: "এআই গোপন শর্ত ও অতিরিক্ত জরিমানা চিহ্নিত করবে", textEn: "AI reads legal clauses for unfair biases" },
        { num: "০৩", textBn: "ঝুঁকিপূর্ণ লাইনগুলো লাল রঙের সতর্কতায় দেখুন", textEn: "Check red highlighted risky elements" }
      ]
    }
  ];

  // Auto sliding logic - change slide every 10 seconds unless hovered
  useEffect(() => {
    if (!isAutoplay) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CATEGORIES.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [isAutoplay]);

  const handleNext = () => {
    setIsAutoplay(false);
    setActiveIndex((prev) => (prev + 1) % CATEGORIES.length);
  };

  const handlePrev = () => {
    setIsAutoplay(false);
    setActiveIndex((prev) => (prev - 1 + CATEGORIES.length) % CATEGORIES.length);
  };

  // 1. Interactive Demo States for each slide
  // Slide 1: Legal Simplifier
  const [selectedLegalIssue, setSelectedLegalIssue] = useState("traffic");
  // Slide 2: Dynamic Tax Calculator
  const [demoIncome, setDemoIncome] = useState(480000);
  // Slide 3: Emergency SOS Siren Trigger
  const [sosActive, setSosActive] = useState(false);
  const [sosTimer, setSosTimer] = useState(3);
  // Slide 4: Cyber Scam Phishing link simulator
  const [phishingUrl, setPhishingUrl] = useState("https://bkash-login-bonus500.tk");
  const [phishingScanning, setPhishingScanning] = useState(false);
  const [phishingResult, setPhishingResult] = useState<"safe" | "danger" | null>(null);
  // Slide 5: Leaf laser scan simulator
  const [leafScanning, setLeafScanning] = useState(false);
  const [leafResult, setLeafResult] = useState<string | null>(null);
  // Slide 6: Lease Analyzer highlight selector
  const [selectedClauseRisk, setSelectedClauseRisk] = useState<string | null>("clauseA");

  // SOS Countdown logic
  useEffect(() => {
    let interval: any;
    if (sosActive && sosTimer > 0) {
      interval = setInterval(() => {
        setSosTimer(prev => prev - 1);
      }, 1000);
    } else if (sosTimer === 0) {
      // triggered!
    }
    return () => clearInterval(interval);
  }, [sosActive, sosTimer]);

  const handleResetSos = () => {
    setSosActive(false);
    setSosTimer(3);
  };

  const handleScanPhishing = () => {
    setPhishingScanning(true);
    setPhishingResult(null);
    setTimeout(() => {
      setPhishingScanning(false);
      if (phishingUrl.includes("bonus") || phishingUrl.includes("tk") || phishingUrl.includes("free")) {
        setPhishingResult("danger");
      } else {
        setPhishingResult("safe");
      }
    }, 1500);
  };

  const handleLeafScan = () => {
    setLeafScanning(true);
    setLeafResult(null);
    setTimeout(() => {
      setLeafScanning(false);
      setLeafResult("ধানের ব্লাস্ট রোগ (Blast Disease)");
    }, 2000);
  };

  const current = CATEGORIES[activeIndex];

  return (
    <section className="relative py-2 w-full max-w-5xl mx-auto">
      
      {/* Crisp White Card Container */}
      <div 
        className="relative rounded-2xl md:rounded-3xl border border-slate-200/90 bg-white p-5 md:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-500"
        onMouseEnter={() => setIsAutoplay(false)}
        onMouseLeave={() => setIsAutoplay(true)}
      >

        {/* Header Controls: Section Name & Clean Arrow Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 text-[10px] font-black px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#006A4E] mb-1.5 uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#006A4E]" />
              <span>ইন্টারেক্টিভ ফিচার ডেমোস্ট্রেশন</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900">
              স্মার্ট নাগরিক সেবা মডিউল গাইড (Feature Preview)
            </h2>
          </div>

          {/* Navigation controls */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition hover:scale-105 cursor-pointer shadow-3xs"
              title="পূর্ববর্তী স্লাইড"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-extrabold text-slate-600 px-2 tracking-wider">
              ০{activeIndex + 1} / ০{CATEGORIES.length}
            </span>
            <button
              onClick={handleNext}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition hover:scale-105 cursor-pointer shadow-3xs"
              title="পরবর্তী স্লাইড"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slide Content Grid: Left Info Column & Right Interactive Mockup Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left Column: Category Descriptions & Usage Guide Steps (6/12 cols) */}
          <div className="lg:col-span-6 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shadow-3xs shrink-0">
                {current.icon}
              </div>
              <div>
                <span className="text-[10px] font-black text-[#006A4E] uppercase tracking-widest block">
                  {current.demoBadge}
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                  {current.titleBn}
                </h3>
              </div>
            </div>

            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-semibold">
              {current.taglineBn}
            </p>

            {/* 3 Step Usage Cards */}
            <div className="space-y-2 pt-1">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                সহজে ব্যবহারের ৩টি সহজ ধাপ:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {current.steps.map((step, idx) => (
                  <div 
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition space-y-1 text-left"
                  >
                    <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-100 text-[#006A4E]">
                      {step.num}
                    </span>
                    <p className="text-[10px] text-slate-600 font-bold leading-normal pt-1">
                      {step.textBn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Start Service CTA */}
            <div className="pt-2">
              <button 
                onClick={() => onNavigate?.(current.tabId)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-white bg-[#006A4E] hover:bg-emerald-800 transition shadow-sm hover:shadow-md cursor-pointer text-xs active:scale-98"
              >
                <span>সরাসরি এই সার্ভিসটি শুরু করুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Simulation Widget (6/12 cols) */}
          <div className="lg:col-span-6 relative">
            
            {/* Widget Card Wrap */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              
              {/* Interactive Slide 1: Legal AI Simplifier Simulation */}
              {current.id === "legal" && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-left text-slate-800 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[#006A4E] font-black flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-[#006A4E]" />
                      এআই আইনি ধারা সিমুলেটর
                    </span>
                    <span className="text-[9px] bg-emerald-100 text-[#006A4E] px-2 py-0.5 rounded-md font-mono font-bold">
                      Interactive Legal Code
                    </span>
                  </div>

                  {/* Legal Options */}
                  <div className="grid grid-cols-3 gap-1.5 shrink-0">
                    {[
                      { id: "traffic", label: "🚦 ট্রাফিক আইন" },
                      { id: "land", label: "📜 খতিয়ান আইন" },
                      { id: "nid", label: "🪪 এনআইডি বিধি" }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedLegalIssue(opt.id)}
                        className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold text-center cursor-pointer transition-colors ${
                          selectedLegalIssue === opt.id 
                            ? "bg-emerald-50 border-[#006A4E] text-[#006A4E] font-black shadow-3xs" 
                            : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* AI Output preview */}
                  <div className="bg-white border border-slate-200 p-3 rounded-lg flex-1 flex flex-col justify-center space-y-1 min-h-[90px] shadow-3xs animate-fade-in">
                    {selectedLegalIssue === "traffic" && (
                      <>
                        <h4 className="text-[10px] font-black text-[#006A4E] uppercase tracking-wide">সড়ক পরিবহন আইন ২০১৮ (ধারা ১৩৭)</h4>
                        <p className="text-[11px] leading-relaxed text-slate-700">
                          মোটরসাইকেলে চালক ছাড়া অতিরিক্ত ১জন বসলে বা হেলমেট না থাকলে জরিমানা <span className="text-amber-600 font-black">৳১,০০০</span>। ৩ মাসের ড্রাইভিং লাইসেন্স বাজেয়াপ্ত।
                        </p>
                      </>
                    )}
                    {selectedLegalIssue === "land" && (
                      <>
                        <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-wide">উত্তরাধিকার বন্টন ও ই-পর্চা নিয়ম</h4>
                        <p className="text-[11px] leading-relaxed text-slate-700">
                          মুসলিম উত্তরাধিকার আইনানুযায়ী পুত্র সন্তান কন্যা সন্তানের দ্বিগুণ অংশ পাবেন। পর্চা বা খতিয়ান আবেদনের জন্য সরকারি নির্দিষ্ট ফি <span className="text-[#006A4E] font-black">৳৪০</span>।
                        </p>
                      </>
                    )}
                    {selectedLegalIssue === "nid" && (
                      <>
                        <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-wide">জাতীয় পরিচয়পত্র সংশোধন বিধি</h4>
                        <p className="text-[11px] leading-relaxed text-slate-700">
                          'ক' ক্যাটাগরির সাধারণ সংশোধন (নাম/বয়স) অনলাইনে <span className="text-[#006A4E] font-black">৳২৩০</span> ফি দিয়ে সম্পন্ন করা যায়। প্রয়োজনীয় দলিল: এসএসসি সার্টিফিকেট বা পাসপোর্ট।
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Interactive Slide 2: Slider-Based Tax Rebate Calculator Mockup */}
              {current.id === "tax" && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-left text-slate-800 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[#006A4E] font-black flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-[#006A4E]" />
                      লাইভ আয়কর প্রাক্কলন ডেমো
                    </span>
                    <span className="text-[9px] bg-emerald-100 text-[#006A4E] px-2 py-0.5 rounded-md font-mono font-bold">
                      Real-time Slabs
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-slate-700">
                      <span>আপনার বাৎসরিক আয়:</span>
                      <span className="text-[#006A4E] font-mono font-black">৳ {demoIncome.toLocaleString("bn-BD")}</span>
                    </div>
                    {/* Range Slider */}
                    <input 
                      type="range"
                      min={300000}
                      max={1200000}
                      step={50000}
                      value={demoIncome}
                      onChange={(e) => setDemoIncome(Number(e.target.value))}
                      className="w-full accent-[#006A4E] cursor-pointer h-2 bg-slate-200 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Calculations breakdown dynamically computed */}
                  <div className="bg-white border border-slate-200 p-2.5 rounded-lg space-y-1 shadow-3xs">
                    <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                      <span>ট্যাক্স স্ল্যাব (Tax Slab):</span>
                      <span className="text-slate-800 font-mono font-bold">
                        {demoIncome <= 350000 ? "০% করমুক্ত সীমা" : demoIncome <= 450000 ? "৫% প্রথম কর ধাপ" : "১০% দ্বিতীয় কর ধাপ"}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                      <span>কর রিবেট / ছাড়:</span>
                      <span className="text-[#006A4E] font-mono font-bold">- ৳ {(demoIncome * 0.03).toLocaleString("bn-BD")}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-900 font-extrabold border-t border-slate-100 pt-1.5">
                      <span>মোট প্রদেয় আয়কর:</span>
                      <span className="text-[#006A4E] font-mono font-black">
                        ৳ {Math.max(0, Math.round((demoIncome - 350000) * 0.05 - (demoIncome * 0.03))).toLocaleString("bn-BD")}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Slide 3: Emergency Red SOS Demo */}
              {current.id === "sos" && (
                <div className={`bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-center text-slate-800 min-h-[220px] flex flex-col justify-between transition-colors duration-300 ${
                  sosActive && sosTimer === 0 ? "bg-rose-50 border-rose-200" : ""
                }`}>
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-left shrink-0">
                    <span className="text-rose-600 font-black flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      লাইভ ৯৯৯ ও জিপিএস এলার্ট
                    </span>
                    <span className="text-[9px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-md font-mono font-bold">
                      GPS Transmitter
                    </span>
                  </div>

                  {/* Main Interaction Area */}
                  <div className="flex-1 flex flex-col justify-center items-center py-2">
                    {!sosActive ? (
                      <button
                        onClick={() => {
                          setSosActive(true);
                          setSosTimer(3);
                        }}
                        className="w-16 h-16 rounded-full bg-rose-600 text-white flex flex-col items-center justify-center font-black text-xs shadow-md hover:bg-rose-700 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                      >
                        <span>SOS</span>
                        <span className="text-[8px] opacity-90 font-normal">প্রেস করুন</span>
                      </button>
                    ) : sosTimer > 0 ? (
                      <div className="space-y-1.5 animate-pulse">
                        <p className="text-[10px] text-rose-600 font-black uppercase tracking-widest">🚨 লাইভ জিপিএস সংযোগ হচ্ছে...</p>
                        <h3 className="text-2xl font-black text-slate-900 font-mono">{sosTimer}s</h3>
                        <button onClick={handleResetSos} className="text-[9px] text-slate-500 hover:text-slate-800 transition-colors cursor-pointer">বাতিল করুন</button>
                      </div>
                    ) : (
                      <div className="space-y-1 text-left bg-white p-3 rounded-xl border border-rose-200 max-w-sm w-full shadow-3xs animate-fade-in">
                        <div className="flex items-center gap-1.5 text-rose-600 font-bold text-[10px]">
                          <MapPin className="w-3.5 h-3.5 text-rose-600" />
                          <span>৩ স্বজনকে জিপিএস পাঠানো হয়েছে!</span>
                        </div>
                        <p className="text-[10px] text-slate-600 leading-normal font-mono">
                          স্থান: ঢাকা মেডিকেল আউটডোর<br/>
                          GPS: 23.8103, 90.4125
                        </p>
                        <button onClick={handleResetSos} className="text-[10px] text-rose-600 hover:text-rose-700 font-black block mt-1 cursor-pointer">রিসেট ডেমো ↺</button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Interactive Slide 4: Real-time Cyber Scam URL Scanner Demo */}
              {current.id === "cyber" && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-left text-slate-800 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-indigo-600 font-black flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-indigo-600" />
                      এআই ফিশিং ও স্ক্যাম ডিটেক্টর
                    </span>
                    <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-mono font-bold">
                      Fuzzy Parser
                    </span>
                  </div>

                  {/* Input Box and Preset buttons */}
                  <div className="space-y-2">
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => {
                          setPhishingUrl("https://bkash-login-bonus500.tk");
                          setPhishingResult(null);
                        }}
                        className="text-[9px] font-black bg-white border border-slate-200 px-2 py-1 rounded text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        ১. ফেক লিংক
                      </button>
                      <button 
                        onClick={() => {
                          setPhishingUrl("https://www.bkash.com");
                          setPhishingResult(null);
                        }}
                        className="text-[9px] font-black bg-white border border-slate-200 px-2 py-1 rounded text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        ২. রিয়েল সাইট
                      </button>
                    </div>

                    <div className="flex gap-1.5 bg-white rounded-lg p-1.5 border border-slate-200">
                      <input 
                        type="text"
                        value={phishingUrl}
                        onChange={(e) => {
                          setPhishingUrl(e.target.value);
                          setPhishingResult(null);
                        }}
                        className="flex-1 bg-transparent border-none outline-none font-mono text-[10px] text-slate-800"
                        placeholder="লিংকটি এখানে দিন..."
                      />
                      <button
                        onClick={handleScanPhishing}
                        disabled={phishingScanning}
                        className="bg-indigo-600 text-white px-2.5 py-1 rounded-md text-[9px] font-black hover:bg-indigo-700 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        {phishingScanning ? "স্ক্যান হচ্ছে..." : "স্ক্যান"}
                      </button>
                    </div>
                  </div>

                  {/* Scan results */}
                  <div className="bg-white border border-slate-200 p-2.5 rounded-lg flex-1 flex flex-col justify-center text-center shadow-3xs">
                    {phishingScanning && (
                      <div className="space-y-1.5">
                        <div className="h-1 bg-indigo-500 w-full rounded animate-pulse" />
                        <p className="text-[10px] text-slate-500">এআই ডোমেইন ও নিরাপত্তা স্ক্যান করছে...</p>
                      </div>
                    )}
                    
                    {!phishingScanning && phishingResult === "danger" && (
                      <div className="text-left space-y-1 animate-fade-in">
                        <p className="text-[10px] text-rose-600 font-black uppercase flex items-center gap-1">
                          🚨 মারাত্মক ফিশিং লিঙ্ক (Clone Site Detected!)
                        </p>
                        <p className="text-[10px] text-slate-600 leading-normal">
                          ঝুঁকি: ১. অফিশিয়াল সাইট নয়। ২. ওটিপি/পিন হাতানোর ফাঁদ।
                        </p>
                      </div>
                    )}

                    {!phishingScanning && phishingResult === "safe" && (
                      <div className="text-left space-y-1 animate-fade-in">
                        <p className="text-[10px] text-[#006A4E] font-black uppercase flex items-center gap-1">
                          ✓ সম্পূর্ণ নিরাপদ অফিশিয়াল ওয়েবসাইট
                        </p>
                        <p className="text-[10px] text-slate-500">
                          যাচাইকৃত: এটি ভেরিফাইড অফিশিয়াল ডোমেইন।
                        </p>
                      </div>
                    )}

                    {!phishingScanning && phishingResult === null && (
                      <p className="text-[10px] text-slate-400 italic">উপরে যেকোনো লিংকে ক্লিক করে 'স্ক্যান' বাটনে প্রেস করুন।</p>
                    )}
                  </div>
                </div>
              )}

              {/* Interactive Slide 5: Leaf Photo Diagnose Leaf */}
              {current.id === "agri" && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-left text-slate-800 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-[#006A4E] font-black flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-[#006A4E]" />
                      এআই ফসল চিকিৎসক ও রোগ নির্ণয়
                    </span>
                    <span className="text-[9px] bg-emerald-100 text-[#006A4E] px-2 py-0.5 rounded-md font-mono font-bold">
                      Image Scanner
                    </span>
                  </div>

                  {/* Leaf Picture simulation */}
                  <div className="relative h-20 bg-emerald-50 border border-emerald-200 rounded-xl overflow-hidden flex items-center justify-center">
                    <div className="text-center text-slate-600 space-y-1 flex flex-col items-center">
                      <Sprout className="w-6 h-6 text-[#006A4E]" />
                      <span className="text-[10px] font-bold text-slate-700">আক্রান্ত ধানের পাতার ফাইল (ব্লাস্ট রোগ ডেমো)</span>
                    </div>

                    {leafScanning && (
                      <div className="absolute inset-x-0 h-1 bg-[#006A4E] animate-[bounce_1.5s_infinite]" />
                    )}
                  </div>

                  {/* Diagnosing Trigger */}
                  <div className="flex items-center justify-between gap-3 shrink-0">
                    <button
                      onClick={handleLeafScan}
                      disabled={leafScanning}
                      className="bg-[#006A4E] text-white font-black px-4 py-1.5 rounded-lg text-[10px] hover:bg-emerald-800 transition-all cursor-pointer disabled:opacity-40"
                    >
                      {leafScanning ? "বিশ্লেষণ চলছে..." : "পাতা স্ক্যান করুন"}
                    </button>

                    <div className="flex-1 text-right bg-white p-2 rounded-lg border border-slate-200 min-h-[36px] flex items-center justify-end shadow-3xs">
                      {leafScanning ? (
                        <span className="text-[10px] text-slate-500 italic animate-pulse">পাতার ক্ষত বিশ্লেষণ চলছে...</span>
                      ) : leafResult ? (
                        <div className="text-left space-y-0.5 animate-fade-in">
                          <p className="text-[10px] text-[#006A4E] font-extrabold">{leafResult}</p>
                          <p className="text-[9px] text-slate-500">প্রতিকার: ট্রাইসাইক্ল্যাজল ওষুধ স্প্রে করুন।</p>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">স্ক্যান বাটনে চাপুন...</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Interactive Slide 6: Smart Document Risk Clause Highlight Simulator */}
              {current.id === "document" && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-3 font-semibold text-xs border border-slate-200 text-left text-slate-800 min-h-[220px] flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-amber-700 font-black flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-700" />
                      স্মার্ট চুক্তিপত্র ও দলিল রিডার
                    </span>
                    <span className="text-[9px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-mono font-bold">
                      Risk Highlighter
                    </span>
                  </div>

                  {/* Document clause template mockup */}
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5 shadow-3xs">
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">দোকান / বাসা ভাড়া চুক্তিপত্র (Lease Agreement):</p>
                    
                    <div className="space-y-1">
                      <div 
                        onClick={() => setSelectedClauseRisk("clauseA")}
                        className={`p-1.5 rounded cursor-pointer transition-colors ${
                          selectedClauseRisk === "clauseA" 
                            ? "bg-rose-50 border-l-3 border-rose-500 text-rose-900 font-bold" 
                            : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <p className="text-[9px] leading-tight font-mono">ধারা ৭: চুক্তি ভাঙিলে অগ্রিম সম্পূর্ণ ৩ লক্ষ টাকা সরাসরি বাজেয়াপ্ত হইবে।</p>
                      </div>

                      <div 
                        onClick={() => setSelectedClauseRisk("clauseB")}
                        className={`p-1.5 rounded cursor-pointer transition-colors ${
                          selectedClauseRisk === "clauseB" 
                            ? "bg-rose-50 border-l-3 border-rose-500 text-rose-900 font-bold" 
                            : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <p className="text-[9px] leading-tight font-mono">ধারা ৯: মালিকপক্ষ নোটিশ ছাড়াই যেকোনো সময় ভাড়াটিয়া উচ্ছেদ করতে পারিবে।</p>
                      </div>
                    </div>
                  </div>

                  {/* Risk analysis explanation */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 min-h-[50px] flex flex-col justify-center shadow-3xs">
                    {selectedClauseRisk === "clauseA" && (
                      <div className="space-y-0.5 animate-fade-in">
                        <p className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1">⚠️ ঝুঁকি: অসঙ্গত বাজেয়াপ্তকরণ শর্ত</p>
                        <p className="text-[9px] text-slate-600 leading-normal">আইনগতভাবে চুক্তি ভাঙার ক্ষেত্রে যুক্তিসঙ্গত ক্ষতিপূরণ প্রযোজ্য, সম্পূর্ণ ৩ লক্ষ টাকা জবরদস্তি বাজেয়াপ্ত করা অবৈধ ও ঝুঁকিপূর্ণ শর্ত।</p>
                      </div>
                    )}
                    {selectedClauseRisk === "clauseB" && (
                      <div className="space-y-0.5 animate-fade-in">
                        <p className="text-[10px] text-rose-600 font-extrabold flex items-center gap-1">⚠️ ঝুঁকি: বেআইনি উচ্ছেদ শর্ত</p>
                        <p className="text-[9px] text-slate-600 leading-normal">রেন্ট কন্ট্রোল আইন অনুযায়ী বাসা বা দোকান থেকে উচ্ছেদ করতে কমপক্ষে ২ মাসের লিখিত নোটিশ সরকারিভাবে বাধ্যতামূলক।</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Bottom Horizontal Slider Categories Selector Indicators (Thumbnail pill buttons) */}
        <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-3 sm:grid-cols-6 gap-2 shrink-0">
          {CATEGORIES.map((cat, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setIsAutoplay(false);
                  setActiveIndex(idx);
                }}
                className={`p-2 rounded-xl border transition-all text-left flex items-center gap-2 cursor-pointer ${
                  isActive 
                    ? "bg-emerald-50 border-[#006A4E] text-[#006A4E] shadow-2xs" 
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                  {cat.icon}
                </div>
                <span className="text-[10px] font-bold truncate">
                  {cat.titleBn.split(" ")[1] || cat.titleBn}
                </span>
              </button>
            );
          })}
        </div>

      </div>

    </section>
  );
}
