// Action cards proposed by the AI Agent. Nothing happens until the citizen
// confirms: each card has an explicit confirm button and a cancel button, and
// multi-step actions (filing a grievance) ask again at every step.

import React, { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { ArrowRight, CheckCircle2, ClipboardList, FileWarning, MapPin, PhoneCall, X } from "lucide-react";
import { db } from "../lib/firebase";
import { postApiJson } from "../lib/apiClient";
import { addTrackerItem } from "../lib/tracker";
import { TypingIndicator } from "./ui/Motion";

export type AgentAction =
  | { type: "open_tool"; target: string; reason: string }
  | { type: "open_district"; districtId: string; nameBn: string; nameEn: string }
  | { type: "prepare_grievance"; areaName: string; authorityType: string; description: string }
  | { type: "call_helpline"; number: string; labelBn: string; labelEn: string }
  | { type: "add_tracker_item"; service: string; referenceNo: string; followUpDate: string };

export type AgentNavigate = (target: string, districtId?: string) => void;

const TOOL_NAMES: Record<string, [string, string]> = {
  land: ["Land & Faraid hub", "জমি ও ফরায়েজ হাব"],
  law: ["Laws & citizen rights", "আইন ও নাগরিক অধিকার"],
  govt_directory: ["Government portals directory", "সরকারি সেবা ডিরেক্টরি"],
  guides: ["Citizen service guides", "নাগরিক সেবা নির্দেশিকা"],
  tax: ["Income tax & VAT calculator", "আয়কর ও ভ্যাট ক্যালকুলেটর"],
  draft: ["Legal document drafter", "দলিল ও আবেদন খসড়া"],
  health: ["Government healthcare guide", "সরকারি স্বাস্থ্যসেবা গাইড"],
  cyber: ["Cyber shield & scam checker", "সাইবার নিরাপত্তা ও স্ক্যাম শিল্ড"],
  agri: ["Agriculture & SME hub", "কৃষি ও ক্ষুদ্র উদ্যোক্তা হাব"],
  document: ["Contract risk scanner", "চুক্তিপত্র ঝুঁকি স্ক্যানার"],
  grievance: ["Civic grievance centre", "নাগরিক অভিযোগ কেন্দ্র"],
  locker: ["Digital document locker", "ডিজিটাল ডকুমেন্ট লকার"],
  tracker: ["Application tracker", "আবেদন ট্র্যাকার"],
  open_data: ["Bangladesh open data", "বাংলাদেশ ওপেন ডেটা পরিসংখ্যান"],
  sos: ["Emergency SOS & helplines", "জরুরি এসওএস ও হেল্পলাইন"],
};

const AUTHORITY_LABELS: Record<string, [string, string]> = {
  city_corporation: ["City Corporation", "সিটি কর্পোরেশন"],
  municipality: ["Municipality (Pourashava)", "পৌরসভা"],
  union_parishad: ["Union Parishad", "ইউনিয়ন পরিষদ"],
};

type CardState = "pending" | "done" | "cancelled";

export default function AgentActions({
  actions,
  lang,
  onNavigate,
}: {
  actions: AgentAction[];
  lang: "bn" | "en";
  onNavigate?: AgentNavigate;
}) {
  if (!actions?.length) return null;
  return (
    <div className="mt-3 space-y-2.5" aria-label={lang === "en" ? "Suggested actions" : "প্রস্তাবিত কাজ"}>
      {actions.map((action, i) => (
        <React.Fragment key={`${action.type}-${i}`}>
          <ActionCard action={action} lang={lang} onNavigate={onNavigate} />
        </React.Fragment>
      ))}
    </div>
  );
}

function ActionCard({ action, lang, onNavigate }: { action: AgentAction; lang: "bn" | "en"; onNavigate?: AgentNavigate }) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [state, setState] = useState<CardState>("pending");

  const shell = (icon: React.ReactNode, title: string, body: React.ReactNode) => (
    <div className="sn-msg-in border border-emerald-200 bg-emerald-50/60 rounded-xl p-3 text-left">
      <div className="flex items-start gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#006A4E] text-white flex items-center justify-center shrink-0">{icon}</div>
        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#006A4E]">
            {t("Agent suggestion · needs your confirmation", "এজেন্টের প্রস্তাব · আপনার অনুমতি প্রয়োজন")}
          </p>
          <p className="text-sm font-bold text-slate-800">{title}</p>
          {body}
        </div>
      </div>
    </div>
  );

  if (state === "cancelled") {
    return <p className="text-[11px] text-slate-400 italic">{t("Suggestion dismissed.", "প্রস্তাবটি বাতিল করা হয়েছে।")}</p>;
  }

  const buttons = (confirmLabel: string, onConfirm: () => void, disabled = false) => (
    <div className="flex flex-wrap gap-2 pt-1">
      <button
        type="button"
        disabled={disabled}
        onClick={onConfirm}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-bold hover:bg-[#00563f] disabled:opacity-50 cursor-pointer"
      >
        {confirmLabel} <ArrowRight className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setState("cancelled")}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" /> {t("Cancel", "বাতিল")}
      </button>
    </div>
  );

  if (action.type === "open_tool") {
    const name = TOOL_NAMES[action.target] || [action.target, action.target];
    return shell(
      <ArrowRight className="w-4 h-4" />,
      t(`Open: ${name[0]}`, `খুলুন: ${name[1]}`),
      <>
        {action.reason && <p className="text-xs text-slate-600">{action.reason}</p>}
        {buttons(t("Yes, open it", "হ্যাঁ, খুলুন"), () => onNavigate?.(action.target), !onNavigate)}
      </>
    );
  }

  if (action.type === "open_district") {
    return shell(
      <MapPin className="w-4 h-4" />,
      t(`Open district info: ${action.nameEn}`, `জেলার তথ্য খুলুন: ${action.nameBn}`),
      <>
        <p className="text-xs text-slate-600">
          {t(
            "Hospitals, police, fire service, DC office and emergency numbers for this district.",
            "এই জেলার হাসপাতাল, পুলিশ, ফায়ার সার্ভিস, জেলা প্রশাসন ও জরুরি নম্বর।"
          )}
        </p>
        {buttons(t("Yes, open it", "হ্যাঁ, খুলুন"), () => onNavigate?.("desh", action.districtId), !onNavigate)}
      </>
    );
  }

  if (action.type === "call_helpline") {
    return shell(
      <PhoneCall className="w-4 h-4" />,
      t(`Call ${action.number} (${action.labelEn})`, `${action.number} নম্বরে কল করুন (${action.labelBn})`),
      <div className="flex flex-wrap gap-2 pt-1">
        <a
          href={`tel:${action.number}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
        >
          <PhoneCall className="w-3.5 h-3.5" /> {t(`Call ${action.number}`, `কল করুন ${action.number}`)}
        </a>
        <button
          type="button"
          onClick={() => setState("cancelled")}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" /> {t("Cancel", "বাতিল")}
        </button>
      </div>
    );
  }

  if (action.type === "add_tracker_item") {
    return <TrackerCard action={action} lang={lang} shell={shell} onCancel={() => setState("cancelled")} onNavigate={onNavigate} />;
  }

  return <GrievanceCard action={action} lang={lang} shell={shell} onCancel={() => setState("cancelled")} />;
}

type Shell = (icon: React.ReactNode, title: string, body: React.ReactNode) => React.ReactElement;

const inputCls =
  "w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:border-[#006A4E]";

function TrackerCard({
  action,
  lang,
  shell,
  onCancel,
  onNavigate,
}: {
  action: Extract<AgentAction, { type: "add_tracker_item" }>;
  lang: "bn" | "en";
  shell: Shell;
  onCancel: () => void;
  onNavigate?: AgentNavigate;
}) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [service, setService] = useState(action.service);
  const [referenceNo, setReferenceNo] = useState(action.referenceNo);
  const [followUpDate, setFollowUpDate] = useState(action.followUpDate);
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 font-bold">
        <CheckCircle2 className="w-4 h-4" /> {t("Added to your application tracker.", "আপনার আবেদন ট্র্যাকারে যোগ হয়েছে।")}
        {onNavigate && (
          <button type="button" onClick={() => onNavigate("tracker")} className="underline cursor-pointer">
            {t("Open tracker", "ট্র্যাকার খুলুন")}
          </button>
        )}
      </div>
    );
  }

  return shell(
    <ClipboardList className="w-4 h-4" />,
    t("Add to your application tracker", "আবেদন ট্র্যাকারে যোগ করুন"),
    <div className="space-y-2">
      <p className="text-[11px] text-slate-500">
        {t("Saved only in this browser. Check and edit before saving.", "শুধু এই ব্রাউজারে সংরক্ষিত হবে। সংরক্ষণের আগে দেখে নিন।")}
      </p>
      <label className="block text-[11px] font-bold text-slate-600">
        {t("Service", "সেবা")}
        <input className={inputCls} value={service} onChange={(e) => setService(e.target.value)} maxLength={120} />
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <label className="block text-[11px] font-bold text-slate-600">
          {t("Reference / tracking no.", "রেফারেন্স / ট্র্যাকিং নম্বর")}
          <input className={inputCls} value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} maxLength={60} />
        </label>
        <label className="block text-[11px] font-bold text-slate-600">
          {t("Follow-up date", "ফলো-আপের তারিখ")}
          <input type="date" className={inputCls} value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          disabled={!service.trim()}
          onClick={() => {
            addTrackerItem({ service, referenceNo, followUpDate });
            setSaved(true);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-bold hover:bg-[#00563f] disabled:opacity-50 cursor-pointer"
        >
          {t("Confirm & save", "নিশ্চিত করে সংরক্ষণ করুন")} <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" /> {t("Cancel", "বাতিল")}
        </button>
      </div>
    </div>
  );
}

function GrievanceCard({
  action,
  lang,
  shell,
  onCancel,
}: {
  action: Extract<AgentAction, { type: "prepare_grievance" }>;
  lang: "bn" | "en";
  shell: Shell;
  onCancel: () => void;
}) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [areaName, setAreaName] = useState(action.areaName);
  const [authorityType, setAuthorityType] = useState(action.authorityType);
  const [description, setDescription] = useState(action.description);
  const [step, setStep] = useState<"review" | "drafting" | "draft" | "submitting" | "submitted">("review");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const cancelBtn = (
    <button
      type="button"
      onClick={onCancel}
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
    >
      <X className="w-3.5 h-3.5" /> {t("Cancel", "বাতিল")}
    </button>
  );

  const makeDraft = async () => {
    setError("");
    setStep("drafting");
    try {
      const { ok, data } = await postApiJson<{ result?: string }>(
        "/api/grievance",
        { description, authorityType, areaName },
        { timeoutMs: 45000 }
      );
      if (ok && data?.result) {
        setDraft(data.result);
        setStep("draft");
      } else {
        setError(data?.error || t("Could not prepare the application. Please try again.", "আবেদনপত্র তৈরি করা যায়নি। আবার চেষ্টা করুন।"));
        setStep("review");
      }
    } catch {
      setError(t("Could not reach the server. Please try again.", "সার্ভারে পৌঁছানো যায়নি। আবার চেষ্টা করুন।"));
      setStep("review");
    }
  };

  const submit = async () => {
    setError("");
    setStep("submitting");
    try {
      // Same record shape as the Civic Grievance screen, so it shows in that list.
      await addDoc(collection(db, "grievances"), {
        category: AUTHORITY_LABELS[authorityType]?.[1] || "ইউনিয়ন পরিষদ",
        description: description.slice(0, 1500),
        areaName: areaName.slice(0, 160),
        authorityType,
        date: new Date().toLocaleDateString("bn-BD"),
        analysisResult: draft,
        status: "দাখিলকৃত (Submitted)",
        source: "ai_agent",
      });
      setStep("submitted");
    } catch {
      setError(t("Submission failed. Please try again.", "দাখিল করা যায়নি। আবার চেষ্টা করুন।"));
      setStep("draft");
    }
  };

  if (step === "submitted") {
    return (
      <p className="flex items-center gap-2 text-xs text-emerald-700 font-bold">
        <CheckCircle2 className="w-4 h-4" />
        {t(
          "Your grievance has been filed. It now appears in the Civic Grievance centre.",
          "আপনার অভিযোগটি দাখিল হয়েছে। এটি এখন নাগরিক অভিযোগ কেন্দ্রের তালিকায় দেখা যাবে।"
        )}
      </p>
    );
  }

  return shell(
    <FileWarning className="w-4 h-4" />,
    step === "review"
      ? t("Step 1 of 2: check the grievance details", "ধাপ ১/২: অভিযোগের তথ্য যাচাই করুন")
      : t("Step 2 of 2: review the application and file it", "ধাপ ২/২: আবেদনপত্র দেখে দাখিল করুন"),
    <div className="space-y-2">
      {error && (
        <p role="alert" className="text-xs text-rose-700 font-bold">
          {error}
        </p>
      )}
      {(step === "review" || step === "drafting") && (
        <>
          <label className="block text-[11px] font-bold text-slate-600">
            {t("Area / ward / road", "এলাকা / ওয়ার্ড / রাস্তা")}
            <input className={inputCls} value={areaName} onChange={(e) => setAreaName(e.target.value)} maxLength={160} />
          </label>
          <label className="block text-[11px] font-bold text-slate-600">
            {t("Authority", "কর্তৃপক্ষ")}
            <select className={inputCls} value={authorityType} onChange={(e) => setAuthorityType(e.target.value)}>
              {Object.entries(AUTHORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {lang === "en" ? label[0] : label[1]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[11px] font-bold text-slate-600">
            {t("Problem", "সমস্যার বিবরণ")}
            <textarea
              className={`${inputCls} min-h-[64px]`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1500}
            />
          </label>
          {step === "drafting" ? (
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <TypingIndicator /> {t("Writing the application...", "আবেদনপত্র তৈরি হচ্ছে...")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={!areaName.trim() || !description.trim()}
                onClick={makeDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-bold hover:bg-[#00563f] disabled:opacity-50 cursor-pointer"
              >
                {t("Prepare application", "আবেদনপত্র তৈরি করুন")} <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {cancelBtn}
            </div>
          )}
        </>
      )}
      {(step === "draft" || step === "submitting") && (
        <>
          <div className="max-h-56 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5">
            {draft.replace(/[*#]/g, "")}
          </div>
          <p className="text-[11px] text-slate-500">
            {t(
              "Filing adds it to the public grievance list on Smart Nagorik. It is not sent to the authority automatically: print or submit it to them yourself.",
              "দাখিল করলে এটি স্মার্ট নাগরিকের পাবলিক অভিযোগ তালিকায় যুক্ত হবে। এটি স্বয়ংক্রিয়ভাবে কর্তৃপক্ষের কাছে যায় না: প্রিন্ট করে বা নিজে কর্তৃপক্ষের কাছে জমা দিন।"
            )}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={step === "submitting"}
              onClick={submit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-bold hover:bg-[#00563f] disabled:opacity-50 cursor-pointer"
            >
              {step === "submitting" ? t("Filing...", "দাখিল হচ্ছে...") : t("Confirm & file", "নিশ্চিত করে দাখিল করুন")}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={step === "submitting"}
              onClick={() => setStep("review")}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              {t("Edit details", "তথ্য সম্পাদনা")}
            </button>
            {cancelBtn}
          </div>
        </>
      )}
    </div>
  );
}
