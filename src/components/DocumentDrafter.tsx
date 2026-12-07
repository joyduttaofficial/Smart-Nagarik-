import React, { useState } from "react";
import { LoadingSkeleton } from "./ui/Motion";
import { DocumentTemplate } from "../types";
import { postApiJson } from "../lib/apiClient";
import { FileEdit, Clipboard, Download, ArrowLeft, Loader2, Sparkles, AlertCircle, Check, Pencil, Eye } from "lucide-react";

interface DocumentDrafterProps {
  lang?: "bn" | "en";
}

export default function DocumentDrafter({ lang = "bn" }: DocumentDrafterProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [draftResult, setDraftResult] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const t = (en: string, bn: string) => (lang === "en" ? en : bn);

  const templates: DocumentTemplate[] = [
    {
      id: "rent-agreement",
      name: t("House Rent Agreement", "বাসা ভাড়া চুক্তিপত্র"),
      description: t(
        "Legally structured residential house rent agreement between landlord and tenant under Bangladesh law.",
        "বাড়িওয়ালা এবং ভাড়াটিয়ার মধ্যে সম্পাদিত বাসা ভাড়ার পূর্ণাঙ্গ আইনি চুক্তিপত্র খসড়া।"
      ),
      fields: [
        { key: "landlordName", label: t("Landlord Name", "বাড়িওয়ালার নাম"), placeholder: t("e.g. Md. Abdur Rahman", "যেমন: মোঃ আব্দুর রহমান"), type: "text", required: true },
        { key: "tenantName", label: t("Tenant Name", "ভাড়াটিয়ার নাম"), placeholder: t("e.g. Hasibul Hasan", "যেমন: হাসিবুল হাসান"), type: "text", required: true },
        { key: "address", label: t("Full Property Address", "ভাড়া দেওয়া বাসার পূর্ণ ঠিকানা"), placeholder: t("Flat 3B, House 42, Road 5, Dhanmondi, Dhaka", "ফ্ল্যাট ৩বি, হোল্ডিং ৪২, রোড ৫, ধানমন্ডি, ঢাকা"), type: "textarea", required: true },
        { key: "monthlyRent", label: t("Monthly Rent (BDT)", "মাসিক ভাড়া (টাকা)"), placeholder: "15,000", type: "text", required: true },
        { key: "advanceAmount", label: t("Security Advance (BDT)", "অগ্রিম জামানত (টাকা)"), placeholder: "30,000", type: "text", required: true },
        { key: "startDate", label: t("Effective Start Date", "চুক্তি কার্যকরের তারিখ"), placeholder: t("e.g. 01 December 2026", "যেমন: ০১ ডিসেম্বর, ২০২৬"), type: "text", required: true }
      ]
    },
    {
      id: "land-baina",
      name: t("Land Sale Agreement (Baina Deed Draft)", "জমির বায়না চুক্তিপত্র (Baina Draft)"),
      description: t(
        "Preliminary earnest-money land purchase agreement draft between buyer and seller with schedule details.",
        "জমি বা ফ্ল্যাট ক্রয়ের পূর্বে অগ্রিম বায়না বাবদ ক্রেতা ও বিক্রেতার মধ্যকার চুক্তিনামার খসড়া।"
      ),
      fields: [
        { key: "sellerName", label: t("Seller Name", "বিক্রেতার নাম"), placeholder: t("Seller full name & father's name", "বিক্রেতার নাম ও পিতার নাম"), type: "text", required: true },
        { key: "buyerName", label: t("Buyer Name", "ক্রেতার নাম"), placeholder: t("Buyer full name & NID", "ক্রেতার নাম ও এনআইডি নম্বর"), type: "text", required: true },
        { key: "landSchedule", label: t("Mouza, Khatian & Dag No", "মৌজা, খতিয়ান ও দাগ নম্বর (তফসিল)"), placeholder: t("Mouza, RS/BS Khatian, Dag No & Decimal", "মৌজার নাম, আরএস/বিএস খতিয়ান, দাগ নং ও জমির পরিমাণ"), type: "textarea", required: true },
        { key: "totalPrice", label: t("Agreed Total Price (BDT)", "নির্ধারিত মোট মূল্য (টাকা)"), placeholder: "25,00,000", type: "text", required: true },
        { key: "earnestMoney", label: t("Advance Paid Today (Baina)", "আজকের প্রদত্ত বায়নার টাকা"), placeholder: "5,00,000", type: "text", required: true },
        { key: "closingPeriod", label: t("Registration Timeline", "চূড়ান্ত রেজিস্ট্রির সময়সীমা"), placeholder: t("e.g. Within 90 days", "যেমন: আগামী ৯০ দিনের মধ্যে"), type: "text", required: true }
      ]
    },
    {
      id: "gd-draft",
      name: t("Police General Diary (e-GD)", "পুলিশ জিডি আবেদন (e-GD)"),
      description: t(
        "Formal General Diary draft for lost certificates, NID, passport, mobile phone, or safety threats.",
        "সার্টিফিকেট, পাসপোর্ট, জাতীয় পরিচয়পত্র বা মোবাইল ফোন হারিয়ে যাওয়ার সাধারণ ডায়েরি (GD) খসড়া।"
      ),
      fields: [
        { key: "policeStation", label: t("Police Station Name", "থানার নাম"), placeholder: t("e.g. Ramna Model Thana, Dhaka", "যেমন: রমনা মডেল থানা, ঢাকা"), type: "text", required: true },
        { key: "applicantName", label: t("Applicant Name", "আবেদনকারীর নাম"), placeholder: t("e.g. Sumaiya Akter", "যেমন: সুমাইয়া আক্তার"), type: "text", required: true },
        { key: "fatherName", label: t("Father / Spouse Name", "পিতা/স্বামীর নাম"), placeholder: t("e.g. Md. Abul Kalam", "যেমন: মোঃ আবুল কালাম"), type: "text", required: true },
        { key: "nid", label: t("NID Number", "জাতীয় পরিচয়পত্র (NID) নম্বর"), placeholder: "1234567890", type: "text", required: true },
        { key: "lostItem", label: t("Lost Item Details", "হারিয়ে যাওয়া জিনিসের বিবরণ"), placeholder: t("SSC original certificate / mobile model & IMEI", "মূল সার্টিফিকেট / মোবাইল মডেল ও আইএমইআই"), type: "textarea", required: true },
        { key: "lostDetails", label: t("Place & Time of Incident", "ঘটনার স্থান ও সময়"), placeholder: t("Place, date and approximate time", "তারিখ, আনুমানিক সময় ও হারানোর স্থান"), type: "textarea", required: true }
      ]
    },
    {
      id: "heirship-cert",
      name: t("Warishan / Heirship Certificate Application", "ওয়ারিশান সনদ / উত্তরাধিকার আবেদন"),
      description: t(
        "Application to Union Parishad Chairman or City Corporation Councilor for official Warishan (Succession) Certificate.",
        "ইউনিয়ন পরিষদ চেয়ারম্যান বা সিটি কর্পোরেশন কাউন্সিলর বরাবর ওয়ারিশান সনদ প্রাপ্তির আবেদনপত্র।"
      ),
      fields: [
        { key: "authority", label: t("Mayor / Councilor / Chairman Office", "কাউন্সিলর / চেয়ারম্যান কার্যালয়"), placeholder: t("Ward No / Union Parishad & District", "ওয়ার্ড নং / ইউনিয়ন পরিষদ ও জেলা"), type: "text", required: true },
        { key: "applicantName", label: t("Applicant Name & Relation", "আবেদনকারীর নাম ও সম্পর্ক"), placeholder: t("Name (Son/Daughter/Wife)", "নাম ও মৃত ব্যক্তির সাথে সম্পর্ক"), type: "text", required: true },
        { key: "deceasedInfo", label: t("Deceased Person Name & Death Date", "মৃত ব্যক্তির নাম ও মৃত্যুর তারিখ"), placeholder: t("Full name, NID & date of death", "মৃত ব্যক্তির পূর্ণ নাম, এনআইডি ও মৃত্যুর তারিখ"), type: "textarea", required: true },
        { key: "heirsList", label: t("List of All Heirs with Age & Relation", "সকল জীবিত ওয়ারিশের তালিকা ও বয়স"), placeholder: t("1. Wife (55), 2. Son (30), 3. Daughter (26)", "১. স্ত্রী (৫৫), ২. পুত্র (৩০), ৩. কন্যা (২৬)"), type: "textarea", required: true }
      ]
    },
    {
      id: "consumer-complaint",
      name: t("Consumer Rights Complaint (DNCRP)", "ভোক্তা অধিকার অভিযোগ পত্র"),
      description: t(
        "Formal complaint letter to DNCRP for overpricing, expired/adulterated goods, or e-commerce fraud.",
        "মেয়াদোত্তীর্ণ বা ভেজাল পণ্য এবং অতিরিক্ত মূল্য নেওয়ার বিরুদ্ধে ভোক্তা অধিদপ্তরে অভিযোগ।"
      ),
      fields: [
        { key: "applicantName", label: t("Complainant Name", "অভিযোগকারীর নাম"), placeholder: t("Your full name & phone", "আপনার নাম ও মোবাইল নম্বর"), type: "text", required: true },
        { key: "shopName", label: t("Shop / Company Name", "অভিযুক্ত ব্যবসা প্রতিষ্ঠানের নাম"), placeholder: t("Business or online page name", "প্রতিষ্ঠান বা অনলাইন পেজের নাম"), type: "text", required: true },
        { key: "shopAddress", label: t("Shop Address", "অভিযুক্ত প্রতিষ্ঠানের ঠিকানা"), placeholder: t("Full location", "পূর্ণ ঠিকানা"), type: "textarea", required: true },
        { key: "incidentDate", label: t("Date of Purchase/Incident", "ঘটনার তারিখ"), placeholder: t("Date", "তারিখ"), type: "text", required: true },
        { key: "details", label: t("Violation & Receipt Details", "প্রতারণা ও রসিদের বিবরণ"), placeholder: t("Overcharged MRP / expired item details", "পণ্যের নির্ধারিত দামের চেয়ে বেশি নেওয়া বা প্রতারণার বিবরণ"), type: "textarea", required: true }
      ]
    },
    {
      id: "legal-notice",
      name: t("Formal Legal Notice", "আইনি নোটিশ (Legal Notice)"),
      description: t(
        "Warning legal notice draft for loan recovery, breach of contract, or unpaid employment dues.",
        "পাওনা টাকা আদায়, চুক্তি ভঙ্গ বা বকেয়া বেতন আদায়ের প্রাথমিক আইনি সতর্কীকরণ নোটিশ।"
      ),
      fields: [
        { key: "senderName", label: t("Sender Name", "প্রেরকের নাম"), placeholder: t("Your name", "আপনার নাম"), type: "text", required: true },
        { key: "receiverName", label: t("Recipient Name", "প্রাপকের নাম (যাকে নোটিশ দেওয়া হচ্ছে)"), placeholder: t("Recipient name & address", "প্রাপকের নাম ও ঠিকানা"), type: "text", required: true },
        { key: "issue", label: t("Subject / Core Dispute", "নোটিশের মূল বিষয়"), placeholder: t("e.g. Recovery of due payment / contract breach", "যেমন: পাওনা টাকা পরিশোধ প্রসঙ্গে"), type: "textarea", required: true },
        { key: "details", label: t("Facts & Notice Period", "ঘটনা ও সময়সীমার বিবরণ"), placeholder: t("Dates, amounts, and 15-day compliance window", "লেনদেনের তারিখ, পরিমাণ ও ১৫ দিনের মধ্যে সমাধানের দাবি"), type: "textarea", required: true }
      ]
    }
  ];

  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setDraftResult("");

    try {
      const { ok, data } = await postApiJson<{ draft?: string }>("/api/draft", {
        documentType: selectedTemplate?.name,
        details: { ...formData, preferredLanguage: lang === "en" ? "English" : "Bengali" }
      });

      if (ok && data?.draft) {
        setDraftResult(data.draft);
      } else {
        setError(data?.error || t("Failed to generate draft. Please try again.", "খসড়া তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"));
      }
    } catch (err: any) {
      setError(
        err?.message === "REQUEST_TIMEOUT"
          ? t("AI request timed out. Please try again.", "উত্তর তৈরি হতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
          : t("Unable to reach server. Please check your connection.", "সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না।")
      );
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(draftResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    const element = document.createElement("a");
    const file = new Blob([draftResult], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${selectedTemplate?.id || "draft"}_smart_nagorik.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setFormData({});
    setDraftResult("");
    setError("");
  };

  return (
    <div className="space-y-6 text-left max-w-6xl mx-auto pb-12">
      {!selectedTemplate && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
            <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Automated Legal Drafter", "স্বয়ংক্রিয় আইনি দলিল ও আবেদন খসড়া")}</span>
            <span aria-hidden="true">·</span>
            <span>{t("Instant Download & Edit", "সরাসরি এডিট ও ডাউনলোড")}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("Draft Legal Agreements, Land Baina, Warishan & Police GD", "বাসা ভাড়া, জমির বায়না, ওয়ারিশান, পুলিশ জিডি ও আইনি নোটিশ তৈরি করুন")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {t(
              "Select a document below, fill in simple details, and generate a ready-to-use legal draft without logging in.",
              "নিচের যেকোনো টেমপ্লেট বেছে নিয়ে সাধারণ তথ্য দিন—লগইন ছাড়াই মুহূর্তে প্রস্তুত হয়ে যাবে সম্পূর্ণ আবেদন বা চুক্তিপত্র।"
            )}
          </p>
        </div>
      )}

      {!selectedTemplate && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setSelectedTemplate(tpl);
                setFormData({});
              }}
              className="bg-white border border-slate-200 hover:border-[#006A4E] rounded-2xl p-5 text-left cursor-pointer transition-colors flex flex-col justify-between group"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-emerald-50 text-[#006A4E] w-fit mb-3.5">
                  <FileEdit className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">{tpl.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{tpl.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#006A4E]">
                <span>{t("Fill Details", "তথ্য পূরণ করুন")}</span>
                <span>→</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedTemplate && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
            <button
              onClick={resetForm}
              className="p-2 hover:bg-slate-200/70 rounded-xl text-slate-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1">
              <h3 className="text-base font-bold text-slate-900">{selectedTemplate.name}</h3>
              <p className="text-xs text-slate-500">{t("Document Draft Generator", "খসড়া তৈরির ফর্ম")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="lg:col-span-5 p-6 space-y-5">
              <form onSubmit={handleGenerate} className="space-y-4">
                {selectedTemplate.fields.map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5">
                      {field.label}
                      {field.required && <span className="text-rose-500">*</span>}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        required={field.required}
                        rows={3}
                        placeholder={field.placeholder}
                        value={formData[field.key] || ""}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="w-full text-sm p-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#006A4E]"
                      />
                    ) : (
                      <input
                        type={field.type}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={formData[field.key] || ""}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="w-full text-sm p-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#006A4E]"
                      />
                    )}
                  </div>
                ))}

                {error && (
                  <div className="flex gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-[#006A4E]/60 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t("Generating Draft...", "খসড়া তৈরি হচ্ছে...")}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      {t("Generate Legal Draft", "খসড়া তৈরি করুন")}
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-slate-50/50 p-6 flex flex-col min-h-[400px]">
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8" role="status" aria-live="polite">
                  <Loader2 className="w-8 h-8 text-[#006A4E] animate-spin mb-3" />
                  <p className="text-sm font-semibold text-slate-700 mb-1">
                    {t("Preparing your professional legal draft...", "আপনার দলিলের খসড়া প্রস্তুত করা হচ্ছে...")}
                  </p>
                  {/* Document-shaped placeholder so the panel is never blank */}
                  <div className="w-full max-w-md mt-6 bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-left" aria-hidden="true">
                    <LoadingSkeleton className="h-4 w-1/2 mx-auto" />
                    <LoadingSkeleton className="h-3 w-1/3" />
                    <LoadingSkeleton className="h-3 w-full" />
                    <LoadingSkeleton className="h-3 w-11/12" />
                    <LoadingSkeleton className="h-3 w-full" />
                    <LoadingSkeleton className="h-3 w-4/5" />
                    <LoadingSkeleton className="h-3 w-2/5 mt-4" />
                  </div>
                </div>
              ) : draftResult ? (
                <div className="sn-page-enter flex-1 flex flex-col h-full space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white border border-slate-200 p-3 rounded-xl gap-3">
                    <span className="text-xs font-bold text-slate-700">{t("Generated Draft Ready", "আপনার খসড়া প্রস্তুত")}</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold py-1.5 px-3 rounded-lg border cursor-pointer ${
                          isEditing ? "bg-amber-600 text-white border-transparent" : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {isEditing ? <Eye className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                        {isEditing ? t("Preview", "রিভিউ") : t("Edit", "এডিট")}
                      </button>

                      <button
                        onClick={copyToClipboard}
                        className="inline-flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-[#006A4E]" /> : <Clipboard className="w-3.5 h-3.5" />}
                        {copied ? t("Copied", "কপি হয়েছে") : t("Copy", "কপি")}
                      </button>

                      <button
                        onClick={downloadTxt}
                        className="inline-flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-lg bg-[#006A4E] hover:bg-emerald-800 text-white cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t("Download", "ডাউনলোড")}
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <textarea
                      value={draftResult}
                      onChange={(e) => setDraftResult(e.target.value)}
                      className="flex-1 w-full p-5 text-sm leading-relaxed text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#006A4E] resize-y min-h-[380px]"
                    />
                  ) : (
                    <div className="flex-1 p-5 bg-white border border-slate-200 rounded-xl text-slate-800 overflow-y-auto max-h-[500px]">
                      <pre className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 font-sans">{draftResult}</pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 border border-dashed border-slate-300 rounded-xl">
                  <FileEdit className="w-10 h-10 text-slate-300 mb-3" />
                  <p className="text-sm font-semibold text-slate-600 mb-1">{t("No Draft Generated Yet", "কোনো খসড়া তৈরি করা হয়নি")}</p>
                  <p className="text-xs text-slate-500 max-w-xs">
                    {t("Complete the fields on the left and click Generate Legal Draft.", "বাম দিকের ফর্ম পূরণ করে \"খসড়া তৈরি করুন\" বাটনে ক্লিক করুন।")}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
