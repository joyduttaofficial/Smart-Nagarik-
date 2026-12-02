import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp, Search, Receipt, Building2, FileText, Sparkles } from "lucide-react";

export interface FAQItem {
  id: string;
  category: "tax" | "trade" | "legal";
  questionBn: string;
  answerBn: string;
  questionEn: string;
  answerEn: string;
}

export const FAQ_DATA: FAQItem[] = [
  // 📊 1. TAX & INCOME RETURNS (আয়কর ও ট্যাক্স)
  {
    id: "tax-1",
    category: "tax",
    questionBn: "২০২৬ সালের নতুন আয়কর আইন অনুযায়ী করমুক্ত আয়ের সীমা কত?",
    answerBn: "২০২৬ সালের নতুন আয়কর আইন অনুযায়ী ব্যক্তিশ্রেণির সাধারণ পুরুষ করদাতাদের জন্য বাৎসরিক করমুক্ত আয়ের সীমা ৩,৫০,০০০ (তিন লক্ষ ৫০ হাজার) টাকা। মহিলা করদাতা ও ৬৫ বছর বা তদূর্ধ্ব বয়সের প্রবীণ নাগরিকদের জন্য এই সীমা ৪,০০,০০০ (চার লক্ষ) টাকা।",
    questionEn: "What is the tax-free income limit under the new 2026 tax law?",
    answerEn: "Under the 2026 income tax regulations, the annual tax-free income threshold for male individual taxpayers is 3,50,000 BDT. For female taxpayers and senior citizens aged 65 and above, this limit is 4,00,000 BDT."
  },
  {
    id: "tax-2",
    category: "tax",
    questionBn: "অনলাইনে আয়কর রিটার্ন (e-Return) দাখিল করা কি বাধ্যতামূলক?",
    answerBn: "হ্যাঁ, জাতীয় রাজস্ব বোর্ডের (NBR) নির্দেশনা অনুযায়ী সকল ই-টিআইএন (e-TIN) ধারণকারী ব্যক্তিশ্রেণি ও কোম্পানি করদাতাদের জন্য ই-ট্যাক্স এনবিআর পোর্টালে (etaxnbr.gov.bd) অনলাইনে রিটার্ন দাখিল করা বাধ্যতামূলক।",
    questionEn: "Is filing online Income Tax Return (e-Return) mandatory?",
    answerEn: "Yes, per National Board of Revenue (NBR) directives, all individual and corporate e-TIN holders must submit their annual income tax returns online via etaxnbr.gov.bd."
  },
  {
    id: "tax-3",
    category: "tax",
    questionBn: "আয়কর রিটার্ন দাখিলে বিলম্ব হলে কী ধরনের জরিমানা হতে পারে?",
    answerBn: "নির্দিষ্ট সময়ের (সাধারণত ৩০ই সেপ্টেম্বর) মধ্যে রিটার্ন জমা না দিলে আয়কর আইন ২০২৩ এর ধারা ২৬৬ অনুযায়ী প্রদেয় করের ওপর ৫% বা ন্যূনতম ৫,০০০ টাকা জরিমানা এবং প্রতি মাসের জন্য অতিরিক্ত ১.৫% বিলম্ব সুদ আরোপ করা হতে পারে।",
    questionEn: "What are the penalties for late Income Tax Return filing?",
    answerEn: "Failing to submit within the deadline incurs a penalty under Section 266 of the Income Tax Act 2023: 5% of payable tax (minimum 5,000 BDT) plus 1.5% monthly delay interest."
  },

  // 💼 2. TRADE LICENSE & BUSINESS (ট্রেড লাইসেন্স ও ব্যবসা)
  {
    id: "trade-1",
    category: "trade",
    questionBn: "নতুন ট্রেড লাইসেন্স আবেদনের জন্য কী কী প্রয়োজনীয় নথিপত্র লাগে?",
    answerBn: "নতুন ট্রেড লাইসেন্সের জন্য প্রয়োজন: ১. আবেদনকারীর জাতীয় পরিচয়পত্র (NID) ও ছবি, ২. বাণিজ্যিক স্থান/দোকানের ভাড়ার চুক্তিপত্র বা মালিকানার খতিয়ান, ৩. আগের বছরের হোল্ডিং ট্যাক্স রসিদ, ৪. ই-টিআইএন সনদের কপি।",
    questionEn: "What documents are required to apply for a new Trade License?",
    answerEn: "Required documents: 1. Applicant's NID & photograph, 2. Commercial lease agreement or property deed, 3. Holding tax receipt, 4. e-TIN certificate copy."
  },
  {
    id: "trade-2",
    category: "trade",
    questionBn: "সিটি কর্পোরেশন ও ইউনিয়ন পরিষদের ট্রেড লাইসেন্স ফি কত?",
    answerBn: "ইউনিয়ন পরিষদ পর্যায়ে সাধারণ ব্যবসায়ের ট্রেড লাইসেন্স ফি ৫০০ টাকা থেকে ১,৫০০ টাকা। পৌরসভা বা সিটি কর্পোরেশন পর্যায়ে লাইসেন্স ফি ২,০০০ টাকা থেকে ১০,০০০ টাকা পর্যন্ত (ব্যবসার ধরন ও ক্যাটাগরি অনুযায়ী)।",
    questionEn: "What is the fee for City Corporation and Union Parishad Trade Licenses?",
    answerEn: "At Union Parishad level, trade license fee ranges from 500 to 1,500 BDT. At City Corporation level, fee ranges from 2,000 to 10,000 BDT depending on business category."
  },
  {
    id: "trade-3",
    category: "trade",
    questionBn: "অনলাইনে ই-ট্রেড লাইসেন্স পাওয়ার প্রক্রিয়া কী?",
    answerBn: "ঢাকা উত্তর/দক্ষিণ বা অন্যান্য ডাইনামিক সিটি কর্পোরেশনের ক্ষেত্রে etradelicense.gov.bd পোর্টালে NID ও দোকান ভাড়ার নথি আপলোড করে নির্দিষ্ট ফি মোবাইল ব্যাংকিংয়ে পরিশোধের মাধ্যমে ২৪-৪৮ ঘণ্টার মধ্যে ডিজিটাল কিউআর কোডযুক্ত ই-ট্রেড লাইসেন্স ডাউনলোড করা যায়।",
    questionEn: "How to obtain an e-Trade License online?",
    answerEn: "For Dhaka City Corporations, upload NID and rent agreement at etradelicense.gov.bd, pay fees via mobile banking, and download digital QR-coded e-Trade License in 24-48 hours."
  },

  // 📄 3. LEGAL DRAFTING & CONTRACTS (আইনি খসড়া ও দলিল)
  {
    id: "legal-1",
    category: "legal",
    questionBn: "বাসা ভাড়া বা দোকান ভাড়া চুক্তিপত্রে কী কী আইনি শর্ত আবশ্যক?",
    answerBn: "ভাড়া চুক্তিপত্রে অবশ্যই অন্তর্ভুক্ত রাখতে হবে: ১. জামানতের টাকা ও মাসিক ভাড়ার নির্দিষ্ট পরিমাণ, ২. চুক্তির মেয়াদ (সাধারণত ১১ মাস বা ৩ বছর), ৩. নোটিশ পিরিয়ড (কমপক্ষে ১-২ মাস), ৪. বিদ্যুৎ/পানি/গ্যাস বিল পরিশোধের দায়িত্বশীলতা, ৫. বাড়ি ছাড়ার সময় জামানত ফেরত পাওয়ার স্পষ্ট শর্ত।",
    questionEn: "What mandatory legal clauses should be in a lease contract?",
    answerEn: "Must include: 1. Security deposit and monthly rent amount, 2. Lease period (usually 11 months), 3. Notice period (1-2 months), 4. Utility bill responsibilities, 5. Refund terms for security deposit."
  },
  {
    id: "legal-2",
    category: "legal",
    questionBn: "সাধারণ ডায়েরি (e-GD) অনলাইনে করার নিয়ম কী?",
    answerBn: "মোবাইল, এনআইডি বা পাসপোর্ট হারিয়ে গেলে অনলাইনে gd.police.gov.bd পোর্টাল বা বাংলাদেশ পুলিশের e-GD মোবাইল অ্যাপে প্রবেশ করে NID যাচাই ও ঘটনার বিবরণ দিয়ে সশরীরে থানায় না গিয়েই ই-জিডি সম্পন্ন করা যায়।",
    questionEn: "How to file an online Police General Diary (e-GD)?",
    answerEn: "If mobile/NID is lost, access gd.police.gov.bd or e-GD mobile app, verify NID, submit details to complete e-GD without visiting police station."
  },
  {
    id: "legal-3",
    category: "legal",
    questionBn: "স্মارت নাগরিক এআই দিয়ে কীভাবে চুক্তিপত্রের আইনি ক্ষতিকর ফাঁদ স্ক্যান করবেন?",
    answerBn: "আমাদের প্ল্যাটফর্মের 'স্মارت চুক্তি ও আইনি দলিল রিডার' ট্যাবে গিয়ে যেকোনো বাসা ভাড়া বা চাকরির নিয়োগপত্রের ফাইল আপলোড করলে এআই স্বয়ংক্রিয়ভাবে বেআইনি জরিমানা বা একতরফা উচ্ছেদ শর্ত লাল রঙে চিহ্নিত করে দেবে।",
    questionEn: "How to scan contract legal traps using Smart Nagorik AI?",
    answerEn: "Go to 'Smart Contract Reader' tab, upload any rental or job offer file, and AI automatically highlights unfair penalties or unilateral eviction clauses in red."
  }
];

