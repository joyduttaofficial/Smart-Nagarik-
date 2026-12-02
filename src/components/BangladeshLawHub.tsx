import React, { useState } from "react";
import {
  Scale,
  Search,
  Send,
  Loader2,
  FileEdit,
  BookOpen,
  ShieldCheck,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import LegalGlossary from "./LegalGlossary";
import { postApiJson } from "../lib/apiClient";

interface BangladeshLawHubProps {
  lang?: "bn" | "en";
  onOpenDrafter?: () => void;
}

interface LawTopic {
  id: string;
  category: "land_rent" | "family" | "consumer_labor" | "cyber_traffic" | "business_tax";
  actNameBn: string;
  actNameEn: string;
  summaryBn: string;
  summaryEn: string;
  rightsBn: string[];
  rightsEn: string[];
  remedyBn: string;
  remedyEn: string;
}

export default function BangladeshLawHub({ lang = "bn", onOpenDrafter }: BangladeshLawHubProps) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [viewMode, setViewMode] = useState<"laws" | "glossary">("laws");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Quick AI Law Q&A
  const [lawQuestion, setLawQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const lawTopics: LawTopic[] = [
    {
      id: "land-crime-2023",
      category: "land_rent",
      actNameBn: "ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩",
      actNameEn: "Land Crime Prevention & Redress Act, 2023",
      summaryBn: "জাল দলিল তৈরি, অবৈধভাবে অন্যের জমি দখল, বা বিক্রিত জমি পুনরায় বিক্রি করলে দ্রুত ফৌজদারি শাস্তি ও দখল পুনরুদ্ধারের আইন।",
      summaryEn: "Criminalizes forged land deeds, illegal land grabbing, and double-selling, enabling swift recovery through Executive Magistrates.",
      rightsBn: [
        "দলীল বা বৈধ কাগজ ছাড়া কেউ জমি দখল করলে সরাসরি নির্বাহী ম্যাজিস্ট্রেটের কাছে দখল পুনরুদ্ধারের আবেদন করা যায়।",
        "জাল খতিয়ান বা জাল দলিল তৈরি প্রমাণিত হলে সর্বোচ্চ ৭ বছরের কারাদণ্ড ও অর্থদণ্ডের বিধান রয়েছে।",
        "বাস্তব দখল ও রেকর্ডের ভিত্তিতে দ্রুত তদন্ত ও প্রতিকার পাওয়া যায়।"
      ],
      rightsEn: [
        "Apply to the Executive Magistrate for speedy recovery against illegal occupation without valid deed.",
        "Forging deeds or Khatians carries up to 7 years imprisonment plus fines.",
        "Prohibits selling more land than one owns or obstructing lawful boundaries."
      ],
      remedyBn: "অভিযোগের স্থান: জেলা প্রশাসক / নির্বাহী ম্যাজিস্ট্রেট আদালত অথবা থানা।",
      remedyEn: "Where to file: Deputy Commissioner / Executive Magistrate Court or local Police Station."
    },
    {
      id: "premises-rent-1991",
      category: "land_rent",
      actNameBn: "বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১",
      actNameEn: "Premises Rent Control Act, 1991",
      summaryBn: "বাড়িওয়ালা ও ভাড়াটিয়ার অধিকার সুরক্ষা, রসিদ প্রদান, অগ্রিম ভাড়া ও উচ্ছেদ সংক্রান্ত স্পষ্ট নীতিমালা।",
      summaryEn: "Protects tenants and landlords regarding fair rent, mandatory payment receipts, security deposits, and eviction notice.",
      rightsBn: [
        "প্রতি মাসের ভাড়া পরিশোধের পর বাড়িওয়ালা ভাড়াটিয়াকে লিখিত রসিদ দিতে বাধ্য।",
        "আদালত/রেন্ট কন্ট্রোলারের অনুমতি ছাড়া ১ মাসের বেশি অগ্রিম নেওয়া বা প্রতি ২ বছরের আগে ভাড়া বৃদ্ধি অবৈধ।",
        "চুক্তি ভঙ্গ না করলে বা নিয়মিত ভাড়া দিলে উপযুক্ত নোটিশ ছাড়া হঠাৎ উচ্ছেদ করা যায় না।"
      ],
      rightsEn: [
        "Landlords must issue signed rent receipts for every monthly payment.",
        "Arbitrary rent hikes within 2 years without Rent Controller approval are restricted.",
        "Tenants paying rent on time cannot be evicted abruptly without proper notice."
      ],
      remedyBn: "অভিযোগের স্থান: হাউজ রেন্ট কন্ট্রোলার (সহকারী জজ আদালত)।",
      remedyEn: "Where to file: Rent Controller (Assistant Judge Court)."
    },
    {
      id: "consumer-rights-2009",
      category: "consumer_labor",
      actNameBn: "ভোক্তা অধিকার সংরক্ষণ আইন, ২০০৯",
      actNameEn: "Consumer Rights Protection Act, 2009",
      summaryBn: "মেয়াদোত্তীর্ণ পণ্য, নির্ধারিত মূল্যের বেশি দাম রাখা, ভেজাল খাবার বা প্রতিশ্রুত সেবা না পেলে জরিমানা ও ২৫% পুরস্কারের আইন।",
      summaryEn: "Protects buyers against overpricing, expired or adulterated goods, and false advertising—offering 25% of imposed fines to complainants.",
      rightsBn: [
        "পণ্যের গায়ে লেখা সর্বোচ্চ খুচরা মূল্য (MRP) অপেক্ষা বেশি দাম নিলে ৩০ দিনের মধ্যে অভিযোগ করা যায়।",
        "অভিযোগ প্রমাণিত হলে আদায়কৃত জরিমানার ২৫% টাকা সরাসরি অভিযোগকারী নাগরিক পান।",
        "হোটেল-রেস্তোরাঁ, ই-কমার্স ও হাসপাতাল সেবার অনিয়মেও অভিযোগ করা সম্ভব।"
      ],
      rightsEn: [
        "File complaints within 30 days for overcharging above MRP or selling expired/fake items.",
        "Complainants receive 25% of any fine collected upon proof.",
        "Covers e-commerce fraud, restaurants, pharmacies, and private service providers."
      ],
      remedyBn: "অভিযোগের স্থান: জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তর (হটলাইন: ১৬১২১)।",
      remedyEn: "Where to file: Directorate of National Consumer Rights Protection (Hotline: 16121)."
    },
    {
      id: "labour-act-2006",
      category: "consumer_labor",
      actNameBn: "বাংলাদেশ শ্রম আইন, ২০০৬ (সংশোধিত)",
      actNameEn: "Bangladesh Labour Act, 2006 (Amended)",
      summaryBn: "চাকরির নিয়োগপত্র, বকেয়া বেতন, ১৬ সপ্তাহের মাতৃত্বকালীন ছুটি, এবং বিনা নোটিশে চাকরিচ্যুতি থেকে কর্মীর সুরক্ষা।",
      summaryEn: "Mandates written appointment letters, timely wages, 16 weeks paid maternity leave, and termination benefits.",
      rightsBn: [
        "প্রতিটি প্রতিষ্ঠান কর্মীকে লিখিত নিয়োগপত্র ও পরিচয়পত্র দিতে বাধ্য।",
        "চাকরি শেষে ১ মাসের মধ্যে সকল বকেয়া বেতন ও আইনানুগ সার্ভিস বেনিফিট পরিশোধ বাধ্যতামূলক।",
        "মহিলা কর্মীদের জন্য ১৬ সপ্তাহের পূর্ণ বেতনে মাতৃত্বকালীন ছুটির অধিকার রয়েছে।"
      ],
      rightsEn: [
        "Employers must provide formal appointment letters and photo IDs.",
        "All pending salaries and statutory benefits must be cleared upon separation.",
        "Female employees are entitled to 16 weeks of paid maternity benefit."
      ],
      remedyBn: "অভিযোগের স্থান: কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তর (হেল্পলাইন: ১৬৩৫৭) বা শ্রম আদালত।",
      remedyEn: "Where to file: Department of Inspection for Factories and Establishments (16357) or Labour Court."
    },
    {
      id: "family-law-1961",
      category: "family",
      actNameBn: "মুসলিম পারিবারিক আইন অধ্যাদেশ ও যৌতুক নিরোধ আইন",
      actNameEn: "Muslim Family Laws & Dowry Prohibition Act",
      summaryBn: "নিকাহনামা রেজিস্ট্রেশন, দেনমোহর ও ভরণপোষণ আদায়, তালাকের নোটিশ ও যৌতুক দাবির বিরুদ্ধে কঠোর শাস্তির বিধান।",
      summaryEn: "Regulates marriage registration, full Denmohor (dower) & maintenance rights, divorce notice procedures, and dowry bans.",
      rightsBn: [
        "দেনমোহর স্ত্রীর আইনগত প্রাপ্য ঋণ—চাহিবামাত্র (মুয়াজ্জল) অংশ স্বামী পরিশোধ করতে বাধ্য।",
        "তালাক কার্যকর হতে হলে চেয়ারম্যান/মেয়র ও অপর পক্ষকে লিখিত নোটিশ দিয়ে ৯০ দিন অপেক্ষা বাধ্যতামূলক।",
        "যৌতুক দাবি করলে ২০১৮ সালের আইন অনুযায়ী ৫ বছর পর্যন্ত কারাদণ্ড হতে পারে।"
      ],
      rightsEn: [
        "Denmohor (dower) is an enforceable legal right payable upon demand.",
        "Divorce requires written notice to the Chairman/Mayor and spouse with a 90-day waiting period.",
        "Demanding dowry is punishable by up to 5 years imprisonment under the 2018 Act."
      ],
      remedyBn: "অভিযোগের স্থান: পারিবারিক আদালত / জেলা লিগ্যাল এইড অফিস (হেল্পলাইন: ১৬৪৩০) বা পুলিশ ৯৯৯।",
      remedyEn: "Where to file: Family Court, District Legal Aid Office (Hotline: 16430), or 999."
    },
    {
      id: "cyber-road-act",
      category: "cyber_traffic",
      actNameBn: "ডিজিটাল প্রতারণা, সাইবার সুরক্ষা ও সড়ক পরিবহন আইন",
      actNameEn: "Cyber Security & Road Transport Act 2018",
      summaryBn: "অনলাইন ব্ল্যাকমেইল, বিকাশ/নগদ প্রতারণা, অনুমতি ছাড়া ছবি/ভিডিও প্রকাশ এবং ট্রাফিক জরিমানা সংক্রান্ত নাগরিক সুরক্ষা।",
      summaryEn: "Protects citizens against online blackmail, mobile banking scams, unauthorized media sharing, and specifies official BRTA traffic fines.",
      rightsBn: [
        "অনলাইন হয়রানি বা আইডি হ্যাক হলে দ্রুত নিকটস্থ থানায় ই-জিডি (e-GD) এবং PCSW (০১৭৬৬৬৭৮৮৮৮)-তে অভিযোগ জানান।",
        "ট্রাফিক মামলায় অন-স্পট ডিজিটাল রসিদ ছাড়া কোনো অতিরিক্ত নগদ অর্থ আদায় অবৈধ।",
        "ড্রাইভিং লাইসেন্স ও ডিজিটাল ই-পেপারস মোবাইল অ্যাপে প্রদর্শন আইনসম্মত।"
      ],
      rightsEn: [
        "File an online e-GD immediately for MFS scams or account hijacking and contact PCSW (01766678888).",
        "All traffic fines must be paid through official POS receipts or mobile banking.",
        "Digital BRTA e-licenses and documents are legally valid for inspection."
      ],
      remedyBn: "অভিযোগের স্থান: সাইবার ক্রাইম ইউনিট, ৯৯৯ অথবা online e-GD (gd.police.gov.bd)।",
      remedyEn: "Where to file: Cyber Crime Unit, 999, or Online e-GD (gd.police.gov.bd)."
    }
  ];

  const presetLawQuestions = lang === "en"
    ? [
        "Remedy for illegal land grabbing?",
        "Landlord refuses deposit refund?",
        "Consumer 25% fine reward rule",
        "Denmohor & maintenance rights",
        "Unpaid salary recovery steps"
      ]
    : [
        "জমি দখল করলে করণীয় কী?",
        "বাড়িওয়ালা অগ্রিম ফেরত না দিলে?",
        "ভোক্তা অধিকারে ২৫% পুরস্কার নিয়ম",
        "দেনমোহর ও ভরণপোষণের আইন",
        "চাকরির বকেয়া বেতন আদায়ের উপায়"
      ];

  const handleAskLawAI = async (e?: React.FormEvent, presetQuestion?: string) => {
    if (e) e.preventDefault();
    const targetQ = (presetQuestion ?? lawQuestion).trim();
    if (!targetQ || aiLoading) return;
    if (presetQuestion) setLawQuestion(presetQuestion);
    setAiLoading(true);
    setAiError("");
    try {
      const { ok, data } = await postApiJson<{ text?: string }>("/api/chat", {
        message:
          lang === "en"
            ? `Explain clearly under Bangladesh Law (cite relevant Bangladesh Act, citizen rights, steps, and where to seek help): ${targetQ}`
            : `বাংলাদেশের প্রচলিত আইন অনুযায়ী সহজ ভাষায় উত্তর দিন (সংশ্লিষ্ট আইন, নাগরিক অধিকার ও করণীয় উল্লেখ করুন): ${targetQ}`,
        history: [],
        lang,
      });
      if (ok && data?.text) {
        setAiAnswer(data.text);
      } else {
        setAiError(data?.error || t("Could not retrieve answer right now.", "উত্তর আনতে সমস্যা হয়েছে।"));
      }
    } catch (err: any) {
      setAiError(
        err?.message === "REQUEST_TIMEOUT"
          ? t("AI response timed out. Please try again.", "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
          : t("Unable to reach the AI server right now.", "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
      );
    } finally {
      setAiLoading(false);
    }
  };

  const filteredLaws = lawTopics.filter((law) => {
    const matchCat = selectedCat === "all" || law.category === selectedCat;
    const q = searchQuery.toLowerCase().trim();
    const matchText =
      !q ||
      law.actNameBn.toLowerCase().includes(q) ||
      law.actNameEn.toLowerCase().includes(q) ||
      law.summaryBn.toLowerCase().includes(q) ||
      law.summaryEn.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  return (
    <div className="space-y-6 text-left max-w-6xl mx-auto pb-12">
      {/* Editorial Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
            <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Bangladesh Legal Knowledge Center", "বাংলাদেশ আইন ও নাগরিক অধিকার কেন্দ্র")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Open Access · No Login Needed", "লগইন ছাড়াই উন্মুক্ত")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("Bangladesh Laws, Citizen Rights & AI Legal Advisor", "বাংলাদেশের গুরুত্বপূর্ণ আইন, নাগরিক অধিকার ও এআই পরামর্শ")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            {t(
              "Understand land crime laws, tenant rights, consumer 25% rewards, labour rights, and family laws in plain language—or ask our AI legal assistant directly.",
              "ভূমি অপরাধ আইন ২০২৩, বাড়ি ভাড়া আইন, ভোক্তা অধিকার, শ্রম আইন এবং পারিবারিক আইন সহজ বাংলায় জানুন অথবা সরাসরি এআই-কে প্রশ্ন করুন।"
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => setViewMode("laws")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border ${
              viewMode === "laws"
                ? "bg-[#006A4E] text-white border-[#006A4E]"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            {t("Acts & Rights", "আইন ও অধিকার")}
          </button>
          <button
            onClick={() => setViewMode("glossary")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border flex items-center gap-1.5 ${
              viewMode === "glossary"
                ? "bg-[#006A4E] text-white border-[#006A4E]"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t("Legal Glossary", "আইনি শব্দকোষ")}
          </button>
        </div>
      </div>

      {viewMode === "glossary" ? (
        <LegalGlossary lang={lang} />
      ) : (
        <>
          {/* Direct Ask AI Legal Box */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#006A4E]" />
                {t("Ask About Any Bangladesh Law Instantly", "যেকোনো আইনি প্রশ্ন বা সমস্যা সরাসরি জিজ্ঞাসা করুন")}
              </h3>
              {onOpenDrafter && (
                <button
                  onClick={onOpenDrafter}
                  className="text-xs font-bold text-[#006A4E] hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  {t("Open Document & Notice Drafter →", "আইনি নোটিশ/জিডি খসড়া তৈরি করুন →")}
                </button>
              )}
            </div>

            {/* 1-Click Automatic Law Questions */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500">
                {t("Quick Legal Questions (Click to ask immediately):", "দ্রুত আইনি প্রশ্ন (ক্লিক করলেই উত্তর পাবেন):")}
              </p>
              <div className="flex flex-wrap gap-2">
                {presetLawQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleAskLawAI(undefined, q)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-[#006A4E]/50 text-slate-700 hover:text-[#006A4E] rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={(e) => handleAskLawAI(e)} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={lawQuestion}
                onChange={(e) => setLawQuestion(e.target.value)}
                placeholder={t(
                  "e.g. Landlord refuses to return my advance deposit, what does Bangladesh law say?",
                  "যেমন: বাড়িওয়ালা অগ্রিম টাকা ফেরত না দিলে করণীয় কী? অথবা জমি দখল হলে কী করব?"
                )}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#006A4E]"
              />
              <button
                type="submit"
                disabled={aiLoading || !lawQuestion.trim()}
                className="px-5 py-2.5 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 shrink-0"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{t("Ask Law AI", "উত্তর জানুন")}</span>
              </button>
            </form>

            {aiError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {aiAnswer && (
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {aiAnswer}
              </div>
            )}
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex overflow-x-auto gap-1.5 pb-1">
              {[
                { id: "all", label: t("All Laws", "সকল আইন") },
                { id: "land_rent", label: t("Land & Rent", "জমি ও বাড়ি ভাড়া") },
                { id: "consumer_labor", label: t("Consumer & Labour", "ভোক্তা ও শ্রম") },
                { id: "family", label: t("Family & Women", "পারিবারিক আইন") },
                { id: "cyber_traffic", label: t("Cyber & Traffic", "সাইবার ও ট্রাফিক") }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                    selectedCat === cat.id
                      ? "bg-[#006A4E] text-white border-[#006A4E]"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search acts or rights...", "আইন বা অধিকার খুঁজুন...")}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#006A4E]"
              />
            </div>
          </div>

          {/* Law Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredLaws.map((law) => (
              <div
                key={law.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#006A4E]">
                    {lang === "en" ? law.actNameBn : law.actNameEn}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {lang === "en" ? law.actNameEn : law.actNameBn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {lang === "en" ? law.summaryEn : law.summaryBn}
                  </p>

                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-bold text-slate-800">
                      {t("Key Citizen Rights:", "নাগরিকের মূল অধিকার:")}
                    </p>
                    <ul className="space-y-1.5">
                      {(lang === "en" ? law.rightsEn : law.rightsBn).map((r, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                          <CheckCircle2 className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#006A4E] shrink-0" />
                    {lang === "en" ? law.remedyEn : law.remedyBn}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
