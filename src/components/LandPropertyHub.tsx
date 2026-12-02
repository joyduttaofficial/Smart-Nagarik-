import React, { useState, useMemo } from "react";
import {
  MapPin,
  Calculator,
  Scale,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Landmark,
  Users,
  ArrowRightLeft,
  AlertCircle,
  BookOpen,
  Send,
  Loader2
} from "lucide-react";
import { postApiJson } from "../lib/apiClient";

interface LandPropertyHubProps {
  lang?: "bn" | "en";
  onOpenDraft?: () => void;
}

type LandSubTab = "converter" | "registration" | "faraid" | "checklist";

export default function LandPropertyHub({ lang = "bn", onOpenDraft }: LandPropertyHubProps) {
  const [subTab, setSubTab] = useState<LandSubTab>("converter");
  const locale = lang === "bn" ? "bn-BD" : "en-US";
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);

  // Land AI Q&A States
  const [landQuery, setLandQuery] = useState("");
  const [landAiAnswer, setLandAiAnswer] = useState("");
  const [landAiLoading, setLandAiLoading] = useState(false);

  const presetLandQuestions = lang === "en"
    ? [
        "CS, SA, RS vs BS Khatian difference?",
        "Heba Gift Deed vs Saf Kobla fees?",
        "5 checks before buying land in BD",
        "How to appeal rejected e-Mutation?",
        "Wife inheritance share under Faraid?"
      ]
    : [
        "CS, SA, RS ও BS খতিয়ান কী?",
        "হেবা দলিল বনাম সাফ-কবলা খরচ",
        "জমি কেনার আগে কী কী যাচাই করব?",
        "ই-নামজারি বাতিল হলে আপিল নিয়ম",
        "মুসলিম ফরায়েজ আইনে স্ত্রীর অংশ কত?"
      ];

  const handleAskLandAI = async (e?: React.FormEvent, presetQ?: string) => {
    if (e) e.preventDefault();
    const targetQ = (presetQ ?? landQuery).trim();
    if (!targetQ || landAiLoading) return;
    if (presetQ) setLandQuery(presetQ);
    setLandAiLoading(true);
    try {
      const { ok, data } = await postApiJson<{ text?: string }>("/api/chat", {
        message:
          lang === "en"
            ? `Answer clearly under Bangladesh Land Law, Registration rules, or Muslim Faraid: ${targetQ}`
            : `বাংলাদেশের ভূমি আইন, জমি রেজিস্ট্রেশন ও নামজারি নিয়ম অনুযায়ী সহজ ভাষায় উত্তর দিন: ${targetQ}`,
        history: [],
        lang,
      });
      setLandAiAnswer(
        (ok && data?.text) ||
          data?.error ||
          t(
            "Unable to load answer right now. Please try the official portals below.",
            "এই মুহূর্তে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          )
      );
    } catch (err: any) {
      setLandAiAnswer(
        err?.message === "REQUEST_TIMEOUT"
          ? t("AI response timed out. Please try again.", "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
          : t("Unable to reach the AI server right now.", "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
      );
    } finally {
      setLandAiLoading(false);
    }
  };

  // 1. Unit Converter State (Base = Square Feet)
  const [unitInputValue, setUnitInputValue] = useState<string>("1");
  const [unitType, setUnitType] = useState<
    "decimal" | "katha" | "bigha" | "acre" | "sqft" | "sqm" | "ajutangsho"
  >("katha");

  // Standard Bangladesh Conversion (1 Decimal = 435.6 sq ft; 1 Katha = 720 sq ft = 1.65289 Decimal; 1 Bigha = 20 Katha = 14400 sq ft; 1 Acre = 100 Decimal = 43560 sq ft; 1 Ajutangsho = 4.356 sq ft)
  const unitFactorsSqFt: Record<typeof unitType, number> = {
    decimal: 435.6,
    katha: 720,
    bigha: 14400,
    acre: 43560,
    sqft: 1,
    sqm: 10.7639104,
    ajutangsho: 4.356
  };

  const convertedUnits = useMemo(() => {
    const val = parseFloat(unitInputValue) || 0;
    const totalSqFt = val * unitFactorsSqFt[unitType];
    return {
      decimal: totalSqFt / 435.6,
      katha: totalSqFt / 720,
      bigha: totalSqFt / 14400,
      acre: totalSqFt / 43560,
      sqft: totalSqFt,
      sqm: totalSqFt / 10.7639104,
      ajutangsho: totalSqFt / 4.356
    };
  }, [unitInputValue, unitType]);

  // 2. Land Registration Cost Calculator State
  const [deedValue, setDeedValue] = useState<string>("2000000");
  const [deedType, setDeedType] = useState<"saf_kobla" | "heba" | "baina">("saf_kobla");
  const [zoneType, setZoneType] = useState<"dhaka_cc" | "other_cc" | "pourashava" | "union">("dhaka_cc");

  const regBreakdown = useMemo(() => {
    const val = Math.max(0, parseFloat(deedValue) || 0);
    if (deedType === "heba") {
      // Gift deed among blood relatives under Muslim/Family Law (fixed nominal govt fee structure)
      return {
        regFee: 100,
        stampDuty: 1000,
        localTax: 0,
        gainTax: 0,
        otherFee: 700,
        total: 1800,
        note: t(
          "Heba / Declaration of Gift among specified blood relatives carries fixed nominal Registration & Stamp fees regardless of property value.",
          "রক্তসম্পর্কীয় নির্দিষ্ট আত্মীয়দের মধ্যে হেবা বা দানপত্র দলিলে জমির মূল্য নির্বিশেষে সরকারি ফি ও স্ট্যাম্প নামমাত্র নির্ধারিত থাকে।"
        )
      };
    }

    if (deedType === "baina") {
      const regFee = val <= 500000 ? 500 : val <= 2000000 ? 1000 : 2000;
      const stampDuty = 300;
      const otherFee = 500;
      return {
        regFee,
        stampDuty,
        localTax: 0,
        gainTax: 0,
        otherFee,
        total: regFee + stampDuty + otherFee,
        note: t(
          "Earnest Money Agreement (Baina Deed) registration fee is tiered: 500 BDT (<=5L), 1000 BDT (5L-20L), 2000 BDT (>20L).",
          "বায়না দলিল রেজিস্ট্রেশন ফি: ৫ লাখ পর্যন্ত ৫০০ টাকা, ৫-২০ লাখ ১,০০০ টাকা এবং ২০ লাখের বেশি ২,০০০ টাকা।"
        )
      };
    }

    // Standard Sale Deed (Saf Kobla)
    const regFee = val * 0.01; // 1%
    const stampDuty = val * 0.015; // 1.5%
    const localTax = zoneType === "union" ? val * 0.03 : val * 0.02; // 2% City/Pourashava, 3% Union
    const gainTaxRate =
      zoneType === "dhaka_cc" ? 0.04 : zoneType === "other_cc" ? 0.03 : zoneType === "pourashava" ? 0.02 : 0.01;
    const gainTax = val * gainTaxRate;
    const otherFee = 1200; // E-fee, N-fee, court fee estimate

    return {
      regFee,
      stampDuty,
      localTax,
      gainTax,
      otherFee,
      total: regFee + stampDuty + localTax + gainTax + otherFee,
      note: t(
        "Estimated as per standard Bangladesh Registration & Finance Act rates (Source tax may vary slightly by Mouza category).",
        "বাংলাদেশ রেজিস্ট্রেশন ও অর্থ আইন অনুযায়ী প্রাক্কলিত হিসাব (মৌজাভেদে উৎস কর কিছুটা পরিবর্তিত হতে পারে)।"
      )
    };
  }, [deedValue, deedType, zoneType, lang]);

  // 3. Muslim Faraid / Inheritance Calculator State
  const [totalEstateDecimal, setTotalEstateDecimal] = useState<string>("100");
  const [heirHusband, setHeirHusband] = useState<boolean>(false);
  const [heirWives, setHeirWives] = useState<number>(1);
  const [heirSons, setHeirSons] = useState<number>(2);
  const [heirDaughters, setHeirDaughters] = useState<number>(1);
  const [heirFather, setHeirFather] = useState<boolean>(false);
  const [heirMother, setHeirMother] = useState<boolean>(true);

  const faraidShares = useMemo(() => {
    const estate = Math.max(0, parseFloat(totalEstateDecimal) || 0);
    const hasChild = heirSons > 0 || heirDaughters > 0;

    let spouseFrac = 0;
    if (heirHusband) {
      spouseFrac = hasChild ? 0.25 : 0.5;
    } else if (heirWives > 0) {
      spouseFrac = hasChild ? 0.125 : 0.25;
    }

    let motherFrac = 0;
    if (heirMother) {
      motherFrac = hasChild ? 1 / 6 : (!heirHusband && heirWives === 0 && !heirFather ? 1 / 3 : 1 / 6);
    }

    let fatherFixedFrac = 0;
    if (heirFather && hasChild) {
      fatherFixedFrac = 1 / 6;
    }

    const fixedUsed = spouseFrac + motherFrac + fatherFixedFrac;
    let remaining = Math.max(0, 1 - fixedUsed);

    let sonsTotalFrac = 0;
    let daughtersTotalFrac = 0;
    let fatherResidueFrac = 0;

    if (heirSons > 0) {
      // Asabah: Son gets 2x daughter
      const totalParts = heirSons * 2 + heirDaughters;
      sonsTotalFrac = totalParts > 0 ? remaining * ((heirSons * 2) / totalParts) : 0;
      daughtersTotalFrac = totalParts > 0 ? remaining * (heirDaughters / totalParts) : 0;
    } else if (heirDaughters > 0) {
      // Fixed shares for daughters if no son
      const targetDaughterFrac = heirDaughters === 1 ? 0.5 : 2 / 3;
      daughtersTotalFrac = Math.min(remaining, targetDaughterFrac);
      const afterDaughters = Math.max(0, remaining - daughtersTotalFrac);
      if (heirFather) {
        fatherResidueFrac = afterDaughters;
      } else {
        // Radd proportionally if no father/residuary
        const nonSpouseSum = motherFrac + daughtersTotalFrac;
        if (nonSpouseSum > 0 && afterDaughters > 0) {
          motherFrac += afterDaughters * (motherFrac / nonSpouseSum);
          daughtersTotalFrac += afterDaughters * (daughtersTotalFrac / nonSpouseSum);
        }
      }
    } else if (heirFather) {
      fatherResidueFrac = remaining;
    }

    const fatherTotalFrac = fatherFixedFrac + fatherResidueFrac;

    // Normalize if Awl occurs (sum > 1)
    const totalSum = spouseFrac + motherFrac + fatherTotalFrac + sonsTotalFrac + daughtersTotalFrac;
    const scale = totalSum > 1 ? 1 / totalSum : 1;

    const list: { label: string; count: number; totalPct: number; eachLand: number; totalLand: number }[] = [];
    if (heirHusband) {
      const f = spouseFrac * scale;
      list.push({ label: t("Husband", "স্বামী"), count: 1, totalPct: f * 100, eachLand: estate * f, totalLand: estate * f });
    } else if (heirWives > 0) {
      const f = spouseFrac * scale;
      list.push({ label: t("Wife / Wives", "স্ত্রী"), count: heirWives, totalPct: f * 100, eachLand: (estate * f) / heirWives, totalLand: estate * f });
    }
    if (heirMother) {
      const f = motherFrac * scale;
      list.push({ label: t("Mother", "মাতা"), count: 1, totalPct: f * 100, eachLand: estate * f, totalLand: estate * f });
    }
    if (heirFather) {
      const f = fatherTotalFrac * scale;
      list.push({ label: t("Father", "পিতা"), count: 1, totalPct: f * 100, eachLand: estate * f, totalLand: estate * f });
    }
    if (heirSons > 0) {
      const f = sonsTotalFrac * scale;
      list.push({ label: t("Son(s)", "পুত্র"), count: heirSons, totalPct: f * 100, eachLand: (estate * f) / heirSons, totalLand: estate * f });
    }
    if (heirDaughters > 0) {
      const f = daughtersTotalFrac * scale;
      list.push({ label: t("Daughter(s)", "কন্যা"), count: heirDaughters, totalPct: f * 100, eachLand: (estate * f) / heirDaughters, totalLand: estate * f });
    }

    const allocatedPct = list.reduce((a, b) => a + b.totalPct, 0);
    return { list, allocatedPct, remainingUnallocatedPct: Math.max(0, 100 - allocatedPct) };
  }, [totalEstateDecimal, heirHusband, heirWives, heirSons, heirDaughters, heirFather, heirMother, lang]);

  // 4. Buying Checklist State
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const toggleChecklist = (id: string) => {
    setCheckedItems((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const landChecklist = [
    {
      id: "cs_rs_bs",
      title: t("Verify Complete Chain of Khatians (CS → SA → RS → BS)", "সিএস, এসএ, আরএস ও সর্বশেষ বিএস খতিয়ানের ধারাবাহিকতা যাচাই"),
      desc: t("Confirm seller's ownership matches uninterrupted succession from CS/RS down to the latest BS/City Jorip record.", "বিক্রেতার মালিকানা সিএস/আরএস থেকে ধারাবাহিকভাবে সর্বশেষ বিএস বা মহানগর জরিপের সাথে মিল আছে কি না তা যাচাই করুন।")
    },
    {
      id: "mutation",
      title: t("Check Updated Namjari (Mutation) & DCR Receipt", "হালনাগাদ নামজারি (Mutation) খতিয়ান ও ডিসিআর রসিদ দেখা"),
      desc: t("Ensure the seller has completed mutation in their own name and has no pending objection cases.", "বিক্রেতার নিজ নামে নামজারি সম্পন্ন আছে এবং কোনো আপত্তি বা মিস কেস চলমান নেই তা নিশ্চিত হন।")
    },
    {
      id: "ldtax",
      title: t("Verify Latest Land Development Tax (Khajna Dakhila)", "সর্বশেষ বাংলা সন পর্যন্ত খাজনা (ই-দাখিলা) পরিশোধ যাচাই"),
      desc: t("Verify online at ldtax.gov.bd that government land revenue has been paid up to the current year.", "ldtax.gov.bd পোর্টালে বর্তমান বাংলা সন পর্যন্ত ভূমি উন্নয়ন কর পরিশোধিত কি না দেখে নিন।")
    },
    {
      id: "nec",
      title: t("Obtain Non-Encumbrance Certificate (NEC / দায়মুক্তি সনদ)", "সাব-রেজিস্ট্রি অফিস থেকে নির্দায় সনদ (NEC) সংগ্রহ"),
      desc: t("Inspect last 12–25 years index books at the Sub-Registry office to confirm the land is not mortgaged to a bank.", "জমিটি কোনো ব্যাংক বা প্রতিষ্ঠানে বন্ধক রাখা হয়েছে কি না তা জানতে ১২-২৫ বছরের তল্লাশি বা নির্দায় সনদ দেখুন।")
    },
    {
      id: "possession",
      title: t("Verify Physical Possession & Mouza Map Measurement", "সরেজমিনে বাস্তব দখল ও মৌজা ম্যাপ অনুযায়ী সীমানা মাপ"),
      desc: t("Visit the plot in person with an Amin/surveyor to confirm actual boundaries match the Mouza map.", "আমিন বা সার্ভেয়ারের মাধ্যমে সরেজমিনে জমির দখল, রাস্তা এবং মৌজা ম্যাপের দাগ অনুযায়ী সীমানা মেপে নিন।")
    }
  ];

  const landPortals = [
    { name: t("e-Porchia (Khatian Search)", "ই-পর্চা ও খতিয়ান অনুসন্ধান"), url: "https://eporcha.gov.bd", desc: t("Download certified CS/RS/BS records", "অনলাইনে খতিয়ান ও মৌজা ম্যাপ আবেদন") },
    { name: t("e-Namjari (Land Mutation)", "অনলাইন ই-নামজারি (Mutation)"), url: "https://mutation.land.gov.bd", desc: t("Apply & track land mutation", "জমি খারিজ/নামজারি আবেদন ও ট্র্যাকিং") },
    { name: t("LD Tax (Online Khajna)", "ভূমি উন্নয়ন কর (অনলাইন খাজনা)"), url: "https://ldtax.gov.bd", desc: t("Pay land tax & get e-Dakhila", "অনলাইনে খাজনা প্রদান ও ই-দাখিলা") },
    { name: t("Ministry of Land Portal", "ভূমি মন্ত্রণালয় ও হটলাইন ১৬১২২"), url: "https://land.gov.bd", desc: t("Official land law updates & 16122 support", "সরকারি ভূমি আইন ও ১৬১২২ সহায়তা") }
  ];

  return (
    <div className="space-y-6 text-left max-w-6xl mx-auto pb-12">
      {/* Clean Editorial Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
            <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Bangladesh Land & Property Toolkit", "বাংলাদেশ ভূমি ও সম্পত্তি সমাধান")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Free Instant Calculators", "লগইন ছাড়াই সরাসরি ব্যবহারযোগ্য")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("Land Measurement, Deed Cost & Inheritance Hub", "জমি পরিমাপ, দলিল খরচ ও উত্তরাধিকার হিসাব কেন্দ্র")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            {t(
              "Convert Katha/Bigha/Decimal accurately, estimate Bangladesh registration & stamp duty fees, compute Muslim Faraid shares, and inspect land records safely.",
              "সহজেই শতাংশ-কাঠা-বিঘা রূপান্তর, জমি রেজিস্ট্রেশন ও স্ট্যাম্প খরচ হিসাব, মুসলিম ফরায়েজ বণ্টন এবং নিরাপদে জমি কেনার সকল সরকারি তথ্য পান।"
            )}
          </p>
        </div>

        {onOpenDraft && (
          <button
            onClick={onOpenDraft}
            className="px-4 py-2.5 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <FileCheck2 className="w-4 h-4" />
            {t("Draft Legal Agreement", "জমি/ভাড়া দলিল খসড়া করুন")}
          </button>
        )}
      </div>

      {/* Interactive Segmented Sub-Navigation */}
      <div className="flex overflow-x-auto gap-2 pb-1">
        {[
          { id: "converter", label: t("Land Unit Converter", "জমি পরিমাপ কনভার্টার"), icon: ArrowRightLeft },
          { id: "registration", label: t("Deed Registration Cost", "দলিল ও রেজিস্ট্রি খরচ"), icon: Calculator },
          { id: "faraid", label: t("Inheritance (Faraid)", "উত্তরাধিকার / ফরায়েজ বণ্টন"), icon: Users },
          { id: "checklist", label: t("e-Porchia & Safe Buying", "ই-পর্চা ও জমি কেনার চেকলিস্ট"), icon: CheckCircle2 }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as LandSubTab)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 border ${
                active
                  ? "bg-[#006A4E] text-white border-[#006A4E]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LAND UNIT CONVERTER */}
      {subTab === "converter" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900">
              {t("Enter Land Area", "জমির পরিমাণ লিখুন")}
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">
                  {t("Select Input Unit", "একক নির্বাচন করুন")}
                </label>
                <select
                  value={unitType}
                  onChange={(e) => setUnitType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:border-[#006A4E]"
                >
                  <option value="katha">{t("Katha (কাঠা — 720 sq ft)", "কাঠা (৭২০ বর্গফুট)")}</option>
                  <option value="decimal">{t("Decimal / Shotangsho (শতাংশ — 435.6 sq ft)", "শতাংশ / ডিসিমেল (৪৩৫.৬ বর্গফুট)")}</option>
                  <option value="bigha">{t("Bigha (বিঘা — 20 Katha / 33 Decimal)", "বিঘা (২০ কাঠা / ৩৩ শতাংশ)")}</option>
                  <option value="acre">{t("Acre (একর — 100 Decimal)", "একর (১০০ শতাংশ)")}</option>
                  <option value="sqft">{t("Square Feet (বর্গফুট)", "বর্গফুট (Sq Ft)")}</option>
                  <option value="sqm">{t("Square Meter (বর্গমিটার)", "বর্গমিটার (Sq Meter)")}</option>
                  <option value="ajutangsho">{t("Ajutangsho (অযুতাংশ — 1/100 Decimal)", "অযুতাংশ (শতাংশের ১০০ ভাগের ১ ভাগ)")}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">
                  {t("Value", "পরিমাণ সংখ্যা")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={unitInputValue}
                  onChange={(e) => setUnitInputValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold tabular-nums text-slate-900 outline-none focus:border-[#006A4E]"
                  placeholder="1"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {["1", "5", "10", "33", "100"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setUnitInputValue(preset)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold tabular-nums cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">{t("Standard Bangladesh Metric Reference:", "সরকারি আদর্শ পরিমাপ সূত্র:")}</p>
              <p>{t("1 Decimal (শতাংশ) = 435.6 sq ft · 1 Katha = 720 sq ft (1.65 Decimal) · 1 Bigha = 20 Katha (33 Decimal) · 1 Acre = 100 Decimal", "১ শতাংশ = ৪৩৫.৬ বর্গফুট · ১ কাঠা = ৭২০ বর্গফুট (১.৬৫ শতাংশ) · ১ বিঘা = ২০ কাঠা (৩৩ শতাংশ) · ১ একর = ১০০ শতাংশ")}</p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: t("Decimal (শতাংশ / ডিসিমেল)", "শতাংশ (Decimal)"), value: convertedUnits.decimal, unit: t("Dec", "শতাংশ") },
              { label: t("Katha (কাঠা)", "কাঠা (Katha)"), value: convertedUnits.katha, unit: t("Katha", "কাঠা") },
              { label: t("Bigha (বিঘা)", "বিঘা (Bigha)"), value: convertedUnits.bigha, unit: t("Bigha", "বিঘা") },
              { label: t("Acre (একর)", "একর (Acre)"), value: convertedUnits.acre, unit: t("Acre", "একর") },
              { label: t("Square Feet (বর্গফুট)", "বর্গফুট (Sq. Ft.)"), value: convertedUnits.sqft, unit: "sq ft" },
              { label: t("Ajutangsho (অযুতাংশ — Khatian Share)", "অযুতাংশ (খতিয়ান হিসাব)"), value: convertedUnits.ajutangsho, unit: t("Ajut", "অযুতাংশ") }
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold text-[#006A4E] tabular-nums">
                    {item.value.toLocaleString(locale, { maximumFractionDigits: 3 })}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{item.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DEED REGISTRATION FEE CALCULATOR */}
      {subTab === "registration" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {t("Deed & Location Parameters", "দলিল ও এলাকার তথ্য দিন")}
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">
                {t("Deed Type", "দলিলের ধরন")}
              </label>
              <select
                value={deedType}
                onChange={(e) => setDeedType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:border-[#006A4E]"
              >
                <option value="saf_kobla">{t("Sale Deed (সাফ-কবলা / ক্রয় দলিল)", "সাফ-কবলা (জমি/ফ্ল্যাট ক্রয় দলিল)")}</option>
                <option value="heba">{t("Heba / Gift Deed (রক্তসম্পর্কীয় হেবা দলিল)", "হেবা / দানপত্র দলিল (রক্তসম্পর্কীয়)")}</option>
                <option value="baina">{t("Baina Deed (বায়না চুক্তিপত্র)", "বায়না দলিল (অগ্রিম ক্রয় চুক্তি)")}</option>
              </select>
            </div>

            {deedType === "saf_kobla" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">
                  {t("Area / Jurisdiction", "জমির অবস্থান (এলাকা)")}
                </label>
                <select
                  value={zoneType}
                  onChange={(e) => setZoneType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:border-[#006A4E]"
                >
                  <option value="dhaka_cc">{t("Dhaka City Corporation Area", "ঢাকা সিটি কর্পোরেশন এলাকা")}</option>
                  <option value="other_cc">{t("Other City Corporations (Ctg/Sylhet/etc.)", "অন্যান্য সিটি কর্পোরেশন এলাকা")}</option>
                  <option value="pourashava">{t("District / Upazila Pourashava", "পৌরসভা এলাকা")}</option>
                  <option value="union">{t("Union / Rural Area", "ইউনিয়ন / পল্লী এলাকা")}</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">
                {t("Declared Deed Value (BDT ৳)", "দলিলে উল্লিখিত জমির/ফ্ল্যাটের মূল্য (টাকা)")}
              </label>
              <input
                type="number"
                min="0"
                value={deedValue}
                onChange={(e) => setDeedValue(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold tabular-nums text-slate-900 outline-none focus:border-[#006A4E]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold text-slate-500 block">
                  {t("Estimated Total Government Cost", "আনুমানিক মোট সরকারি রেজিস্ট্রি খরচ")}
                </span>
                <p className="text-3xl font-bold text-[#006A4E] tabular-nums mt-1">
                  ৳ {Math.round(regBreakdown.total).toLocaleString(locale)}
                </p>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                {t("Sub-Registry Official Fee Breakdown", "খাতওয়ারি সরকারি ফি বিবরণী")}
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-sm">
              {[
                { label: t("Registration Fee (রেজিস্ট্রেশন ফি — ১%)", "রেজিস্ট্রেশন ফি"), val: regBreakdown.regFee },
                { label: t("Stamp Duty (স্ট্যাম্প শুল্ক — ১.৫%)", "স্ট্যাম্প ডিউটি"), val: regBreakdown.stampDuty },
                { label: t("Local Govt Tax (স্থানীয় সরকার কর — ২-৩%)", "স্থানীয় সরকার কর (সিটি/ইউনিয়ন)"), val: regBreakdown.localTax },
                { label: t("Source / Gain Tax (উৎস কর)", "উৎস কর (এলাকাভেদে)"), val: regBreakdown.gainTax },
                { label: t("E-Fee, N-Fee & Court Stamps", "ই-ফি, এন-ফি ও কোর্ট ফি (আনুমানিক)"), val: regBreakdown.otherFee }
              ].map((row, i) => (
                <div key={i} className="py-3 flex items-center justify-between">
                  <span className="text-slate-600 font-medium">{row.label}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ৳ {Math.round(row.val).toLocaleString(locale)}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{regBreakdown.note}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MUSLIM FARAID / INHERITANCE CALCULATOR */}
      {subTab === "faraid" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              {t("Estate & Surviving Heirs", "সম্পত্তি ও জীবিত ওয়ারিশদের তথ্য")}
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 block">
                {t("Total Land (in Decimal / শতাংশ) or Amount", "মোট জমির পরিমাণ (শতাংশ) বা টাকার অঙ্ক")}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={totalEstateDecimal}
                onChange={(e) => setTotalEstateDecimal(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold tabular-nums text-slate-900 outline-none focus:border-[#006A4E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={heirHusband}
                  onChange={(e) => {
                    setHeirHusband(e.target.checked);
                    if (e.target.checked) setHeirWives(0);
                  }}
                  className="accent-[#006A4E]"
                />
                {t("Husband Living", "স্বামী জীবিত")}
              </label>

              <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={heirFather}
                  onChange={(e) => setHeirFather(e.target.checked)}
                  className="accent-[#006A4E]"
                />
                {t("Father Living", "পিতা জীবিত")}
              </label>

              <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={heirMother}
                  onChange={(e) => setHeirMother(e.target.checked)}
                  className="accent-[#006A4E]"
                />
                {t("Mother Living", "মাতা জীবিত")}
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {!heirHusband && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">{t("Wives", "স্ত্রী সংখ্যা")}</label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    value={heirWives}
                    onChange={(e) => setHeirWives(Math.max(0, Math.min(4, parseInt(e.target.value) || 0)))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold tabular-nums"
                  />
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 block">{t("Sons", "পুত্র সংখ্যা")}</label>
                <input
                  type="number"
                  min="0"
                  value={heirSons}
                  onChange={(e) => setHeirSons(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 block">{t("Daughters", "কন্যা সংখ্যা")}</label>
                <input
                  type="number"
                  min="0"
                  value={heirDaughters}
                  onChange={(e) => setHeirDaughters(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t("Faraid Distribution Breakdown", "মুসলিম ফরায়েজ আইন অনুযায়ী সম্পত্তি বণ্টন")}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t("Calculated under Bangladesh Muslim Family Law (Faraid) principles.", "বাংলাদেশে প্রচলিত মুসলিম উত্তরাধিকার (ফরায়েজ) আইন অনুযায়ী স্বয়ংক্রিয় হিসাব।")}
              </p>
            </div>

            {faraidShares.list.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                {t("Select at least one surviving heir on the left.", "হিসাব দেখতে বাম দিকে অন্তত একজন জীবিত ওয়ারিশ নির্বাচন করুন।")}
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                <div className="bg-slate-50 px-4 py-2.5 grid grid-cols-4 font-bold text-slate-600 border-b border-slate-200">
                  <span>{t("Heir", "ওয়ারিশ")}</span>
                  <span className="text-center">{t("Total Share %", "মোট অংশ (%)")}</span>
                  <span className="text-center">{t("Per Person", "প্রত্যেকে পাবেন")}</span>
                  <span className="text-right">{t("Group Total", "মোট পরিমাণ")}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {faraidShares.list.map((row, idx) => (
                    <div key={idx} className="px-4 py-3 grid grid-cols-4 items-center text-slate-800">
                      <span className="font-bold">
                        {row.label} {row.count > 1 ? `(${row.count})` : ""}
                      </span>
                      <span className="text-center tabular-nums font-semibold text-slate-600">
                        {row.totalPct.toFixed(2)}%
                      </span>
                      <span className="text-center tabular-nums font-bold text-[#006A4E]">
                        {row.eachLand.toLocaleString(locale, { maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-right tabular-nums font-semibold">
                        {row.totalLand.toLocaleString(locale, { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
              {t(
                "Note: Special cases involving siblings, grandparents, or grandchildren (under Muslim Family Laws Ordinance 1961 Section 4) may require verification by a civil advocate.",
                "বিঃদ্রঃ ১৯৬১ সালের মুসলিম পারিবারিক আইন অধ্যাদেশের ৪ ধারা (মৃত সন্তানের ওয়ারিশ) বা ভাই-বোনের হিস্যা যুক্ত থাকলে চূড়ান্ত বণ্টননামার পূর্বে অভিজ্ঞ আইনজীবীর পরামর্শ নিন।"
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SAFE LAND BUYING CHECKLIST & PORTALS */}
      {subTab === "checklist" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {t("Safe Land Purchase Verification Checklist", "জমি বা ফ্ল্যাট কেনার আগে ৫টি জরুরি যাচাই")}
              </h3>
              <span className="text-xs font-bold text-[#006A4E] tabular-nums">
                {checkedItems.length} / {landChecklist.length} {t("Verified", "যাচাই সম্পন্ন")}
              </span>
            </div>

            <div className="space-y-3">
              {landChecklist.map((item) => {
                const done = checkedItems.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                      done ? "bg-emerald-50/50 border-[#006A4E]/40" : "bg-slate-50/50 border-slate-200 hover:bg-white"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleChecklist(item.id)}
                      className="mt-1 accent-[#006A4E] w-4 h-4 shrink-0"
                    />
                    <div className="space-y-1">
                      <p className={`text-sm font-bold ${done ? "text-[#006A4E]" : "text-slate-900"}`}>{item.title}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#006A4E]" />
              {t("Official Bangladesh Land Portals", "সরকারি ভূমি পোর্টালসমূহ")}
            </h3>
            <div className="space-y-3">
              {landPortals.map((p, idx) => (
                <a
                  key={idx}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-[#006A4E]/50 rounded-xl transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{p.name}</span>
                    <ExternalLink className="w-4 h-4 text-[#006A4E] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{p.desc}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Quick Land & Faraid AI Desk with 1-Click Questions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#006A4E]" />
              {t("Ask Land, Khatian & Faraid AI Instantly", "জমি, খতিয়ান, নামজারি বা ফরায়েজ নিয়ে সরাসরি প্রশ্ন করুন")}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t("Click any common land question below or type your own:", "নিচের যেকোনো অটো-প্রশ্নে ক্লিক করুন অথবা আপনার প্রশ্ন লিখুন:")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {presetLandQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={landAiLoading}
              onClick={() => handleAskLandAI(undefined, q)}
              className="px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-[#006A4E]/50 text-slate-700 hover:text-[#006A4E] rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => handleAskLandAI(e)} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={landQuery}
            onChange={(e) => setLandQuery(e.target.value)}
            placeholder={t(
              "e.g. How to apply for e-Mutation or calculate Mouza fee?",
              "যেমন: অনলাইনে ই-পর্চা বা নামজারির আবেদন করতে কী কী কাগজ লাগে?"
            )}
            className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:border-[#006A4E]"
          />
          <button
            type="submit"
            disabled={landAiLoading || !landQuery.trim()}
            className="px-5 py-2.5 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            {landAiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{t("Ask Land AI", "উত্তর জানুন")}</span>
          </button>
        </form>

        {landAiAnswer && (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {landAiAnswer}
          </div>
        )}
      </div>
    </div>
  );
}
