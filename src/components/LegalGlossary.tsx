import React, { useState } from "react";
import { Search, BookOpen, Scale, HelpCircle, ArrowRight, Star, Award } from "lucide-react";

interface GlossaryTerm {
  term: string;
  englishTerm?: string;
  category: "ভূমি আইন" | "আয়কর" | "পারিবারিক আইন" | "ব্যবসা ও দেওয়ানি";
  definition: string;
  simpleExplanation: string;
  example: string;
}

interface LegalGlossaryProps {
  lang?: "bn" | "en";
}

export default function LegalGlossary({ lang = "bn" }: LegalGlossaryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const glossaryData: GlossaryTerm[] = [
    {
      term: "খতিয়ান (Khatian)",
      englishTerm: "Record of Rights (ROR)",
      category: "ভূমি আইন",
      definition: "ভূমির মালিকানা, হিস্যা এবং দখল সংক্রান্ত সরকারি বিবরণী যা জরিপ বিভাগের মাধ্যমে প্রস্তুত করা হয়।",
      simpleExplanation: "সহজ কথায়, একটি নির্দিষ্ট জমির আসল মালিক কে, তার অংশ বা হিস্যা কতটুকু এবং জমিটি কোন মৌজায় অবস্থিত তার সরকারি পরিচয়পত্র বা প্রমাণপত্রই হলো খতিয়ান বা পর্চা।",
      example: "আরএস (RS) বা বিএস (BS) খতিয়ান দেখে নিশ্চিত হওয়া যায় জমিটি বিক্রেতার নামে নিবন্ধিত আছে কি না।"
    },
    {
      term: "নামজারী (Mutation)",
      englishTerm: "Land Mutation",
      category: "ভূমি আইন",
      definition: "পূর্বতন মালিকের নাম পরিবর্তন করে নতুন ক্রেতা বা উত্তরাধিকারীর নাম সরকারি রেকর্ড বা খতিয়ানে অন্তর্ভুক্ত করা।",
      simpleExplanation: "জমি কেনা বা উত্তরাধিকার সূত্রে পাওয়ার পর, সরকারি নথিতে আগের মালিকের নাম কেটে আপনার নিজের নাম লেখানোর আইনি প্রক্রিয়া। নামজারী না করালে জমি বিক্রি বা লোন নেওয়া যায় না।",
      example: "করিম সাহেব জমি কেনার পর সহকারী কমিশনার (ভূমি) বা এসিল্যান্ড অফিসে আবেদন করে নামজারী করালেন।"
    },
    {
      term: "হেবা দলিল (Deed of Gift)",
      englishTerm: "Heba Deed",
      category: "পারিবারিক আইন",
      definition: "মুসলিম আইন অনুযায়ী কোনো প্রতিদান ছাড়া রক্তসম্পর্কীয় নিকটাত্মীয়কে স্বেচ্ছায় জমি বা সম্পত্তি দান করা।",
      simpleExplanation: "মুসলিম পারিবারিক আইনে বাবা-মা, ভাই-বোন বা স্বামী-স্ত্রীকে ভালোবেসে কোনো টাকা-পয়সা না নিয়ে স্থায়ীভাবে যে সম্পত্তি বা জমি দান করা হয় এবং তা যে দলিলের মাধ্যমে রেজিস্ট্রি করা হয় তাকে হেবা দলিল বলে। এর রেজিস্ট্রেশন খরচ অত্যন্ত কম।",
      example: "রহিমা খাতুন তার একমাত্র ছেলেকে ২ শতাংশ জমি হেবা দলিলের মাধ্যমে দান করলেন।"
    },
    {
      term: "আম-মোক্তারনামা (Power of Attorney)",
      englishTerm: "General Power of Attorney",
      category: "ব্যবসা ও দেওয়ানি",
      definition: "অন্য কোনো ব্যক্তিকে নিজের পক্ষে দলিল সম্পাদন, মামলা পরিচালনা বা সম্পত্তি ব্যবস্থাপনার আইনগত ক্ষমতা অর্পণ করা।",
      simpleExplanation: "সহজ কথায়, আপনি নিজে উপস্থিত না থেকে আপনার জমি দেখাশোনা, বিক্রি বা আইনি কাজ করার জন্য বিশ্বস্ত কোনো ব্যক্তিকে যে সরকারি পাওয়ার বা আইনি ক্ষমতা অর্পণ করেন, তাকেই আম-মোক্তারনামা বলে।",
      example: "প্রবাসী শফিক সাহেব বাংলাদেশে তার জমি বিক্রির জন্য বড় ভাইকে আম-মোক্তারনামা বা পাওয়ার অব অ্যাটর্নি দিলেন।"
    },
    {
      term: "উৎসে কর (TDS)",
      englishTerm: "Tax Deducted at Source",
      category: "আয়কর",
      definition: "আয় বা লেনদেনের উৎসেই নির্দিষ্ট হারে কর কেটে সরকারি কোষাগারে জমা দেওয়া।",
      simpleExplanation: "আপনি যখন কোনো বড় পেমেন্ট বা বেতন পান, অথবা ব্যাংকে টাকা রাখেন, তখন পুরো টাকা আপনাকে না দিয়ে সরকারি নিয়ম অনুযায়ী ব্যাংক বা পেয়ার প্রতিষ্ঠান আগেই যে অংশটি কর হিসেবে কেটে রেখে সরাসরি সরকারকে দিয়ে দেয়, সেটিই হলো উৎসে কর।",
      example: "ব্যাংক থেকে জমানো টাকার মুনাফা তোলার সময় ব্যাংক স্বয়ংক্রিয়ভাবে ১০% উৎসে কর কেটে নেয়।"
    },
    {
      term: "কর রেয়াত (Tax Rebate)",
      englishTerm: "Tax Credit / Rebate",
      category: "আয়কর",
      definition: "আইনসম্মত খাতে বিনিয়োগ বা দান করার মাধ্যমে প্রদেয় বাৎসরিক মোট আয়কর থেকে ছাড় পাওয়া।",
      simpleExplanation: "সরকার নির্ধারিত কিছু খাতে (যেমন: জীবন বীমা, সঞ্চয়পত্র ক্রয় বা ডিপিএস) বিনিয়োগ করলে বাৎসরিক করের হিসেব থেকে সরাসরি করের একটি অংশ মাফ বা ছাড় পাওয়া যায়, একেই ট্যাক্স রেয়াত বলে।",
      example: "সঞ্চয়পত্র কেনার কারণে বার্ষিক রিটার্ন জমার সময় সুজন সাহেব ১৫,০০০ টাকা কর রেয়াত পেলেন।"
    },
    {
      term: "মৌজা (Mouza)",
      englishTerm: "Revenue Village Survey Unit",
      category: "ভূমি আইন",
      definition: "ভূমি জরিপের সর্বনিম্ন প্রশাসনিক একক বা নির্দিষ্ট ভৌগোলিক সীমানা যার একটি নির্দিষ্ট নম্বর (JL No.) থাকে।",
      simpleExplanation: "সহজ ভাষায়, ভূমি রাজস্ব এবং জরিপ ব্যবস্থার সুবিধার্থে এক বা কয়েকটি গ্রাম নিয়ে গঠিত একটি নির্দিষ্ট এলাকা বা মানচিত্রের ইউনিটই হলো মৌজা। প্রতিটি মৌজার একটি স্বতন্ত্র জেএল (JL) নম্বর থাকে।",
      example: "জমিটি সাভার থানার 'বলিয়ারপুর' মৌজার অন্তর্ভুক্ত।"
    },
    {
      term: "বায়না দলিল (Deed of Agreement for Sale)",
      englishTerm: "Baina Deed",
      category: "ব্যবসা ও দেওয়ানি",
      definition: "জমি বা ফ্ল্যাট ক্রয়ের আগে অগ্রিম মূল্য পরিশোধ সাপেক্ষে ক্রেতা ও বিক্রেতার মধ্যে সম্পাদিত আইনি চুক্তিপত্র।",
      simpleExplanation: "জমি কেনার চূড়ান্ত দলিলের আগে, বায়না বাবদ কিছু অগ্রিম টাকা দিয়ে নির্দিষ্ট সময়ের মধ্যে জমি রেজিস্ট্রি করার জন্য ক্রেতা ও বিক্রেতার মাঝে যে প্রাথমিক আইনি চুক্তিপত্র স্বাক্ষর করা হয় তা-ই বায়না দলিল। আইন অনুযায়ী এটি সাব-রেজিস্ট্রি অফিসে রেজিস্ট্রি করা বাধ্যতামূলক।",
      example: "৫ লক্ষ টাকা অগ্রিম দিয়ে ২ মাসের সময় নিয়ে একটি বায়না দলিল সম্পাদন করা হলো।"
    },
    {
      term: "এজমালি (Joint Tenancy / Undivided Estate)",
      englishTerm: "Joint Ownership",
      category: "ভূমি আইন",
      definition: "উত্তরাধিকার সূত্রে বা যৌথ ক্রয়ের মাধ্যমে অর্জিত সম্পত্তি যা অংশীদারদের মধ্যে এখনো আইনগতভাবে ভাগ বা বণ্টন করা হয়নি।",
      simpleExplanation: "সহজ কথায়, একটি বড় জমি বা সম্পত্তি যখন একাধিক ভাই-বোন বা অংশীদারের নামে থাকে কিন্তু কার অংশ ঠিক কোন জায়গায় তা সরকারিভাবে মাপা বা বাটোয়ারা করা হয়নি, সেই অবিভক্ত যৌথ সম্পত্তিকে এজমালি সম্পত্তি বলা হয়।",
      example: "এজমালি খতিয়ানের জমি কেনার আগে বাটোয়ারা বা বণ্টননামা দলিল দেখে নেওয়া অত্যন্ত জরুরি।"
    },
    {
      term: "হলফনামা (Affidavit)",
      englishTerm: "Affidavit",
      category: "ব্যবসা ও দেওয়ানি",
      definition: "ম্যাজিস্ট্রেট বা নোটারি পাবলিকের সামনে শপথপূর্বক লিখিত আইনি সত্যপাঠ বা ঘোষণা।",
      simpleExplanation: "সহজ ভাষায়, যেকোনো সত্য তথ্য (যেমন: নিজের নাম পরিবর্তন, বৈবাহিক অবস্থা ঘোষণা বা দলিলের কোনো শর্তের অঙ্গীকার) সরকারি নোটারি বা ম্যাজিস্ট্রেটের সামনে ১০০ বা ২০০ টাকার স্ট্যাম্পে যে লিখিত হলফ বা শপথের মাধ্যমে ঘোষণা করা হয়, তাকে হলফনামা বলে।",
      example: "নামের বানান সংশোধন করার জন্য শাহীন নোটারি পাবলিকের মাধ্যমে একটি হলফনামা তৈরি করলেন।"
    },
    {
      term: "আরজেএসসি (RJSC)",
      englishTerm: "Registrar of Joint Stock Companies & Firms",
      category: "ব্যবসা ও দেওয়ানি",
      definition: "বাংলাদেশে অংশীদারি কারবার, লিমিটেড কোম্পানি এবং সোসাইটি নিবন্ধন ও নিয়ন্ত্রণের একমাত্র সরকারি কর্তৃপক্ষ।",
      simpleExplanation: "যৌথ মূলধনী কোম্পানি ও ফার্মসমূহের পরিদপ্তর। বাংলাদেশে যেকোনো প্রাইভেট বা পাবলিক লিমিটেড কোম্পানি আইনগতভাবে প্রতিষ্ঠা করতে হলে আরজেএসসি (RJSC) থেকে নাম ছাড়পত্র এবং সার্টিফিকেট অব ইনকর্পোরেশন সংগ্রহ করতে হয়।",
      example: "আইটি স্টার্টআপটির আইনি লাইসেন্সের জন্য আরজেএসসি থেকে কোম্পানির নাম নিবন্ধন করা হলো।"
    },
    {
      term: "নিকাহনামা / কাবিননামা",
      englishTerm: "Islamic Marriage Contract",
      category: "পারিবারিক আইন",
      definition: "মুসলিম বিবাহ আইন অনুযায়ী বর ও কনের মধ্যে সম্পাদিত ধর্মীয় ও আইনি চুক্তিপত্র যা বিবাহ রেজিস্ট্রারের মাধ্যমে নিবন্ধিত হয়।",
      simpleExplanation: "মুসলিম বিয়েতে দেনমোহর, শর্তাবলি এবং বর-কনের বিয়ের প্রমাণপত্র হিসেবে কাজ করা রেজিস্ট্রিকৃত আইনি ও ধর্মীয় দলিলকে কাবিননামা বা নিকাহনামা বলে। ভবিষ্যৎ সুরক্ষার জন্য এটি তাৎক্ষণিক নিবন্ধন করা বাধ্যতামূলক।",
      example: "বিয়ের পর দিনই কাজী অফিস থেকে সরকার নির্ধারিত ফি দিয়ে নিকাহনামার সার্টিফাইড কপি সংগ্রহ করা হলো।"
    }
  ];

  const filteredTerms = glossaryData.filter((item) => {
    const matchesSearch =
      item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.englishTerm && item.englishTerm.toLowerCase().includes(searchTerm.toLowerCase())) ||
      item.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.simpleExplanation.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedCategory === "all") return matchesSearch;
    return matchesSearch && item.category === selectedCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Search Header layout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="border-l-4 border-emerald-600 pl-4 py-1 text-left">
          <p className="text-xs font-bold text-emerald-700 mb-0.5">
            {lang === "bn" ? "আসসালামু আলাইকুম ও নমস্কার!" : "Assalamu Alaikum & Nomoshkar!"}
          </p>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600" />
            {lang === "bn" ? "নাগরিক আইনি ও কর অভিধান (Legal Dictionary)" : "Smart Citizen Legal & Tax Glossary"}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === "bn"
              ? "জটিল আইনি শব্দ, ভূমির পর্চার ভাষা এবং কর সংক্রান্ত গ্যারান্টিযুক্ত সহজ বাংলা অনুবাদ ও ব্যাখ্যা।"
              : "Simplified explanations of complex legal terminologies, land deeds, and taxation terms."
            }
          </p>
        </div>

        {/* Search Input bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={lang === "bn" ? "আইনি শব্দ বা টার্ম খুঁজুন (যেমন: খতিয়ান, TDS...)" : "Search legal terms or abbreviations..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition-all font-semibold"
          />
        </div>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2">
        {["all", "ভূমি আইন", "আয়কর", "পারিবারিক আইন", "ব্যবসা ও দেওয়ানি"].map((cat) => {
          let label = cat;
          if (lang === "en") {
            if (cat === "all") label = "All Words";
            else if (cat === "ভূমি আইন") label = "Land Law";
            else if (cat === "আয়কর") label = "Income Tax";
            else if (cat === "পারিবারিক আইন") label = "Family Law";
            else if (cat === "ব্যবসা ও দেওয়ানি") label = "Business & Civil";
          } else {
            if (cat === "all") label = "সকল শব্দাবলী";
          }
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                (cat === "all" && selectedCategory === "all") || selectedCategory === cat
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Glossary Term cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
        {filteredTerms.length > 0 ? (
          filteredTerms.map((item, idx) => {
            let displayCategory: string = item.category;
            if (lang === "en") {
              if (item.category === "ভূমি আইন") displayCategory = "Land Law";
              else if (item.category === "আয়কর") displayCategory = "Income Tax";
              else if (item.category === "পারিবারিক আইন") displayCategory = "Family Law";
              else if (item.category === "ব্যবসা ও দেওয়ানি") displayCategory = "Business & Civil";
            }
            return (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:border-slate-300 transition-all space-y-4 relative overflow-hidden"
              >
                {/* Corner Category Tag */}
                <span className="absolute top-4 right-4 text-[9px] font-black tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                  {displayCategory}
                </span>

                {/* Term names */}
                <div className="space-y-1 pr-14">
                  <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                    {item.term}
                  </h3>
                  {item.englishTerm && (
                    <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                      {item.englishTerm}
                    </p>
                  )}
                </div>

                {/* Official Definition */}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {lang === "bn" ? "সরকারি/আইনি সংজ্ঞা" : "Official / Legal Definition"}
                  </p>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.definition}</p>
                </div>

                {/* Simple Explanation */}
                <div className="space-y-1.5 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50">
                  <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                    <HelpCircle className="w-3 h-3" />
                    {lang === "bn" ? "সহজ বাংলায় ব্যাখ্যা" : "Simplified Explanation"}
                  </p>
                  <p className="text-xs text-slate-700 font-bold leading-relaxed">{item.simpleExplanation}</p>
                </div>

                {/* Practical Example */}
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {lang === "bn" ? "বাস্তব উদাহরণ (Use-case)" : "Practical Example (Use-case)"}
                  </p>
                  <p className="text-xs text-slate-600 font-semibold italic flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-[#006A4E] shrink-0" />
                    {item.example}
                  </p>
                </div>

              </div>
            );
          })
        ) : (
          <div className="col-span-1 md:col-span-2 py-12 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
            <p className="text-xs text-slate-500 font-semibold">
              {lang === "bn"
                ? "আপনার অনুসন্ধানের সাথে মেলে এমন কোনো আইনি শব্দ পাওয়া যায়নি।"
                : "No matching legal terms found for your search."
              }
            </p>
          </div>
        )}
      </div>

      {/* Helpful educational disclaimer */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-slate-500 flex items-start gap-3">
        <Award className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
        <p className="text-[10px] md:text-xs leading-relaxed font-semibold">
          <strong>{lang === "bn" ? "নাগরিক সচেতনতা তথ্য:" : "Civic Awareness Note:"}</strong>{" "}
          {lang === "bn"
            ? "এই অভিধানটি সাধারণ নাগরিকদের বোঝার সুবিধার্থে জটিল আইনের পরিভাষাগুলোকে সহজ করে ব্যাখ্যা করার উদ্দেশ্যে প্রস্তুত করা হয়েছে। যেকোনো সুনির্দিষ্ট মামলা বা আইনি বিবাদের ক্ষেত্রে বিজ্ঞ আইনজীবীর পরামর্শ নেওয়া বাঞ্ছনীয়।"
            : "This dictionary is compiled to simplify complex legal terminologies for the convenience of ordinary citizens. For any specific lawsuit or legal dispute, consulting a registered professional advocate is highly recommended."
          }
        </p>
      </div>

    </div>
  );
}
