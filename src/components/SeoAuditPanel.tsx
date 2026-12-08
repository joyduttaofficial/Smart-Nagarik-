// Admin: SEO audit of the public /bn/ and /en/ pages (super admins only).
// Reads /api/admin/seo-report; shows a search-result preview and warnings.
// It does not estimate rankings or search volumes.

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw, Search } from "lucide-react";
import { auth } from "../lib/firebase";
import { resolveApiUrl } from "../lib/apiClient";

type Row = {
  url: string;
  lang: "bn" | "en";
  kind: string;
  title: string;
  description: string;
  h1: string;
  updated: string;
  hasFaq: boolean;
  sources: number;
  warnings: string[];
};

type Report = {
  siteUrl: string;
  pages: Row[];
  setup: { googleVerification: boolean; bingVerification: boolean; ga4: boolean; socialProfiles: number; indexNow: boolean };
  checkedAt: string;
};

export default function SeoAuditPanel({ lang = "bn" }: { lang?: "bn" | "en" }) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<string>("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error(t("Please sign in again.", "অনুগ্রহ করে আবার লগইন করুন।"));
      const res = await fetch(resolveApiUrl("/api/admin/seo-report"), { headers: { Authorization: `Bearer ${token}` } });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(
          res.status === 403
            ? t("Only super admins can view the SEO audit.", "শুধু সুপার অ্যাডমিন এসইও অডিট দেখতে পারবেন।")
            : body?.error || `HTTP ${res.status}`
        );
      }
      setData(body);
      if (!selected && body.pages?.length) setSelected(body.pages[0].url);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return (data?.pages || []).filter(
      (r) => !q || r.url.toLowerCase().includes(q) || r.title.toLowerCase().includes(q) || r.h1.toLowerCase().includes(q)
    );
  }, [data, filter]);

  const current = data?.pages.find((r) => r.url === selected);
  const warningCount = (data?.pages || []).reduce((n, r) => n + r.warnings.length, 0);

  const setupItems = data
    ? [
        { ok: data.setup.googleVerification, label: t("Google Search Console verification tag", "গুগল সার্চ কনসোল ভেরিফিকেশন ট্যাগ"), hint: "GOOGLE_SITE_VERIFICATION" },
        { ok: data.setup.bingVerification, label: t("Bing Webmaster verification tag", "বিং ওয়েবমাস্টার ভেরিফিকেশন ট্যাগ"), hint: "BING_SITE_VERIFICATION" },
        { ok: data.setup.ga4, label: t("Google Analytics 4 (optional)", "গুগল অ্যানালিটিক্স ৪ (ঐচ্ছিক)"), hint: "GA_MEASUREMENT_ID" },
        { ok: data.setup.socialProfiles > 0, label: t("Official social profiles (sameAs)", "অফিসিয়াল সোশ্যাল প্রোফাইল (sameAs)"), hint: "SOCIAL_PROFILES" },
        { ok: data.setup.indexNow, label: t("IndexNow submissions on deploy", "ডিপ্লয়ের পর IndexNow জমা"), hint: "INDEXNOW_DISABLED" },
      ]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 max-w-2xl">
          {t(
            "Titles, descriptions and headings of the public Bangla and English pages, checked for length and duplicates. This audit does not estimate rankings or search volumes.",
            "পাবলিক বাংলা ও ইংরেজি পাতার টাইটেল, বিবরণ ও শিরোনামের দৈর্ঘ্য ও ডুপ্লিকেট যাচাই। এই অডিট র‍্যাংকিং বা সার্চ ভলিউম অনুমান করে না।"
          )}
        </p>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {t("Refresh", "রিফ্রেশ")}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t("Public pages", "পাবলিক পাতা")}</div>
              <div className="text-2xl font-bold text-slate-900">{data.pages.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t("Warnings", "সতর্কতা")}</div>
              <div className={`text-2xl font-bold ${warningCount ? "text-amber-600" : "text-emerald-700"}`}>{warningCount}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">{t("Sitemap", "সাইটম্যাপ")}</div>
              <a className="text-sm font-semibold text-[#006A4E] inline-flex items-center gap-1" href="/sitemap.xml" target="_blank" rel="noopener">
                /sitemap.xml <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="font-bold text-slate-900 mb-2">{t("Setup checklist", "সেটআপ চেকলিস্ট")}</h3>
            <ul className="space-y-1.5 text-sm">
              {setupItems.map((s) => (
                <li key={s.hint} className="flex items-start gap-2">
                  {s.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5" /> : <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5" />}
                  <span>
                    {s.label}
                    {!s.ok && (
                      <span className="text-slate-500">
                        {" "}
                        — {t("set", "সেট করুন")} <code className="text-xs bg-slate-100 px-1 rounded">{s.hint}</code>{" "}
                        {t("in hPanel environment variables", "hPanel-এর environment variables-এ")}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {current && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-bold text-slate-900 mb-3">{t("Search result preview", "সার্চ রেজাল্ট প্রিভিউ")}</h3>
              <div className="max-w-[600px] font-[arial,sans-serif]">
                <div className="text-xs text-slate-600 truncate">{current.url}</div>
                <div className="text-[20px] leading-snug text-[#1a0dab] truncate">{current.title}</div>
                <div className="text-sm text-slate-600 line-clamp-2">{current.description}</div>
              </div>
              <div className="mt-3 text-xs text-slate-500">
                {t("Title", "টাইটেল")}: {current.title.length} · {t("Description", "বিবরণ")}: {current.description.length} · H1: {current.h1}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="p-3 border-b border-slate-100 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={t("Filter by URL or title", "URL বা টাইটেল দিয়ে খুঁজুন")}
                className="flex-1 text-sm outline-none"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs text-slate-500">
                  <tr>
                    <th className="p-3">URL</th>
                    <th className="p-3">{t("Title", "টাইটেল")}</th>
                    <th className="p-3">{t("Reviewed", "পর্যালোচিত")}</th>
                    <th className="p-3">{t("Warnings", "সতর্কতা")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.url}
                      onClick={() => setSelected(r.url)}
                      className={`border-t border-slate-100 cursor-pointer hover:bg-slate-50 ${selected === r.url ? "bg-emerald-50" : ""}`}
                    >
                      <td className="p-3 whitespace-nowrap">
                        <a href={r.url} target="_blank" rel="noopener" className="text-[#006A4E] hover:underline" onClick={(e) => e.stopPropagation()}>
                          {r.url.replace(data.siteUrl, "")}
                        </a>
                      </td>
                      <td className="p-3 min-w-[240px]">{r.title}</td>
                      <td className="p-3 whitespace-nowrap text-slate-500">{r.updated}</td>
                      <td className="p-3 min-w-[160px]">
                        {r.warnings.length ? (
                          <ul className="text-amber-700 text-xs space-y-0.5">
                            {r.warnings.map((w) => (
                              <li key={w}>{w}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-emerald-700 text-xs">{t("OK", "ঠিক আছে")}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
