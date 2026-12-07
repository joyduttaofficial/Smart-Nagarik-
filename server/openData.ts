// Public open data about Bangladesh, cached on the server.
//
// Source: World Bank Open Data (api.worldbank.org), which republishes the
// official national statistics of the Bangladesh Bureau of Statistics (BBS),
// Bangladesh Bank and other government agencies. It is free and needs no key.
// (data.gov.bd does not currently expose a working public API.)
//
// The cache lives in memory and in data-cache/open-data.json, so a restart
// serves the last good copy at once. A timer refreshes it every 24 hours; if
// a refresh fails, the previous data stays in place.

import fs from "fs";
import path from "path";

type IndicatorDef = { id: string; labelBn: string; labelEn: string; unit: "people" | "percent" | "years" };

const INDICATORS: IndicatorDef[] = [
  { id: "SP.POP.TOTL", labelBn: "মোট জনসংখ্যা", labelEn: "Population", unit: "people" },
  { id: "NY.GDP.MKTP.KD.ZG", labelBn: "জিডিপি প্রবৃদ্ধি", labelEn: "GDP growth", unit: "percent" },
  { id: "FP.CPI.TOTL.ZG", labelBn: "মূল্যস্ফীতি (ভোক্তা মূল্য)", labelEn: "Inflation (consumer prices)", unit: "percent" },
  { id: "SP.DYN.LE00.IN", labelBn: "গড় আয়ু", labelEn: "Life expectancy", unit: "years" },
  { id: "SE.ADT.LITR.ZS", labelBn: "সাক্ষরতার হার (১৫+ বছর)", labelEn: "Adult literacy (15+)", unit: "percent" },
  { id: "EG.ELC.ACCS.ZS", labelBn: "বিদ্যুৎ সুবিধাপ্রাপ্ত জনসংখ্যা", labelEn: "Access to electricity", unit: "percent" },
  { id: "IT.NET.USER.ZS", labelBn: "ইন্টারনেট ব্যবহারকারী", labelEn: "Internet users", unit: "percent" },
  { id: "SP.URB.TOTL.IN.ZS", labelBn: "শহরে বসবাসকারী জনসংখ্যা", labelEn: "Urban population", unit: "percent" },
];

export type OpenIndicator = IndicatorDef & { value: number | null; year: string | null; sourceUrl: string };
export type OpenDataSnapshot = {
  source: string;
  sourceUrl: string;
  fetchedAt: string | null;
  indicators: OpenIndicator[];
};

const REFRESH_MS = 24 * 60 * 60 * 1000;
let snapshot: OpenDataSnapshot | null = null;
let lastRefreshError: string | null = null;
let refreshing: Promise<void> | null = null;
let cacheFile = "";

async function fetchIndicator(def: IndicatorDef): Promise<OpenIndicator> {
  // Ask for the last 10 years and take the newest non-empty value (some series
  // ignore the API's "most recent non-empty" option).
  const url = `https://api.worldbank.org/v2/country/BGD/indicator/${def.id}?format=json&mrv=10&per_page=10`;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`${def.id}: HTTP ${res.status}`);
      const body: any = await res.json();
      const rows: any[] = Array.isArray(body) && Array.isArray(body[1]) ? body[1] : [];
      const row = rows
        .filter((r) => typeof r?.value === "number" && Number.isFinite(r.value) && /^\d{4}$/.test(String(r?.date)))
        .sort((a, b) => Number(b.date) - Number(a.date))[0];
      if (!row) throw new Error(`${def.id}: no data`);
      return {
        ...def,
        value: row.value,
        year: String(row.date),
        sourceUrl: `https://data.worldbank.org/indicator/${def.id}?locations=BD`,
      };
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw lastErr;
}

export async function refreshOpenData(): Promise<void> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      // One at a time: the API throttles bursts of parallel requests.
      const results: PromiseSettledResult<OpenIndicator>[] = [];
      for (const def of INDICATORS) {
        try {
          results.push({ status: "fulfilled", value: await fetchIndicator(def) });
        } catch (reason) {
          results.push({ status: "rejected", reason });
        }
      }
      const indicators = results.map((r, i) =>
        r.status === "fulfilled"
          ? r.value
          : // Keep the previous value for any indicator that failed this time.
            snapshot?.indicators.find((p) => p.id === INDICATORS[i].id) || {
              ...INDICATORS[i],
              value: null,
              year: null,
              sourceUrl: `https://data.worldbank.org/indicator/${INDICATORS[i].id}?locations=BD`,
            }
      );
      const failures = results.filter((r) => r.status === "rejected").length;
      if (failures === INDICATORS.length) throw new Error("all indicator requests failed");
      snapshot = {
        source: "World Bank Open Data (official statistics from BBS, Bangladesh Bank and national agencies)",
        sourceUrl: "https://data.worldbank.org/country/bangladesh",
        fetchedAt: new Date().toISOString(),
        indicators,
      };
      lastRefreshError = failures ? `${failures} indicator(s) failed; kept previous values` : null;
      if (cacheFile) {
        fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
        fs.writeFileSync(cacheFile, JSON.stringify(snapshot, null, 2));
      }
    } catch (err: any) {
      lastRefreshError = String(err?.message || err).slice(0, 200);
      console.warn("[open-data] refresh failed:", lastRefreshError);
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** Loads the disk cache, refreshes if it is stale, and schedules the daily refresh. */
export function startOpenDataSync(appDir: string) {
  cacheFile = path.join(appDir, "data-cache", "open-data.json");
  try {
    snapshot = JSON.parse(fs.readFileSync(cacheFile, "utf-8"));
  } catch {
    snapshot = null;
  }
  const age = snapshot?.fetchedAt ? Date.now() - Date.parse(snapshot.fetchedAt) : Infinity;
  if (!(age < REFRESH_MS)) void refreshOpenData();
  setInterval(() => void refreshOpenData(), REFRESH_MS).unref();
}

export async function getOpenData(): Promise<OpenDataSnapshot | null> {
  if (!snapshot) await refreshOpenData();
  return snapshot;
}

export function getOpenDataStatus() {
  return {
    fetchedAt: snapshot?.fetchedAt ?? null,
    indicatorCount: snapshot?.indicators.filter((i) => i.value !== null).length ?? 0,
    lastRefreshError,
  };
}
