import React, { useState, useEffect } from "react";
import { 
  Building2, 
  ArrowRight, 
  Play, 
  MessageSquare, 
  Calculator, 
  PhoneCall, 
  ShieldAlert, 
  Sprout, 
  ClipboardCheck, 
  Mail, 
  Phone, 
  MapPin, 
  Facebook, 
  Linkedin, 
  Users, 
  Compass, 
  CheckCircle2,
  Sparkles,
  AlertCircle
} from "lucide-react";

interface LandingPageProps {
  onGoToAuth: () => void;
  branding?: any;
}

export default function LandingPage({ onGoToAuth, branding }: LandingPageProps) {
  const currentBranding = branding || {
    appName: "স্মার্ট নাগরিক ও বিজনেস সহায়ক",
    appSubtitle: "Smart Nagorik & Business Assistant",
    logoIcon: "Building2",
    primaryColor: "#006A4E",
  };

  const primaryColor = currentBranding.primaryColor || "#006A4E";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  // Contact Form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  // Video tutorial modal state
  const [showVideoModal, setShowVideoModal] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      setSubmitStatus("error");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus("success");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
      // Reset status after 5 seconds
      setTimeout(() => setSubmitStatus("idle"), 5000);
    }, 1200);
  };

  // 6 services data
  const services = [
    {
      title: "নাগরিক সেবা ও এআই গাইড",
      desc: "বাংলাদেশ সরকারের সব ধরনের সনদ, লাইসেন্স এবং সেবা পাওয়ার অফিশিয়াল ধাপ ও গাইডলাইন জানুন সেকেন্ডে।",
      icon: <Compass className="w-6 h-6 text-emerald-600" />,
      color: "border-emerald-100 bg-emerald-50/50"
    },
    {
      title: "ভ্যাট ও ট্যাক্স ক্যালকুলেটর",
      desc: "২০২৬ সালের নতুন কর নীতি অনুযায়ী নির্ভরযোগ্য আয়কর ও ভ্যাট হিসাব এবং স্বয়ংক্রিয় রিটার্ন ডকুমেন্ট খসড়া।",
      icon: <Calculator className="w-6 h-6 text-emerald-600" />,
      color: "border-emerald-100 bg-emerald-50/50"
    },
    {
      title: "লাইভ জিপিএস ও ইমার্জেন্সি SOS",
      desc: "যেকোনো বিপদে এক ক্লিকে নিজের বর্তমান জিপিএস লোকেশন সনাক্ত করে সরকারি হেল্পলাইন (৯৯৯) ও থানায় সংকেত পাঠান।",
      icon: <PhoneCall className="w-6 h-6 text-rose-600 animate-pulse" />,
      color: "border-rose-100 bg-rose-50/50"
    },
    {
      title: "সাইবার প্রটেকশন ও স্ক্যাম অ্যালার্ট",
      desc: "ডিজিটাল প্রতারণা ও স্ক্যাম থেকে বাঁচতে রিয়েল-টাইম এআই সুরক্ষা এবং আইনি অভিযোগ দায়েরের সুনির্দিষ্ট পরামর্শ।",
      icon: <ShieldAlert className="w-6 h-6 text-emerald-600" />,
      color: "border-emerald-100 bg-emerald-50/50"
    },
    {
      title: "কৃষি ও ক্ষুদ্র উদ্যোক্তা হাব",
      desc: "ফসল রক্ষা, রোগ নির্ণয়, ঋণ সুবিধা এবং স্টার্টআপ ট্রেড লাইসেন্স ও ব্যবসার বৈধ কাগজ তৈরির এআই মডিউল।",
      icon: <Sprout className="w-6 h-6 text-emerald-600" />,
      color: "border-emerald-100 bg-emerald-50/50"
    },
    {
      title: "স্মার্ট চুক্তি ও ডকুমেন্ট অ্যানালাইজার",
      desc: "ভাড়া চুক্তিপত্র থেকে জমি ক্রয়ের দলিল—যেকোনো নথির আইনি ত্রুটি বিশ্লেষণ এবং নির্ভুল খসড়া তৈরি করুন দ্রুত।",
      icon: <ClipboardCheck className="w-6 h-6 text-violet-600" />,
      color: "border-violet-100 bg-violet-50/50"
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans flex flex-col relative overflow-hidden">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-[#006A4E] rounded-xl flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-black tracking-tight text-[#006A4E] block">Smart Nagorik</span>
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 block -mt-1 uppercase tracking-wide">স্মার্ট নাগরিক ও বিজনেস</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-sm font-extrabold text-[#006A4E] hover:text-emerald-700 transition-colors">হোম</a>
            <a href="#features" className="text-sm font-bold text-slate-600 hover:text-[#006A4E] transition-colors">সেবাসমূহ</a>
            <a href="#about" className="text-sm font-bold text-slate-600 hover:text-[#006A4E] transition-colors">আমাদের কথা</a>
            <a href="#contact" className="text-sm font-bold text-slate-600 hover:text-[#006A4E] transition-colors">যোগাযোগ</a>
          </nav>

          {/* Action CTA Button */}
          <div>
            <button 
              onClick={onGoToAuth}
              className="px-4 py-2 sm:px-5 sm:py-2.5 bg-[#006A4E] hover:bg-emerald-800 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 active:scale-98"
            >
              <span>লগইন / প্ল্যাটফর্মে যান</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative pt-12 pb-20 md:py-28 bg-gradient-to-b from-white via-slate-50 to-[#F1F5F9] overflow-hidden text-left border-b border-slate-200/50">
        <div className="absolute inset-0 bg-[radial-gradient(45rem_40rem_at_top,rgba(0,106,78,0.04),transparent)]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-emerald-800 text-xs font-black">
                <Sparkles className="w-4 h-4 animate-pulse text-emerald-600" />
                <span>বাংলাদেশের প্রথম নাগরিক এআই প্ল্যাটফর্ম</span>
              </div>

              {/* Bold Bengali Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight tracking-tight">
                বাংলাদেশের প্রথম এআই চালিত <br className="hidden sm:inline" />
                <span className="text-[#006A4E]">আইনি, সরকারি ও নাগরিক</span> সহকারী।
              </h1>

              {/* Sub-Title */}
              <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed font-medium max-w-2xl">
                আইন, ভ্যাট-ট্যাক্স, সাইবার সুরক্ষা থেকে শুরু করে সরকারি সেবা—সবকিছুর সহজ সমাধান এখন এক জায়গায়। সেকেন্ডেই আপনার প্রয়োজনীয় নথির খসড়া তৈরি করুন এবং লাইভ এআই গাইডেন্স পান।
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <button 
                  onClick={onGoToAuth}
                  className="px-8 py-3.5 bg-[#006A4E] hover:bg-emerald-800 text-white font-extrabold rounded-xl text-sm shadow-lg hover:shadow-emerald-900/10 transition-all cursor-pointer text-center flex items-center justify-center gap-2 active:scale-98"
                >
                  <span>অ্যাপ ব্যবহার শুরু করুন</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
                
                <button 
                  onClick={() => setShowVideoModal(true)}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-[#006A4E] border border-slate-200 rounded-xl text-sm font-extrabold transition-all cursor-pointer text-center flex items-center justify-center gap-2 shadow-xs"
                >
                  <Play className="w-4.5 h-4.5 fill-current" />
                  <span>ভিডিও ডেমো দেখুন</span>
                </button>
              </div>

              {/* Stats/Quick Trust factors */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200 max-w-lg">
                <div>
                  <p className="text-lg sm:text-xl font-black text-[#006A4E]">১০০%</p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">সুরক্ষিত ক্লাউড লকার</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-black text-[#006A4E]">৩টি</p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">জরুরি হেল্পলাইন ইন্টিগ্রেশন</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-black text-[#006A4E]">বাংলা/English</p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">সম্পূর্ণ দ্বিভাষিক সাপোর্ট</p>
                </div>
              </div>

            </div>

            {/* Right Mockup Column */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-72 sm:w-80 h-[560px] bg-slate-900 rounded-[42px] p-3 shadow-2xl border-4 border-slate-700/80 ring-12 ring-slate-900/10 animate-fade-in">
                
                {/* Speaker & Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-32 bg-slate-900 rounded-b-2xl z-20 flex items-center justify-center">
                  <div className="w-12 h-1 bg-slate-800 rounded-full" />
                  <div className="w-2.5 h-2.5 bg-slate-800 rounded-full ml-3" />
                </div>

                {/* Inner Screen Preview */}
                <div className="w-full h-full bg-[#F1F5F9] rounded-[32px] overflow-hidden flex flex-col relative text-left">
                  
                  {/* Fake App Status Bar */}
                  <div className="h-9 bg-[#006A4E] pt-2 px-6 flex justify-between items-center text-white text-[9px] font-black tracking-widest z-10 select-none">
                    <span>12:26</span>
                    <div className="flex items-center gap-1.5">
                      <span>LTE</span>
                      <div className="w-4 h-2 bg-white rounded-2xs" />
                    </div>
                  </div>

                  {/* Fake App Header */}
                  <div className="bg-[#006A4E] text-white px-4 py-3.5 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center text-[#006A4E] text-[10px] font-black">
                        SN
                      </div>
                      <div>
                        <p className="text-[11px] font-black leading-none">স্মার্ট নাগরিক এআই</p>
                        <p className="text-[8px] opacity-80 leading-none mt-0.5">ডিজিটাল এআই হেল্পডেস্ক</p>
                      </div>
                    </div>
                  </div>

                  {/* Mock Chat Content Screen */}
                  <div className="flex-1 p-3 space-y-2.5 overflow-y-auto text-[10px] leading-relaxed">
                    <div className="bg-white border border-slate-200/50 rounded-2xl p-2.5 shadow-3xs max-w-[85%] text-left">
                      <p className="font-extrabold text-[#006A4E] text-[9px] mb-0.5">🤖 এআই সহকারী:</p>
                      আসসালামু আলাইকুম ও নমস্কার! আমি আপনার স্মার্ট নাগরিক এআই সহকারী। ভ্যাট-ট্যাক্স হিসাব, বাসা ভাড়া চুক্তি খসড়া বা যেকোনো লাইভ সরকারি নির্দেশিকা জানতে নিচে প্রশ্ন লিখুন।
                    </div>

                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-2.5 shadow-3xs max-w-[85%] ml-auto text-left">
                      <p className="font-extrabold text-slate-500 text-[9px] mb-0.5">👤 আপনি:</p>
                      বাসা ভাড়ার চুক্তির জন্য কী কী আইনি শর্তাবলী রাখা জরুরি?
                    </div>

                    <div className="bg-white border border-slate-200/50 rounded-2xl p-2.5 shadow-3xs max-w-[85%] text-left">
                      <p className="font-extrabold text-[#006A4E] text-[9px] mb-0.5">🤖 এআই সহকারী:</p>
                      বাসা ভাড়ার চুক্তিতে অবশ্যই ৩টি বিষয় অন্তর্ভুক্ত রাখা আবশ্যক:
                      <ol className="list-decimal pl-3 mt-1 space-y-0.5 font-semibold text-slate-600">
                        <li>অগ্রিম জামানত ও মাসিক ভাড়া পরিশোধের নির্দিষ্ট তারিখ।</li>
                        <li>চুক্তির মেয়াদ (সাধারণত ১১ মাস)।</li>
                        <li>পানি, বিদ্যুৎ ও ইউটিলিটি বিলের দায়িত্ব বণ্টন।</li>
                      </ol>
                    </div>
                  </div>

                  {/* Fake Chat Input Bar */}
                  <div className="p-2 bg-white border-t border-slate-200/60 flex items-center gap-2">
                    <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-[9px] font-bold text-slate-400 select-none">
                      প্রশ্ন এখানে লিখুন...
                    </div>
                    <div className="w-7 h-7 bg-[#006A4E] rounded-xl flex items-center justify-center text-white shadow-xs">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Interactive App Mockup Overlay button */}
                  <div className="absolute inset-0 bg-black/5 hover:bg-black/0 transition-colors flex items-center justify-center group cursor-pointer" onClick={onGoToAuth}>
                    <span className="bg-[#006A4E] text-white font-black text-[10px] px-3.5 py-2 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                      লাইভ ডেমো টেস্ট করুন →
                    </span>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURE SHOWCASE SECTION */}
      <section id="features" className="py-20 bg-white border-b border-slate-200/50 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              প্ল্যাটফর্মের প্রধান এআই সেবাসমূহ
            </h2>
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed font-semibold">
              নাগরিক জীবন ও ব্যবসা পরিচালনা সহজ করতে আমরা তৈরি করেছি অত্যন্ত নির্ভুল এবং নির্ভরযোগ্য কৃত্রিম বুদ্ধিমত্তা মডিউল।
            </p>
          </div>

          {/* 3-column feature grid (no nested cards!) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((srv, idx) => (
              <div 
                key={idx} 
                className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-[#006A4E] transition-all duration-300 flex flex-col justify-between hover:shadow-lg group text-left relative"
              >
                {/* Visual Accent Top Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-[#006A4E] rounded-t-2xl transition-colors" />

                <div className="space-y-4">
                  {/* Icon wrap */}
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                    {srv.icon}
                  </div>
                  
                  <h3 className="text-base font-black text-slate-800">{srv.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">{srv.desc}</p>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-100">
                  <button 
                    onClick={onGoToAuth}
                    className="inline-flex items-center gap-1 text-xs font-black text-[#006A4E] group-hover:text-emerald-800 transition-colors cursor-pointer"
                  >
                    <span>সেবাটি ব্যবহার করুন</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ABOUT US SECTION */}
      <section id="about" className="py-20 bg-slate-50 border-b border-slate-200/50 text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Narrative Column */}
            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                স্মার্ট বাংলাদেশ গঠনে এআই ভিত্তিক উদ্যোগ
              </h2>
              
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
                <strong>স্মার্ট নাগরিক ও বিজনেস সহায়ক</strong> প্ল্যাটফর্মটির ভিশন হলো বাংলাদেশের সাধারণ নাগরিকদের হাতের মুঠোয় বিশ্বমানের আইনি, সরকারি ও ব্যবসায়িক সুবিধা পৌঁছে দেওয়া। জটিল আইনের ভাষা বা সরকারি ফরম ফিলাপের কঠিন ধাপগুলো এআই মডিউলের মাধ্যমে অত্যন্ত সাধারণ ভাষায় (বাংলায়) উপস্থাপন করাই আমাদের মূল লক্ষ্য।
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex gap-3 items-start text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <span className="font-semibold text-slate-700">বাংলাদেশ সরকারের ভিশন ২০৪১ ও স্মার্ট সিটিজেন বিনির্মাণে সরাসরি অবদান।</span>
                </div>
                <div className="flex gap-3 items-start text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <span className="font-semibold text-slate-700">জটিল আইনি নথি, ডিড এবং ট্যাক্সেশনের শতভাগ নির্ভুল বাংলা এআই সামারি ও ড্রাফট।</span>
                </div>
                <div className="flex gap-3 items-start text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#006A4E] shrink-0 mt-0.5" />
                  <span className="font-semibold text-slate-700">সম্পূর্ণ নিরাপদ এবং এনক্রিপ্টেড ডিজিটাল লকার সিস্টেম, যা প্রাইভেসির সর্বোচ্চ নিশ্চয়তা দেয়।</span>
                </div>
              </div>
            </div>

            {/* Right Team Details Column (Founder/Team Profiles) */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                  <Users className="w-5 h-5 text-[#006A4E]" />
                  <span className="text-xs font-black text-[#006A4E] uppercase tracking-widest">উদ্যোক্তা ও প্রতিষ্ঠাতা পরিচিতি</span>
                </div>

                <div className="space-y-6">
                  {/* Founder Profile 1 */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#006A4E] text-white flex items-center justify-center font-black text-xl shadow-md shrink-0 border-2 border-emerald-50">
                      JD
                    </div>
                    <div className="text-left space-y-1">
                      <h4 className="text-sm font-black text-slate-900">জয় দত্ত (Joy Dutta)</h4>
                      <p className="text-xs text-emerald-700 font-extrabold">প্রতিষ্ঠাতা এবং প্রধান টেকনিক্যাল আর্কিটেক্ট</p>
                      <p className="text-[11px] text-slate-400 font-bold leading-relaxed">
                        সফটওয়্যার ইঞ্জিনিয়ার এবং এআই ইনোভেশন গবেষক। স্মার্ট বাংলাদেশ রূপকল্পে আইটি ভিত্তিক নাগরিক সেবা ডিজিটালাইজেশনে নিবেদিতপ্রাণ।
                      </p>
                    </div>
                  </div>

                  {/* Profile 2 (Vision team) */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-4 border-t border-slate-100">
                    <div className="w-16 h-16 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-black text-xl shadow-md shrink-0 border-2 border-rose-50">
                      SN
                    </div>
                    <div className="text-left space-y-1">
                      <h4 className="text-sm font-black text-slate-900">স্মার্ট নাগরিক কোর টিম (Smart Nagorik Core Team)</h4>
                      <p className="text-xs text-rose-700 font-extrabold">রিসার্চ, ডেভেলপমেন্ট ও লিগ্যাল অ্যাডভাইজরি টিম</p>
                      <p className="text-[11px] text-slate-400 font-bold leading-relaxed">
                        আমাদের আইনজীবী, ট্যাক্স বিশেষজ্ঞ এবং টেকনিক্যাল টিম যৌথভাবে প্ল্যাটফর্মটির ব্যাকএন্ডে তথ্যের আইনি নির্ভরযোগ্যতা বজায় রাখছেন।
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* CONTACT & SUPPORT SECTION */}
      <section id="contact" className="py-20 bg-white text-left relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Contact details */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                আমাদের সাথে যুক্ত থাকুন
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed font-semibold">
                স্মার্ট নাগরিক সম্পর্কে যেকোনো ফিডব্যাক, পার্টনারশিপ বা প্রযুক্তিগত সহায়তার জন্য সরাসরি আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।
              </p>

              {/* Direct helpline contacts */}
              <div className="space-y-4 pt-2">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#006A4E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">২৪/৭ কাস্টমার সাপোর্ট</p>
                    <p className="text-sm font-black text-[#006A4E]">+৮৮০ ৯৬১২-১২৩৪৫৬</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[#006A4E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">অফিসিয়াল ইমেইল</p>
                    <p className="text-sm font-black text-[#006A4E]">support@smartnagorik.gov.bd</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#006A4E]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">হেডকোয়ার্টার</p>
                    <p className="text-sm font-black text-slate-700">আইসিটি টাওয়ার, আগারগাঁও, শেরেবাংলা নগর, ঢাকা-১২০৭</p>
                  </div>
                </div>
              </div>

              {/* Mock Map View component */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden h-44 shadow-3xs relative">
                {/* Fake Styled Map Visual representation using CSS */}
                <div className="absolute inset-0 bg-slate-100 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] flex flex-col justify-center items-center p-4 text-center">
                  <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white shadow-md animate-bounce mb-2">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-black text-slate-800">স্মার্ট নাগরিক রিসার্চ ল্যাব</p>
                  <p className="text-[9px] text-slate-400 font-bold mt-0.5">আইসিটি টাওয়ার, ঢাকা (বাংলাদেশ)</p>
                </div>
              </div>

            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-slate-50 border border-slate-200/85 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
                <div className="text-left">
                  <h3 className="text-base font-black text-slate-900">তাত্ক্ষণিক বার্তা পাঠান (Send Us Message)</h3>
                  <p className="text-[11px] text-slate-400 font-bold mt-0.5">আপনার নাম, ইমেইল ও মন্তব্য জমা দিন, সাপোর্ট টিম দ্রুত যোগাযোগ করবে।</p>
                </div>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  
                  {submitStatus === "success" && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex gap-2 text-left animate-fade-in font-bold">
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        আপনার বার্তাটি সফলভাবে আইসিটি ল্যাবে পাঠানো হয়েছে! আমাদের প্রতিনিধি অতিসত্বর আপনার ইমেইলে যোগাযোগ করবেন।
                      </div>
                    </div>
                  )}

                  {submitStatus === "error" && (
                    <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex gap-2 text-left animate-fade-in font-bold">
                      <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        অনুগ্রহ করে ফর্মের সবগুলো ঘর পূরণ করুন!
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">আপনার নাম (Full Name)</label>
                      <input 
                        type="text" 
                        placeholder="যেমন: জয় দত্ত"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ইমেইল এড্রেস (Email)</label>
                      <input 
                        type="email" 
                        placeholder="যেমন: joy@example.com"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">আপনার প্রশ্ন বা মন্তব্য (Your Message)</label>
                    <textarea 
                      rows={4}
                      placeholder="এখানে আপনার বিস্তারিত প্রশ্ন বা মন্তব্য লিখুন..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full text-xs sm:text-sm px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E]"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-slate-300 text-white font-black rounded-xl text-xs sm:text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 active:scale-98"
                  >
                    {isSubmitting ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান (Submit Message)"}
                  </button>

                </form>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-white py-12 border-t border-slate-800 text-left select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Branding col */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="font-black text-lg tracking-tight">Smart Nagorik</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                বাংলাদেশের প্রথম কৃত্রিম বুদ্ধিমত্তা চালিত সমন্বিত নাগরিক ও আইনি উপদেষ্টা প্ল্যাটফর্ম। স্মার্ট বাংলাদেশ বিনির্মাণের অভিযাত্রী।
              </p>
            </div>

            {/* Quick links */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest">গুরুত্বপূর্ণ লিঙ্ক</h4>
              <ul className="space-y-2 text-[11px] text-slate-400 font-bold">
                <li><a href="#home" className="hover:text-white transition-colors">হোম ড্যাশবোর্ড</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">এআই ফিচারসমূহ</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">আমাদের লক্ষ্য</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">যোগাযোগ এবং সাপোর্ট</a></li>
              </ul>
            </div>

            {/* Government links */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest">সরকারি গুরুত্বপূর্ণ পোর্টাল</h4>
              <ul className="space-y-2 text-[11px] text-slate-400 font-bold">
                <li><a href="https://bangladesh.gov.bd" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">জাতীয় তথ্য বাতায়ন (gov.bd)</a></li>
                <li><a href="https://services.nidw.gov.bd" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">স্মার্ট এনআইডি পোর্টাল</a></li>
                <li><a href="https://nbr.gov.bd" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">জাতীয় রাজস্ব বোর্ড (NBR)</a></li>
              </ul>
            </div>

            {/* Contact Socials info */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest">সামাজিক মাধ্যম</h4>
              <div className="flex gap-3">
                <a 
                  href="https://facebook.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-[#006A4E] hover:text-white transition-colors flex items-center justify-center text-slate-400"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a 
                  href="https://linkedin.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-[#006A4E] hover:text-white transition-colors flex items-center justify-center text-slate-400"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                জরুরি নোটিশ: আমাদের প্ল্যাটফর্মের এআই পরামর্শসমূহ আদালতের বিকল্প নয়। যেকোনো জটিল বিষয়ে নিবন্ধিত আইনজীবীর পরামর্শ নিন।
              </p>
            </div>

          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-500 font-bold">
            <p>© ২০২৬ স্মার্ট নাগরিক ও বিজনেস সহায়ক। সর্বস্বত্ব সংরক্ষিত।</p>
            <button 
              onClick={onGoToAuth} 
              className="text-[#006A4E] hover:text-emerald-400 transition-colors font-black"
            >
              সরাসরি প্ল্যাটফর্মে প্রবেশ করুন
            </button>
          </div>

        </div>
      </footer>

      {/* VIDEO DEMO TUTORIAL MODAL POPUP */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 sm:p-8 space-y-4 shadow-2xl relative text-left">
            <button 
              onClick={() => setShowVideoModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-black text-base"
            >
              ✕
            </button>
            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-900">🎥 স্মার্ট নাগরিক প্ল্যাটফর্ম ডেমো এবং টিউটোরিয়াল</h3>
              <p className="text-xs text-slate-500 font-semibold">কিভাবে সেকেন্ডের মধ্যে এআই দিয়ে লিগ্যাল ডকুমেন্ট এবং ভ্যাট-ট্যাক্স রিটার্ন হিসেব করবেন তা এই ছোট গাইডটিতে দেখুন।</p>
            </div>

            {/* Fake Simulated Interactive Video Screen with playback controls */}
            <div className="bg-slate-900 rounded-2xl h-64 sm:h-80 flex flex-col justify-center items-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60 pointer-events-none" />
              
              {/* Fake Video Thumbnail content */}
              <div className="text-center text-white space-y-2 z-10 p-4">
                <div className="w-16 h-16 bg-[#006A4E] text-white rounded-full flex items-center justify-center shadow-lg mx-auto hover:scale-110 transition-transform cursor-pointer">
                  <Play className="w-6 h-6 fill-current ml-1" />
                </div>
                <p className="text-sm font-black">স্মার্ট নাগরিক টিউটোরিয়াল - ২০২৬</p>
                <p className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">রানিং টাইম: ৩ মিনিট ৪৫ সেকেন্ড</p>
              </div>

              {/* Fake Player Control Bar */}
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-black/40 backdrop-blur-xs flex justify-between items-center text-[10px] text-slate-300 z-10 font-bold">
                <span>0:00 / 3:45</span>
                <div className="w-1/2 bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#006A4E] h-full w-[25%]" />
                </div>
                <span>720p HD</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                onClick={() => setShowVideoModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button 
                onClick={() => {
                  setShowVideoModal(false);
                  onGoToAuth();
                }}
                className="px-5 py-2 bg-[#006A4E] hover:bg-emerald-800 text-white text-xs font-black rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                প্ল্যাটফর্মে যান
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