interface FAQSectionProps {
  lang?: "bn" | "en";
}

export default function FAQSection({ lang = "bn" }: FAQSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>("tax-1");

  const categories = lang === "en" ? [
    { id: "all", label: "All Questions", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "tax", label: "📊 Tax & Income Return", icon: <Receipt className="w-4 h-4" /> },
    { id: "trade", label: "💼 Trade License & Business", icon: <Building2 className="w-4 h-4" /> },
    { id: "legal", label: "📄 Legal Drafting & Agreements", icon: <FileText className="w-4 h-4" /> }
  ] : [
    { id: "all", label: "সব সাধারণ প্রশ্ন", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "tax", label: "📊 আয়কর ও ট্যাক্স রিটার্ন", icon: <Receipt className="w-4 h-4" /> },
    { id: "trade", label: "💼 ট্রেড লাইসেন্স ও ব্যবসা", icon: <Building2 className="w-4 h-4" /> },
    { id: "legal", label: "📄 আইনি খসড়া ও চুক্তিপত্র", icon: <FileText className="w-4 h-4" /> }
  ];

  const filteredFaqs = FAQ_DATA.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const query = searchQuery.toLowerCase().trim();
    const qText = (lang === "en" ? item.questionEn : item.questionBn).toLowerCase();
    const aText = (lang === "en" ? item.answerEn : item.answerBn).toLowerCase();
    const matchesSearch = !query || qText.includes(query) || aText.includes(query);
    return matchesCategory && matchesSearch;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 text-left shadow-xs">
      {/* SECTION TITLE HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#006A4E] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#006A4E]" />
            {lang === "en" ? "Assalamu Alaikum & Nomoshkar! · Frequently Asked Questions (FAQ)" : "আসসালামু আলাইকুম ও নমস্কার! · সচরাচর জিজ্ঞাসিত প্রশ্নাবলী (FAQ)"}
          </span>
          <h2 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
            {lang === "en" ? "Essential Answers on Income Tax, Trade License & Legal Contracts" : "আয়কর, ট্রেড লাইসেন্স ও আইনি চুক্তি সংক্রান্ত প্রয়োজনীয় উত্তর"}
          </h2>
        </div>

        {/* SEARCH BAR */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "en" ? "Search questions..." : "প্রশ্ন দিয়ে সার্চ করুন..."}
            className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#006A4E] pl-9 pr-3 py-2 rounded-xl text-xs font-bold text-slate-900 outline-none transition-all placeholder-slate-400"
          />
        </div>
      </div>

      {/* CATEGORY FILTER TABS */}
      <div className="flex overflow-x-auto whitespace-nowrap gap-2 pb-1 scrollbar-thin snap-x">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer snap-start shrink-0 flex items-center gap-1.5 ${
              activeCategory === cat.id
                ? "bg-[#006A4E] text-white shadow-3xs"
                : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* ACCORDION LIST */}
      <div className="space-y-3">
        {filteredFaqs.map((faq) => {
          const isExpanded = expandedId === faq.id;
          return (
            <div
              key={faq.id}
              className={`border rounded-xl transition-all duration-300 overflow-hidden ${
                isExpanded 
                  ? "border-[#006A4E] bg-emerald-50/20 shadow-3xs" 
                  : "border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300"
              }`}
            >
              <button
                onClick={() => toggleExpand(faq.id)}
                className="w-full p-4 flex items-start justify-between gap-3 text-left cursor-pointer select-none"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-[#006A4E] font-mono font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    Q
                  </span>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                    {lang === "en" ? faq.questionEn : faq.questionBn}
                  </h3>
                </div>
                <div className="p-1 rounded-lg text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-[#006A4E]" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 pt-0 text-xs text-slate-600 leading-relaxed font-semibold border-t border-emerald-100/60 mt-1 pl-11 animate-fade-in">
                  <p>{lang === "en" ? faq.answerEn : faq.answerBn}</p>
                </div>
              )}
            </div>
          );
        })}

        {filteredFaqs.length === 0 && (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 font-bold">
            {lang === "en" ? "No matching questions found." : "কোনো প্রশ্ন বা উত্তর খুঁজে পাওয়া যায়নি।"}
          </div>
        )}
      </div>
    </div>
  );
}
