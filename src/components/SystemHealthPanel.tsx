// Admin: live server health from /api/admin/system-health (super admins only).

import React, { useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Cpu, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { auth } from "../lib/firebase";
import { resolveApiUrl } from "../lib/apiClient";

type Health = {
  startedAt: string;
  uptimeSeconds: number;
  nodeVersion: string;
  memoryMb: { rss: number; heapUsed: number };
  totalRequests: number;
  rateLimitedTotal: number;
  routes: { route: string; count: number; errors: number; avgMs: number; maxMs: number }[];
  recentErrors: { at: string; route: string; status: number }[];
  aiConfigured: boolean;
  openData: { fetchedAt: string | null; indicatorCount: number; lastRefreshError: string | null };
  checkedAt: string;
};

export default function SystemHealthPanel({ lang = "bn" }: { lang?: "bn" | "en" }) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [data, setData] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error(t("Please sign in again.", "অনুগ্রহ করে আবার লগইন করুন।"));
      const res = await fetch(resolveApiUrl("/api/admin/system-health"), { headers: { Authorization: `Bearer ${token}` } });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(
          res.status === 403
            ? t("Only super admins can view system health.", "শুধু সুপার অ্যাডমিন সিস্টেম হেলথ দেখতে পারবেন।")
            : body?.error || `HTTP ${res.status}`
        );
      }
      setData(body);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const timer = window.setInterval(load, 30_000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uptime = (s: number) => {
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
  };
  const errorCount = data?.routes.reduce((n, r) => n + r.errors, 0) ?? 0;

  const tile = (icon: React.ReactNode, label: string, value: React.ReactNode, tone = "text-slate-900") => (
    <div className="bg-white border border-slate-200 rounded-2xl p-4">
      <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
        {icon} {label}
      </p>
      <p className={`text-xl font-bold mt-1 ${tone}`}>{value}</p>
    </div>
  );

  return (
    <div className="space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          {t(
            "Live figures since the last server restart. Refreshes every 30 seconds.",
            "সর্বশেষ সার্ভার চালুর পর থেকে লাইভ হিসাব। প্রতি ৩০ সেকেন্ডে হালনাগাদ হয়।"
          )}
        </p>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#006A4E] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> {t("Refresh", "রিফ্রেশ")}
        </button>
      </div>

      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </p>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {tile(<Activity className="w-3.5 h-3.5" />, t("Uptime", "চালু আছে"), uptime(data.uptimeSeconds))}
            {tile(<Cpu className="w-3.5 h-3.5" />, t("Memory (RSS)", "মেমরি (RSS)"), `${data.memoryMb.rss} MB`)}
            {tile(<Activity className="w-3.5 h-3.5" />, t("API requests", "এপিআই অনুরোধ"), data.totalRequests.toLocaleString())}
            {tile(
              <AlertTriangle className="w-3.5 h-3.5" />,
              t("Errors / rate-limited", "ত্রুটি / সীমা অতিক্রম"),
              `${errorCount} / ${data.rateLimitedTotal}`,
              errorCount ? "text-rose-700" : "text-slate-900"
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
              {data.aiConfigured ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <div>
                <p className="text-sm font-bold text-slate-800">{t("AI service (Gemini)", "এআই সার্ভিস (Gemini)")}</p>
                <p className="text-xs text-slate-500">
                  {data.aiConfigured
                    ? t("API key is configured.", "API key সেট করা আছে।")
                    : t("GEMINI_API_KEY is missing in hPanel environment variables.", "hPanel এ GEMINI_API_KEY সেট করা নেই।")}
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
              <Database className={`w-5 h-5 shrink-0 ${data.openData.lastRefreshError ? "text-amber-600" : "text-emerald-600"}`} />
              <div>
                <p className="text-sm font-bold text-slate-800">{t("Open data sync (daily job)", "ওপেন ডেটা সিঙ্ক (দৈনিক কাজ)")}</p>
                <p className="text-xs text-slate-500">
                  {data.openData.fetchedAt
                    ? `${t("Last update", "সর্বশেষ হালনাগাদ")}: ${new Date(data.openData.fetchedAt).toLocaleString()} · ${data.openData.indicatorCount} ${t("indicators", "সূচক")}`
                    : t("Not fetched yet.", "এখনও আনা হয়নি।")}
                </p>
                {data.openData.lastRefreshError && <p className="text-xs text-amber-700 mt-0.5">{data.openData.lastRefreshError}</p>}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-xs">
              <caption className="text-left px-4 pt-3 pb-2 text-sm font-bold text-slate-800">
                <ShieldCheck className="w-4 h-4 inline mr-1 text-[#006A4E]" />
                {t("API traffic by endpoint", "এন্ডপয়েন্ট অনুযায়ী এপিআই ট্রাফিক")}
              </caption>
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="text-left font-semibold px-4 py-2">{t("Endpoint", "এন্ডপয়েন্ট")}</th>
                  <th className="text-right font-semibold px-4 py-2">{t("Requests", "অনুরোধ")}</th>
                  <th className="text-right font-semibold px-4 py-2">{t("Errors", "ত্রুটি")}</th>
                  <th className="text-right font-semibold px-4 py-2">{t("Avg ms", "গড় ms")}</th>
                  <th className="text-right font-semibold px-4 py-2">{t("Max ms", "সর্বোচ্চ ms")}</th>
                </tr>
              </thead>
              <tbody>
                {data.routes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-3 text-slate-400">
                      {t("No API traffic yet.", "এখনও কোনো এপিআই ট্রাফিক নেই।")}
                    </td>
                  </tr>
                ) : (
                  data.routes.map((r) => (
                    <tr key={r.route} className="border-t border-slate-100">
                      <td className="px-4 py-2 font-mono text-slate-700">{r.route}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{r.count}</td>
                      <td className={`px-4 py-2 text-right tabular-nums ${r.errors ? "text-rose-700 font-bold" : ""}`}>{r.errors}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{r.avgMs}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{r.maxMs}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data.recentErrors.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-sm font-bold text-slate-800 mb-2">{t("Recent errors", "সাম্প্রতিক ত্রুটি")}</p>
              <ul className="space-y-1 text-xs font-mono text-slate-600">
                {data.recentErrors.map((e, i) => (
                  <li key={i}>
                    {new Date(e.at).toLocaleTimeString()} · {e.status} · {e.route}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
