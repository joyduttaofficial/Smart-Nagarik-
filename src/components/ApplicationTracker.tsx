// Application tracker: a private list of the citizen's government applications
// with status and follow-up dates. Stored only in this browser.

import React, { useState } from "react";
import { Bell, BellOff, CalendarClock, ClipboardList, Plus, Trash2 } from "lucide-react";
import {
  TrackerItem,
  TrackerStatus,
  addTrackerItem,
  dueItems,
  removeTrackerItem,
  runTrackerReminder,
  todayIso,
  updateTrackerItem,
  useTracker,
} from "../lib/tracker";

const STATUS: Record<TrackerStatus, [string, string, string]> = {
  submitted: ["Submitted", "জমা দেওয়া হয়েছে", "bg-slate-100 text-slate-700"],
  processing: ["Processing", "প্রক্রিয়াধীন", "bg-amber-50 text-amber-800"],
  ready: ["Ready to collect", "সংগ্রহের জন্য প্রস্তুত", "bg-emerald-50 text-emerald-800"],
  done: ["Completed", "সম্পন্ন", "bg-emerald-600 text-white"],
  problem: ["Needs attention", "সমস্যা আছে", "bg-rose-50 text-rose-800"],
};

const SERVICE_SUGGESTIONS = [
  ["e-Passport", "ই-পাসপোর্ট"],
  ["NID correction", "এনআইডি সংশোধন"],
  ["Birth registration", "জন্ম নিবন্ধন"],
  ["Trade licence", "ট্রেড লাইসেন্স"],
  ["e-TIN / tax return", "ই-টিন / আয়কর রিটার্ন"],
  ["Land mutation (namjari)", "জমির নামজারি"],
  ["Driving licence", "ড্রাইভিং লাইসেন্স"],
];

const inputCls =
  "w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:border-[#006A4E]";

export default function ApplicationTracker({ lang = "bn" }: { lang?: "bn" | "en" }) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const items = useTracker();
  const due = dueItems(items);
  const [service, setService] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [office, setOffice] = useState("");
  const [submittedOn, setSubmittedOn] = useState(todayIso());
  const [followUpDate, setFollowUpDate] = useState("");
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"
  );

  const formatDate = (iso: string) =>
    iso ? new Date(iso + "T00:00:00").toLocaleDateString(lang === "en" ? "en-GB" : "bn-BD", { day: "numeric", month: "short", year: "numeric" }) : "—";

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service.trim()) return;
    addTrackerItem({ service, referenceNo, office, submittedOn, followUpDate });
    setService("");
    setReferenceNo("");
    setOffice("");
    setFollowUpDate("");
  };

  const enableReminders = async () => {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") runTrackerReminder(lang);
  };

  return (
    <section className="space-y-5 text-left">
      <div>
        <p className="text-xs font-semibold text-[#006A4E] flex items-center gap-1.5">
          <ClipboardList className="w-4 h-4" /> {t("New", "নতুন")}
        </p>
        <h2 className="text-2xl font-bold text-slate-900">{t("Application tracker", "আবেদন ট্র্যাকার")}</h2>
        <p className="text-sm text-slate-500 mt-1">
          {t(
            "Keep track of your passport, NID, licence and other applications, with follow-up reminders. Saved only in this browser: nothing is uploaded.",
            "পাসপোর্ট, এনআইডি, লাইসেন্সসহ সব সরকারি আবেদনের অবস্থা ও ফলো-আপের তারিখ এক জায়গায় রাখুন। শুধু এই ব্রাউজারে সংরক্ষিত থাকে, কোথাও আপলোড হয় না।"
          )}
        </p>
      </div>

      {due.length > 0 && (
        <div role="status" className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex gap-3">
          <CalendarClock className="w-5 h-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">
              {t(`${due.length} application(s) due for follow-up`, `${due.length.toLocaleString("bn-BD")}টি আবেদনের ফলো-আপের সময় হয়েছে`)}
            </p>
            <p className="text-xs mt-0.5">{due.map((d) => d.service).join(", ")}</p>
          </div>
        </div>
      )}

      <form onSubmit={onAdd} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-800">{t("Add an application", "নতুন আবেদন যোগ করুন")}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block text-xs font-bold text-slate-600 space-y-1">
            <span>{t("Service *", "সেবার নাম *")}</span>
            <input
              className={inputCls}
              value={service}
              onChange={(e) => setService(e.target.value)}
              list="sn-tracker-services"
              maxLength={120}
              required
              placeholder={t("e.g. e-Passport", "যেমন: ই-পাসপোর্ট")}
            />
            <datalist id="sn-tracker-services">
              {SERVICE_SUGGESTIONS.map(([en, bn]) => (
                <option key={en} value={lang === "en" ? en : bn} />
              ))}
            </datalist>
          </label>
          <label className="block text-xs font-bold text-slate-600 space-y-1">
            <span>{t("Reference / tracking no.", "রেফারেন্স / ট্র্যাকিং নম্বর")}</span>
            <input className={inputCls} value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} maxLength={60} />
          </label>
          <label className="block text-xs font-bold text-slate-600 space-y-1">
            <span>{t("Office", "অফিস")}</span>
            <input className={inputCls} value={office} onChange={(e) => setOffice(e.target.value)} maxLength={120} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-bold text-slate-600 space-y-1">
              <span>{t("Submitted on", "জমার তারিখ")}</span>
              <input type="date" className={inputCls} value={submittedOn} onChange={(e) => setSubmittedOn(e.target.value)} />
            </label>
            <label className="block text-xs font-bold text-slate-600 space-y-1">
              <span>{t("Follow up on", "ফলো-আপের তারিখ")}</span>
              <input type="date" className={inputCls} value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
            </label>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#006A4E] text-white text-sm font-bold hover:bg-[#00563f] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> {t("Add", "যোগ করুন")}
          </button>
          {permission !== "unsupported" &&
            (permission === "granted" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                <Bell className="w-4 h-4" /> {t("Reminders are on", "রিমাইন্ডার চালু আছে")}
              </span>
            ) : permission === "denied" ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <BellOff className="w-4 h-4" />
                {t("Notifications are blocked in your browser settings.", "ব্রাউজার সেটিংসে নোটিফিকেশন বন্ধ আছে।")}
              </span>
            ) : (
              <button
                type="button"
                onClick={enableReminders}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#006A4E] hover:bg-slate-50 cursor-pointer"
              >
                <Bell className="w-4 h-4" /> {t("Turn on reminders", "রিমাইন্ডার চালু করুন")}
              </button>
            ))}
        </div>
      </form>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center">
          {t(
            "No applications yet. Add one above, or ask the AI assistant in Agent mode to add it for you.",
            "এখনও কোনো আবেদন নেই। উপরে যোগ করুন, অথবা এআই সহকারীর এজেন্ট মোডে বললে সে যোগ করার প্রস্তাব দেবে।"
          )}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <React.Fragment key={item.id}>
              <TrackerRow item={item} lang={lang} formatDate={formatDate} isDue={due.some((d) => d.id === item.id)} />
            </React.Fragment>
          ))}
        </ul>
      )}
    </section>
  );
}

