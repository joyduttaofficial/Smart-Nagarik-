import React, { useState } from "react";
import { ArrowRight, Send, Loader2, MapPin, Scale, Receipt, FileEdit, Bot, CheckCircle2 } from "lucide-react";
import { postApiJson } from "../lib/apiClient";

interface SmartNagorikHeroProps {
  onStartApp: () => void;
  onOpenServices: (subView: string) => void;
  onOpenDemoVideo: () => void;
  lang?: "bn" | "en";
}

export default function SmartNagorikHero({
  onStartApp,
  onOpenServices,
  onOpenDemoVideo,
  lang = "bn"
}: SmartNagorikHeroProps) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);

  const [quickPrompt, setQuickPrompt] = useState("");
  const [quickLoading, setQuickLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "ai" | "user"; text: string }>>(() =>
    lang === "en"
      ? [
          {
            sender: "ai",
            text: "Assalamu Alaikum & Nomoshkar! Welcome to Smart Nagorik Bangladesh. Ask any question about land mutation, Bangladesh laws, tax e-Return, or official services—no login needed."
          },
          {
            sender: "user",
            text: "How many decimals make 1 Katha in Bangladesh, and what is the e-Porchia fee?"
          },
          {
            sender: "ai",
            text: "1 Katha equals 1.65 decimals (720 sq ft). Official e-Porchia certified copy fee is 100 BDT online at eporcha.gov.bd."
          }
        ]
      : [
          {
            sender: "ai",
            text: "আসসালামু আলাইকুম ও নমস্কার! লগইন ছাড়াই বাংলাদেশের জমি-জমা, প্রচলিত আইন, আয়কর রিটার্ন বা সরকারি সেবা সম্পর্কে যেকোনো প্রশ্ন সরাসরি করুন।"
          },
          {
            sender: "user",
            text: "বাংলাদেশে ১ কাঠায় কত শতাংশ জমি হয় এবং ই-নামজারি করতে কী কী লাগে?"
          },
          {
            sender: "ai",
            text: "বাংলাদেশে ১ কাঠা = ১.৬৫ শতাংশ (৭২০ বর্গফুট)। ই-নামজারির জন্য এনআইডি, মূল দলিল, খতিয়ান ও সর্বশেষ খাজনার রসিদ দিয়ে mutation.land.gov.bd পোর্টালে আবেদন করতে হয়।"
          }
        ]
  );

  const quickQuestions = lang === "en"
    ? [
        "How many decimals per Katha?",
        "How to file NBR e-Return?",
        "Tenant rights in BD law",
        "Land e-Mutation cost & steps",
        "e-Passport official fees"
      ]
    : [
        "১ কাঠায় কত শতাংশ?",
        "ই-রিটার্ন জমার নিয়ম কী?",
        "বাড়ি ভাড়া নিয়ন্ত্রণ আইন",
        "নামজারি খরচ ও কাগজপত্র",
        "ই-পাসপোর্ট ফি কত?"
      ];

  const handleSendChat = async (e?: React.FormEvent, presetQuestion?: string) => {
    if (e) e.preventDefault();
    const textToSend = (presetQuestion ?? quickPrompt).trim();
    if (!textToSend || quickLoading) return;

    setChatMessages((prev) => [...prev, { sender: "user", text: textToSend }]);
    if (!presetQuestion) setQuickPrompt("");
    setQuickLoading(true);

    try {
      const { ok, data } = await postApiJson<{ text?: string }>("/api/chat", {
        message: textToSend,
        history: [],
        lang,
      });
      if (ok && data?.text) {
        setChatMessages((prev) => [...prev, { sender: "ai", text: data.text }]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text:
              data?.error ||
              t(
                "Could not reach AI right now. Try opening the dedicated Land, Law, or Tax modules directly below.",
                "এই মুহূর্তে এআই উত্তর তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন বা নিচের মডিউল ব্যবহার করুন।"
              )
          }
        ]);
      }
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            err?.message === "REQUEST_TIMEOUT"
              ? t("AI response timed out. Please try again.", "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।")
              : t("Unable to reach the AI server right now. Please try again.", "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।")
        }
      ]);
    } finally {
      setQuickLoading(false);
    }
  };

  return (
    <section className="w-full bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden text-left">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* LEFT COLUMN: Clear Proposition & Direct Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#006A4E]">
              <span>{t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("Bangladesh Digital Citizen Platform", "স্মার্ট নাগরিক বাংলাদেশ")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("No Login Required", "লগইন ছাড়াই সরাসরি ব্যবহার")}</span>
              <span aria-hidden="true">·</span>
              <span>{t("100% Open Access", "সম্পূর্ণ ফ্রি এক্সেস")}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-950 tracking-tight leading-[1.18] [text-wrap:balance]">
              {lang === "bn" ? (
                <>
                  বাংলাদেশের <span className="text-[#006A4E]">আইন, জমি, ট্যাক্স রিটার্ন</span> ও সকল নাগরিক সেবা—এক প্ল্যাটফর্মে।
                </>
              ) : (
                <>
                  Bangladesh <span className="text-[#006A4E]">Law, Land, Tax Return</span> & Civic Services—All in One Place.
                </>
              )}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
              {t(
                "No account or sign-up needed. Immediately calculate land shares & deed fees, browse Bangladesh laws, compute NBR e-Return tax & VAT, draft legal notices, and verify official government portals.",
                "কোনো আলাদা লগইন বা অ্যাকাউন্ট খোলার ঝামেলা ছাড়াই সরাসরি ব্যবহার করুন জমি পরিমাপ ও ফরায়েজ ক্যালকুলেটর, বাংলাদেশের প্রচলিত আইন, এনবিআর আয়কর ও ভ্যাট হিসাব, দলিল ও জিডি খসড়া এবং সব সরকারি সেবার ডিরেক্টরি।"
              )}
            </p>
          </div>

          {/* Instant Quick-Launch Pills for Key Citizen Suites */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onStartApp}
                className="px-6 py-3.5 bg-[#006A4E] hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{t("Explore All Services", "সকল সুবিধা ও সেবা দেখুন")}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenDemoVideo}
                className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-xl text-sm transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Bot className="w-4 h-4 text-[#006A4E]" />
                <span>{t("Ask AI Citizen Assistant", "এআই সহকারীর সাথে কথা বলুন")}</span>
              </button>
            </div>

            {/* Direct 1-Click Tool Access Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {[
                { id: "land", icon: MapPin, label: t("Land & Faraid", "জমি ও ফরায়েজ") },
                { id: "law", icon: Scale, label: t("BD Laws & Rights", "বাংলাদেশ আইন") },
                { id: "tax", icon: Receipt, label: t("Tax & e-Return", "ট্যাক্স রিটার্ন") },
                { id: "draft", icon: FileEdit, label: t("Deed & e-GD", "দলিল ও জিডি") }
              ].map((shortcut) => {
                const Icon = shortcut.icon;
                return (
                  <button
                    key={shortcut.id}
                    onClick={() => onOpenServices(shortcut.id)}
                    className="p-3 bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-[#006A4E]/50 rounded-xl text-left transition-colors cursor-pointer flex items-center gap-2.5"
                  >
                    <Icon className="w-4 h-4 text-[#006A4E] shrink-0" />
                    <span className="text-xs font-bold text-slate-800 truncate">{shortcut.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trust & Open Access Summary Strip */}
          <div className="pt-5 border-t border-slate-200 grid grid-cols-3 gap-4">
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E] tabular-nums">12+</p>
              <p className="text-xs text-slate-500 font-medium">
                {t("Direct Interactive Tools", "সরাসরি ব্যবহারযোগ্য টুলস")}
              </p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E] tabular-nums">0</p>
              <p className="text-xs text-slate-500 font-medium">
                {t("Login Required", "লগইন বা ফি ছাড়াই উন্মুক্ত")}
              </p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-[#006A4E]">বাংলা / EN</p>
              <p className="text-xs text-slate-500 font-medium">
                {t("Instant Bilingual Switch", "তাৎক্ষণিক ভাষা পরিবর্তন")}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Interactive AI Citizen Console */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between min-h-[440px]">
          <div className="pb-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {t("Instant Citizen AI Desk", "তাৎক্ষণিক নাগরিক এআই ডেস্ক")}
              </h2>
              <p className="text-xs text-slate-500">
                {t("Click a quick question below or type your own", "নিচের অটো-প্রশ্নে ক্লিক করুন অথবা নিজে লিখে প্রশ্ন করুন")}
              </p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-[#006A4E] shrink-0" />
          </div>

          <div className="flex-1 py-3 space-y-3 overflow-y-auto max-h-[260px]">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`p-3 rounded-xl max-w-[88%] text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-[#006A4E] text-white font-semibold"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {quickLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#006A4E]" />
                <span>{t("Preparing accurate Bangladesh civic answer...", "সঠিক উত্তর তৈরি হচ্ছে...")}</span>
              </div>
            )}
          </div>

          {/* 1-Click Automatic Quick Questions */}
          <div className="pt-2.5 pb-2 border-t border-slate-200 space-y-1.5">
            <p className="text-[11px] font-bold text-slate-500">
              {t("1-Click Auto Questions:", "এক ক্লিকে অটো প্রশ্ন জিজ্ঞাসা করুন:")}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={quickLoading}
                  onClick={() => handleSendChat(undefined, q)}
                  className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-[#006A4E]/50 text-slate-700 hover:text-[#006A4E] rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={(e) => handleSendChat(e)} className="pt-2 flex items-center gap-2">
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder={t("Ask about land law, e-Return, e-Porchia...", "জমির আইন, ট্যাক্স বা পাসপোর্ট নিয়ে প্রশ্ন লিখুন...")}
              className="flex-1 bg-white border border-slate-300 focus:border-[#006A4E] px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-900 outline-none"
            />
            <button
              type="submit"
              disabled={quickLoading || !quickPrompt.trim()}
              className="p-2.5 bg-[#006A4E] hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-xl cursor-pointer transition-colors shrink-0"
              aria-label={t("Send question", "প্রশ্ন পাঠান")}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
