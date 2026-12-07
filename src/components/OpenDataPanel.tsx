// Bangladesh at a glance: national statistics from public open data, served
// from the Smart Nagorik server's daily cache (/api/open-data/indicators).

import React, { useEffect, useState } from "react";
import { BarChart3, ExternalLink, RefreshCw } from "lucide-react";
import { resolveApiUrl } from "../lib/apiClient";
import { LoadingSkeleton } from "./ui/Motion";

type Indicator = {
  id: string;
  labelBn: string;
  labelEn: string;
  unit: "people" | "percent" | "years";
  value: number | null;
  year: string | null;
  sourceUrl: string;
};
type Snapshot = { source: string; sourceUrl: string; fetchedAt: string | null; indicators: Indicator[] };

export default function OpenDataPanel({ lang = "bn" }: { lang?: "bn" | "en" }) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const locale = lang === "en" ? "en-US" : "bn-BD";
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(resolveApiUrl("/api/open-data/indicators"));
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || "HTTP " + res.status);
      setData(body);
    } catch {
      setError(t("Could not load the statistics right now. Please try again.", "এই মুহূর্তে পরিসংখ্যান লোড করা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const format = (ind: Indicator) => {
    if (ind.value === null) return "—";
    if (ind.unit === "people") {
      const crore = ind.value / 1e7;
      return lang === "en"
        ? `${(ind.value / 1e6).toLocaleString(locale, { maximumFractionDigits: 1 })} million`
        : `${crore.toLocaleString(locale, { maximumFractionDigits: 2 })} কোটি`;
    }
    const n = ind.value.toLocaleString(locale, { maximumFractionDigits: 1 });
    return ind.unit === "percent" ? `${n}%` : `${n} ${t("years", "বছর")}`;
  };

  return (
    <section className="space-y-4 text-left">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#006A4E] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" /> {t("Public open data", "সরকারি ওপেন ডেটা")}
          </p>
          <h2 className="text-2xl font-bold text-slate-900">{t("Bangladesh at a glance", "এক নজরে বাংলাদেশ")}</h2>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              "Latest official national statistics. Updated automatically every day.",
              "সর্বশেষ সরকারি জাতীয় পরিসংখ্যান। প্রতিদিন স্বয়ংক্রিয়ভাবে হালনাগাদ হয়।"
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#006A4E] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> {t("Reload", "রিলোড")}
        </button>
      </div>

      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sn-stagger" aria-busy={loading}>
        {loading && !data
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <LoadingSkeleton className="h-3 w-2/3" />
                <LoadingSkeleton className="h-7 w-1/2" />
                <LoadingSkeleton className="h-3 w-1/3" />
              </div>
            ))
          : data?.indicators.map((ind) => (
              <a
                key={ind.id}
                href={ind.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sn-card block bg-white border border-slate-200 rounded-2xl p-5 hover:border-[#006A4E]/40"
              >
                <p className="text-xs font-semibold text-slate-500">{lang === "en" ? ind.labelEn : ind.labelBn}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{format(ind)}</p>
                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  {ind.year
                    ? t(`Year ${ind.year}`, `সাল ${Number(ind.year).toLocaleString("bn-BD", { useGrouping: false })}`)
                    : t("No recent data", "সাম্প্রতিক তথ্য নেই")}
                  <ExternalLink className="w-3 h-3" />
                </p>
              </a>
            ))}
      </div>

      {data && (
        <p className="text-[11px] text-slate-500">
          {t("Source: ", "উৎস: ")}
          <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#006A4E]">
            {t(
              "World Bank Open Data (official figures from BBS, Bangladesh Bank and national agencies)",
              "ওয়ার্ল্ড ব্যাংক ওপেন ডেটা (বিবিএস, বাংলাদেশ ব্যাংক ও সরকারি সংস্থার সরকারি পরিসংখ্যান)"
            )}
          </a>
          {data.fetchedAt &&
            ` · ${t("Updated", "হালনাগাদ")} ${new Date(data.fetchedAt).toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}`}
        </p>
      )}
    </section>
  );
}