function TrackerRow({
  item,
  lang,
  formatDate,
  isDue,
}: {
  item: TrackerItem;
  lang: "bn" | "en";
  formatDate: (iso: string) => string;
  isDue: boolean;
}) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const status = STATUS[item.status] || STATUS.submitted;

  return (
    <li className={`bg-white border rounded-2xl p-4 ${isDue ? "border-amber-300" : "border-slate-200"}`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 break-words">{item.service}</p>
          <p className="text-xs text-slate-500 mt-0.5 break-words">
            {[item.referenceNo && `${t("Ref", "রেফ")}: ${item.referenceNo}`, item.office].filter(Boolean).join(" · ") || "—"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {t("Submitted", "জমা")}: {formatDate(item.submittedOn)} · {t("Follow up", "ফলো-আপ")}:{" "}
            <span className={isDue ? "font-bold text-amber-700" : ""}>{formatDate(item.followUpDate)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="sr-only" htmlFor={`status-${item.id}`}>
            {t("Status", "অবস্থা")}
          </label>
          <select
            id={`status-${item.id}`}
            value={item.status}
            onChange={(e) => updateTrackerItem(item.id, { status: e.target.value as TrackerStatus })}
            className={`text-xs font-bold rounded-lg px-2 py-1.5 border border-slate-200 ${status[2]}`}
          >
            {(Object.keys(STATUS) as TrackerStatus[]).map((s) => (
              <option key={s} value={s}>
                {lang === "en" ? STATUS[s][0] : STATUS[s][1]}
              </option>
            ))}
          </select>
          {confirmDelete ? (
            <>
              <button
                type="button"
                onClick={() => removeTrackerItem(item.id)}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                {t("Delete", "মুছুন")}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                {t("Keep", "রাখুন")}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label={t(`Delete ${item.service}`, `${item.service} মুছুন`)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
