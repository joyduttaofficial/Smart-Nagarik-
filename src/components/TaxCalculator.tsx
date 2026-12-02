import React, { useState } from "react";
import { Calculator, Percent, ShieldCheck, BookOpen, AlertCircle, RefreshCw, Download, ExternalLink, Receipt, Send, Loader2 } from "lucide-react";
import { postApiJson } from "../lib/apiClient";

interface SlabBreakdown {
  slab: string;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
}

interface TaxCalculatorProps {
  lang?: "bn" | "en";
}

export default function TaxCalculator({ lang = "bn" }: TaxCalculatorProps) {
  const [mode, setMode] = useState<"income_tax" | "vat_calculator">("income_tax");

  // Income Tax States
  const [category, setCategory] = useState<string>("general");
  const [zone, setZone] = useState<"dhaka_ctg" | "other_city" | "outside_city">("dhaka_ctg");
  const [annualIncome, setAnnualIncome] = useState<string>("");
  const [investments, setInvestments] = useState<string>("");
  const [calculated, setCalculated] = useState<boolean>(false);

  const locale = lang === "bn" ? "bn-BD" : "en-US";
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);

  const [taxFreeThreshold, setTaxFreeThreshold] = useState<number>(350000);
  const [totalTaxableIncome, setTotalTaxableIncome] = useState<number>(0);
  const [grossTax, setGrossTax] = useState<number>(0);
  const [rebate, setRebate] = useState<number>(0);
  const [netTax, setNetTax] = useState<number>(0);
  const [minimumTaxApplied, setMinimumTaxApplied] = useState<number>(0);
  const [slabsBreakdown, setSlabsBreakdown] = useState<SlabBreakdown[]>([]);

  // VAT Calculator States
  const [vatBaseAmount, setVatBaseAmount] = useState<string>("10000");
  const [vatRate, setVatRate] = useState<number>(15);
  const [vatMode, setVatMode] = useState<"exclusive" | "inclusive">("exclusive");

  // Tax & VAT AI Quick Q&A States
  const [taxQuery, setTaxQuery] = useState<string>("");
  const [taxAiAnswer, setTaxAiAnswer] = useState<string>("");
  const [taxAiLoading, setTaxAiLoading] = useState<boolean>(false);

  const presetTaxQuestions = lang === "en"
    ? [
        "Who must file a Zero Return?",
        "Freelancer tax exemption & 2.5% incentive",
        "Investment tax rebate on DPS/Savings",
        "15% vs 7.5% VAT & BIN registration",
        "Penalty for late e-Return filing in BD"
      ]
    : [
        "জিরো-রিটার্ন কারা ও কেন দেবেন?",
        "ফ্রিল্যান্সারদের আয়কর ও ২.৫% প্রণোদনা",
        "সঞ্চয়পত্র ও ডিপিএস কর রেয়াত হিসাব",
        "১৫% বনাম ৭.৫% ভ্যাট ও BIN নিয়ম",
        "রিটার্ন দাখিল না করলে জরিমানা কত?"
      ];

  const handleAskTaxAI = async (e?: React.FormEvent, presetQ?: string) => {
    if (e) e.preventDefault();
    const targetQ = (presetQ ?? taxQuery).trim();
    if (!targetQ || taxAiLoading) return;
    if (presetQ) setTaxQuery(presetQ);
    setTaxAiLoading(true);
    try {
      const { ok, data } = await postApiJson<{ text?: string }>("/api/chat", {
        message:
          lang === "en"
            ? `Explain clearly under Bangladesh NBR Income Tax & VAT laws: ${targetQ}`
            : `বাংলাদেশ এনবিআর আয়কর ও ভ্যাট আইন অনুযায়ী সহজ ভাষায় উত্তর দিন: ${targetQ}`,
        history: [],
        lang,
      });
      setTaxAiAnswer(
        (ok && data?.text) ||
          data?.error ||
          t(
            "Unable to load answer right now. Use etaxnbr.gov.bd for official e-Return filing.",
            "এই মুহূর্তে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          )
      );
    } catch (err: any) {
      setTaxAiAnswer(
        err?.message === "REQUEST_TIMEOUT"
          ? t("AI response timed out. Please try again.", "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
          : t("Unable to reach the AI server right now.", "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
      );
    } finally {
      setTaxAiLoading(false);
    }
  };

  const minTaxByZone = zone === "dhaka_ctg" ? 5000 : zone === "other_city" ? 4000 : 3000;

  const handleReset = () => {
    setAnnualIncome("");
    setInvestments("");
    setCalculated(false);
    setSlabsBreakdown([]);
    setMinimumTaxApplied(0);
  };

  const calculateTax = (e: React.FormEvent) => {
    e.preventDefault();
    const incomeVal = parseFloat(annualIncome) || 0;
    const investVal = parseFloat(investments) || 0;

    let threshold = 350000;
    if (category === "female_senior") threshold = 400000;
    else if (category === "disabled") threshold = 475000;
    else if (category === "freedom_fighter") threshold = 500000;

    setTaxFreeThreshold(threshold);
    const taxableIncome = Math.max(0, incomeVal);
    setTotalTaxableIncome(taxableIncome);

    if (taxableIncome <= threshold) {
      setGrossTax(0);
      setRebate(0);
      setNetTax(0);
      setMinimumTaxApplied(0);
      setSlabsBreakdown([
        {
          slab: t(`Initial Tax-Free Limit (৳${threshold.toLocaleString(locale)})`, `প্রথম করমুক্ত সীমা (৳${threshold.toLocaleString(locale)})`),
          rate: 0,
          taxableAmount: taxableIncome,
          taxAmount: 0
        }
      ]);
      setCalculated(true);
      return;
    }

    let remainingTaxable = taxableIncome - threshold;
    let tempGrossTax = 0;
    const tempSlabs: SlabBreakdown[] = [
      {
        slab: t("First Tax-Free Portion", "করমুক্ত প্রথম অংশ"),
        rate: 0,
        taxableAmount: threshold,
        taxAmount: 0
      }
    ];

    const slabs = [
      { limit: 100000, rate: 5, name: t("Next ৳1,00,000", "পরবর্তী ৳১,০০,০০০") },
      { limit: 300000, rate: 10, name: t("Next ৳3,00,000", "পরবর্তী ৳৩,০০,০০০") },
      { limit: 400000, rate: 15, name: t("Next ৳4,00,000", "পরবর্তী ৳৪,০০,০০০") },
      { limit: 500000, rate: 20, name: t("Next ৳5,00,000", "পরবর্তী ৳৫,০০,০০০") },
      { limit: Infinity, rate: 25, name: t("Remaining Taxable Income", "অবশিষ্ট করযোগ্য আয়") }
    ];

    for (const slab of slabs) {
      if (remainingTaxable <= 0) break;
      const currentSlabTaxable = Math.min(remainingTaxable, slab.limit);
      const currentSlabTax = (currentSlabTaxable * slab.rate) / 100;
      tempGrossTax += currentSlabTax;
      tempSlabs.push({
        slab: slab.name,
        rate: slab.rate,
        taxableAmount: currentSlabTaxable,
        taxAmount: currentSlabTax
      });
      remainingTaxable -= currentSlabTaxable;
    }

    const maxEligibleInvestment = taxableIncome * 0.2;
    const eligibleInvestment = Math.min(investVal, maxEligibleInvestment);
    const tempRebate = eligibleInvestment * 0.15;
    const computedAfterRebate = Math.max(0, tempGrossTax - tempRebate);
    const finalPayable = Math.max(minTaxByZone, computedAfterRebate);

    setGrossTax(tempGrossTax);
    setRebate(tempRebate);
    setMinimumTaxApplied(computedAfterRebate < minTaxByZone ? minTaxByZone : 0);
    setNetTax(finalPayable);
    setSlabsBreakdown(tempSlabs);
    setCalculated(true);
  };

  const downloadTaxReport = () => {
    const lines = [
      "Smart Nagorik Bangladesh — Income Tax Estimation Report",
      `Annual Income: BDT ${totalTaxableIncome.toLocaleString("en-US")}`,
      `Tax-Free Limit: BDT ${taxFreeThreshold.toLocaleString("en-US")}`,
      `Gross Tax: BDT ${grossTax.toLocaleString("en-US")}`,
      `Investment Rebate: BDT ${rebate.toLocaleString("en-US")}`,
      `Minimum Tax Rule: ${minimumTaxApplied > 0 ? `Applied (BDT ${minimumTaxApplied})` : "Not Triggered"}`,
      `Net Payable Tax: BDT ${netTax.toLocaleString("en-US")}`,
      "",
      "File Online e-Return at: https://etaxnbr.gov.bd"
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bd_income_tax_summary.txt";
    a.click();
  };

  // VAT computation
  const rawAmt = Math.max(0, parseFloat(vatBaseAmount) || 0);
  const vatExclusiveBase = vatMode === "exclusive" ? rawAmt : rawAmt / (1 + vatRate / 100);
  const vatAmountVal = vatMode === "exclusive" ? rawAmt * (vatRate / 100) : rawAmt - vatExclusiveBase;
  const vatTotalVal = vatExclusiveBase + vatAmountVal;

  return (
    <div className="space-y-6 text-left max-w-6xl mx-auto pb-12">
      {/* Clean Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
            <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("NBR e-Return & VAT Toolkit", "এনবিআর আয়কর রিটার্ন ও ভ্যাট সমাধান")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Bangladesh Finance Act Rules", "বাংলাদেশ আয়কর আইন")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("Income Tax Return & Business VAT Calculator", "আয়কর রিটার্ন (e-Return) ও ব্যবসায়িক ভ্যাট ক্যালকুলেটর")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {t(
              "Calculate slab-wise income tax, investment rebates, minimum regional tax, or business VAT instantly without login.",
              "জাতীয় রাজস্ব বোর্ড (NBR) অনুযায়ী আপনার বাৎসরিক আয়কর স্ল্যাব, রেয়াত, জিরো-রিটার্ন এবং ভ্যাট সহজেই হিসাব করুন।"
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setMode("income_tax")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
              mode === "income_tax" ? "bg-[#006A4E] text-white border-[#006A4E]" : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            {t("Income Tax Return", "আয়কর রিটার্ন হিসাব")}
          </button>
          <button
            onClick={() => setMode("vat_calculator")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
              mode === "vat_calculator" ? "bg-[#006A4E] text-white border-[#006A4E]" : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            {t("VAT & Business", "ভ্যাট (VAT) ক্যালকুলেটর")}
          </button>
        </div>
      </div>

      {mode === "income_tax" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Calculator className="w-5 h-5 text-[#006A4E]" />
              <span className="font-bold text-slate-900">{t("Income & Taxpayer Information", "আয় ও করদাতার তথ্য")}</span>
            </div>

            <form onSubmit={calculateTax} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600">{t("Taxpayer Category", "করদাতার ধরন")}</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { val: "general", title: t("General Taxpayer (Male under 65)", "সাধারণ করদাতা (পুরুষ, অনূর্ধ্ব ৬৫)"), sub: t("Tax-Free: ৳3,50,000", "করমুক্ত সীমা: ৳৩,৫০,০০০") },
                    { val: "female_senior", title: t("Female or Senior Citizen (65+)", "নারী করদাতা ও জ্যেষ্ঠ নাগরিক (৬৫+)"), sub: t("Tax-Free: ৳4,00,000", "করমুক্ত সীমা: ৳৪,০০,০০০") },
                    { val: "disabled", title: t("Person with Disability", "প্রতিবন্ধী ব্যক্তি"), sub: t("Tax-Free: ৳4,75,000", "করমুক্ত সীমা: ৳৪,৭৫,০০০") },
                    { val: "freedom_fighter", title: t("Gazetted War-wounded Freedom Fighter", "গেজেটভুক্ত যুদ্ধাহত মুক্তিযোদ্ধা"), sub: t("Tax-Free: ৳5,00,000", "করমুক্ত সীমা: ৳৫,০০,০০০") }
                  ].map((opt) => (
                    <label
                      key={opt.val}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                        category === opt.val
                          ? "border-[#006A4E] bg-emerald-50/40 text-[#006A4E]"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={opt.val}
                        checked={category === opt.val}
                        onChange={(e) => setCategory(e.target.value)}
                        className="accent-[#006A4E]"
                      />
                      <div>
                        <p>{opt.title}</p>
                        <p className="text-[11px] opacity-75 font-normal mt-0.5 tabular-nums">{opt.sub}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">
                  {t("Tax Area (Minimum Tax Zone)", "কর অঞ্চল (ন্যূনতম কর নির্ধারণের জন্য)")}
                </label>
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value as any)}
                  className="w-full text-xs sm:text-sm p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 outline-none focus:border-[#006A4E]"
                >
                  <option value="dhaka_ctg">{t("Dhaka / Chattogram City Corp (Min ৳5,000)", "ঢাকা ও চট্টগ্রাম সিটি কর্পোরেশন (ন্যূনতম ৳৫,০০০)")}</option>
                  <option value="other_city">{t("Other City Corporations (Min ৳4,000)", "অন্যান্য সিটি কর্পোরেশন (ন্যূনতম ৳৪,০০০)")}</option>
                  <option value="outside_city">{t("Outside City Corp / District (Min ৳3,000)", "সিটি কর্পোরেশনের বাইরের এলাকা (ন্যূনতম ৳৩,০০০)")}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="annualIncome" className="text-xs font-bold text-slate-600 flex items-center justify-between">
                  <span>{t("Total Annual Income (৳)", "বার্ষিক মোট আয় (৳)")}</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">৳</span>
                  <input
                    id="annualIncome"
                    type="number"
                    required
                    placeholder={t("e.g. 550000", "যেমন: ৫৫০০০০")}
                    value={annualIncome}
                    onChange={(e) => setAnnualIncome(e.target.value)}
                    className="w-full text-sm pl-8 pr-4 py-2.5 border border-slate-200 rounded-xl tabular-nums font-bold focus:outline-hidden focus:border-[#006A4E]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    { label: t("Zero Return (৳3.2L)", "জিরো রিটার্ন (৩.২ লাখ)"), inc: "320000", inv: "0" },
                    { label: t("৳6.5L + ৳1L DPS", "৬.৫ লাখ + ১ লাখ ডিপিএস"), inc: "650000", inv: "100000" },
                    { label: t("৳12L Executive", "১২ লাখ আয়"), inc: "1200000", inv: "200000" }
                  ].map((sample) => (
                    <button
                      key={sample.inc}
                      type="button"
                      onClick={() => {
                        setAnnualIncome(sample.inc);
                        setInvestments(sample.inv);
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-[#006A4E] rounded-lg text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="investments" className="text-xs font-bold text-slate-600 flex items-center justify-between">
                  <span>{t("Annual Eligible Investment (৳)", "বার্ষিক বিনিয়োগ — ডিপিএস/সঞ্চয়পত্র (৳)")}</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">৳</span>
                  <input
                    id="investments"
                    type="number"
                    placeholder={t("Optional (for 15% tax rebate)", "ঐচ্ছিক (১৫% কর রেয়াতের জন্য)")}
                    value={investments}
                    onChange={(e) => setInvestments(e.target.value)}
                    className="w-full text-sm pl-8 pr-4 py-2.5 border border-slate-200 rounded-xl tabular-nums font-bold focus:outline-hidden focus:border-[#006A4E]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t("Reset", "রিসেট")}
                </button>
                <button
                  type="submit"
                  className="flex-[2] py-2.5 px-4 bg-[#006A4E] hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {t("Calculate Tax", "ট্যাক্স হিসাব করুন")}
                </button>
              </div>
            </form>
          </div>

          {/* Result panel */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
            {!calculated ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/50">
                <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-[#006A4E] mb-4">
                  <Percent className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-1">
                  {t("Ready for Instant NBR Tax Calculation", "আয়কর ও জিরো-রিটার্ন যাচাইয়ের জন্য প্রস্তুত")}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  {t(
                    "Enter your annual income and investments on the left and click Calculate Tax.",
                    "বাম দিকের ফরমে আপনার বার্ষিক আয় এবং বিনিয়োগের তথ্য দিয়ে \"ট্যাক্স হিসাব করুন\" বাটনে ক্লিক করুন।"
                  )}
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block">
                      {netTax === 0
                        ? t("Zero Return Eligible (No Tax Payable)", "জিরো-রিটার্ন যোগ্য (কোনো আয়কর প্রদেয় নয়)")
                        : t("Estimated Net Tax Payable", "প্রদেয় নিট আয়কর")}
                    </span>
                    <p className="text-3xl font-bold text-[#006A4E] mt-1 tabular-nums">
                      ৳ {Math.round(netTax).toLocaleString(locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={downloadTaxReport}
                      className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t("Save Summary", "রিপোর্ট ডাউনলোড")}
                    </button>
                    <a
                      href="https://etaxnbr.gov.bd"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-[#006A4E] hover:bg-emerald-800 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <span>e-Return</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="p-6 space-y-5 flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50">
                      <span className="text-xs text-slate-500 block">{t("Gross Tax", "মোট কর")}</span>
                      <span className="text-base font-bold text-slate-800 tabular-nums">৳ {Math.round(grossTax).toLocaleString(locale)}</span>
                    </div>
                    <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50">
                      <span className="text-xs text-slate-500 block">{t("Investment Rebate", "বিনিয়োগ রেয়াত")}</span>
                      <span className="text-base font-bold text-emerald-700 tabular-nums">- ৳ {Math.round(rebate).toLocaleString(locale)}</span>
                    </div>
                    <div className="border border-[#006A4E]/30 rounded-xl p-3.5 bg-emerald-50/30">
                      <span className="text-xs text-slate-600 block">
                        {minimumTaxApplied > 0 ? t("Minimum Tax Rule", "ন্যূনতম কর নিয়ম") : t("Final Payable", "নিট প্রদেয় কর")}
                      </span>
                      <span className="text-base font-bold text-[#006A4E] tabular-nums">৳ {Math.round(netTax).toLocaleString(locale)}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#006A4E]" />
                      {t("Slab-wise Tax Breakdown", "ধাপভিত্তিক আয়কর স্ল্যাব বিশ্লেষণ")}
                    </span>
                    <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                      <div className="bg-slate-50 px-3 py-2.5 border-b border-slate-200 grid grid-cols-4 font-bold text-slate-600">
                        <span className="col-span-2">{t("Slab", "স্ল্যাব")}</span>
                        <span className="text-center">{t("Amount", "আয়ের অংশ")}</span>
                        <span className="text-right">{t("Tax", "কর")}</span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {slabsBreakdown.map((item, idx) => (
                          <div key={idx} className="px-3 py-2.5 grid grid-cols-4 text-slate-700 font-medium">
                            <span className="col-span-2">
                              {item.slab} <span className="text-slate-400">({item.rate}%)</span>
                            </span>
                            <span className="text-center tabular-nums">৳ {item.taxableAmount.toLocaleString(locale)}</span>
                            <span className="text-right font-bold text-slate-900 tabular-nums">৳ {Math.round(item.taxAmount).toLocaleString(locale)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
                    <p className="font-bold text-slate-800 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
                      {t("Online e-Return Filing Reminder", "অনলাইন ই-রিটার্ন জমার নিয়ম")}
                    </p>
                    <p>
                      {t(
                        "Even if your tax is ৳0 (below threshold), submitting a Zero Return at etaxnbr.gov.bd gives you an instant Tax Return Acknowledgment Slip (PSR) needed for bank loans, flat/land registration, and utility connections.",
                        "আপনার প্রদেয় কর ০ টাকা হলেও etaxnbr.gov.bd পোর্টালে জিরো-রিটার্ন জমা দিলে তাৎক্ষণিক PSR সনদ পাবেন, যা ব্যাংক ঋণ, জমি রেজিস্ট্রেশন ও ট্রেড লাইসেন্সের জন্য বাধ্যতামূলক।"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p>
                {t(
                  "Estimated calculation for citizen guidance. Consult a certified Income Tax Practitioner (ITP) for complex corporate audits.",
                  "এটি প্রাথমিক ধারণার জন্য প্রাক্কলিত হিসাব। চূড়ান্ত ও কর্পোরেট রিটার্নের জন্য নিবন্ধিত আয়কর আইনজীবীর (ITP) পরামর্শ নিন।"
                )}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#006A4E]" />
              {t("Business VAT Calculation", "ব্যবসায়িক ভ্যাট (VAT) হিসাব")}
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">{t("Amount (BDT ৳)", "পণ্যের বা সেবার মূল্য (টাকা)")}</label>
              <input
                type="number"
                min="0"
                value={vatBaseAmount}
                onChange={(e) => setVatBaseAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-base font-bold tabular-nums outline-none focus:border-[#006A4E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">{t("Bangladesh VAT Slab Rate", "বাংলাদেশ ভ্যাট হার")}</label>
              <select
                value={vatRate}
                onChange={(e) => setVatRate(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-[#006A4E]"
              >
                <option value={15}>{t("15% — Standard VAT Rate", "১৫% — আদর্শ ভ্যাট হার")}</option>
                <option value={10}>{t("10% — Specific Commercial Services", "১০% — নির্ধারিত বাণিজ্যিক সেবা")}</option>
                <option value={7.5}>{t("7.5% — Retail / Restaurant / Construction", "৭.৫% — হোটেল/রেস্তোরাঁ ও খুচরা বিক্রয়")}</option>
                <option value={5}>{t("5% — Super Shop / Essential Trade", "৫% — সুপার শপ ও স্থানীয় ব্যবসা")}</option>
                <option value={2}>{t("2% — Petroleum / Utility Supply", "২% — বিশেষ সরবরাহ সেবা")}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVatMode("exclusive")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  vatMode === "exclusive" ? "bg-[#006A4E] text-white border-[#006A4E]" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {t("Add VAT (+)", "মূল্যের সাথে ভ্যাট যোগ (+)")}
              </button>
              <button
                type="button"
                onClick={() => setVatMode("inclusive")}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  vatMode === "inclusive" ? "bg-[#006A4E] text-white border-[#006A4E]" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {t("Extract Included VAT", "মূল্যের ভেতরের ভ্যাট বের করুন")}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500 block">{t("Net Value (Excl. VAT)", "মূল মূল্য (ভ্যাট ছাড়া)")}</span>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
                  ৳ {vatExclusiveBase.toLocaleString(locale, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-slate-500 block">{t(`VAT Amount (${vatRate}%)`, `ভ্যাট পরিমাণ (${vatRate}%)`)}</span>
                <p className="text-xl font-bold text-amber-700 tabular-nums mt-1">
                  ৳ {vatAmountVal.toLocaleString(locale, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-4 bg-emerald-50/40 border border-[#006A4E]/30 rounded-xl">
                <span className="text-xs text-slate-600 block">{t("Total Invoice Value", "মোট বিল (ভ্যাটসহ)")}</span>
                <p className="text-xl font-bold text-[#006A4E] tabular-nums mt-1">
                  ৳ {vatTotalVal.toLocaleString(locale, { maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-600 space-y-0.5">
                <p className="font-bold text-slate-800">{t("Official NBR e-VAT & BIN Portal", "অফিশিয়াল এনবিআর ই-ভ্যাট ও BIN নিবন্ধন")}</p>
                <p>{t("Register BIN or submit monthly VAT 9.1 returns online at vat.gov.bd", "অনলাইনে ভ্যাট নিবন্ধন (BIN) ও মাসিক ৯.১ রিটার্ন দাখিল করুন vat.gov.bd পোর্টালে।")}</p>
              </div>
              <a
                href="https://vat.gov.bd"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5"
              >
                <span>vat.gov.bd</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
      {/* Quick Tax, Zero-Return & VAT AI Desk */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#006A4E]" />
            {t("Ask NBR e-Return, Tax & VAT AI Instantly", "আয়কর রিটার্ন, জিরো-রিটার্ন ও ভ্যাট নিয়ে সরাসরি প্রশ্ন করুন")}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {t("Click any common question below for instant explanation:", "নিচের যেকোনো অটো-প্রশ্নে ক্লিক করে তাৎক্ষণিক উত্তর জানুন:")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {presetTaxQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={taxAiLoading}
              onClick={() => handleAskTaxAI(undefined, q)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-[#006A4E]/50 text-slate-700 hover:text-[#006A4E] rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => handleAskTaxAI(e)} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={taxQuery}
            onChange={(e) => setTaxQuery(e.target.value)}
            placeholder={t(
              "e.g. How to get PSR slip from etaxnbr.gov.bd?",
              "যেমন: অনলাইনে ই-রিটার্ন থেকে PSR সনদ কীভাবে ডাউনলোড করব?"
            )}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#006A4E]"
          />
          <button
            type="submit"
            disabled={taxAiLoading || !taxQuery.trim()}
            className="px-5 py-2.5 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            {taxAiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{t("Ask Tax AI", "উত্তর জানুন")}</span>
          </button>
        </form>

        {taxAiAnswer && (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {taxAiAnswer}
          </div>
        )}
      </div>
    </div>
  );
}
