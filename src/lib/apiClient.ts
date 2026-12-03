export interface ApiPostOptions {
  timeoutMs?: number;
  headers?: Record<string, string>;
}

const rawApiBase = (
  ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL) || ""
)
  .trim()
  .replace(/\/+$/, "");

export function resolveApiUrl(apiPath: string): string {
  if (!rawApiBase) return apiPath;
  return `${rawApiBase}${apiPath.startsWith("/") ? apiPath : `/${apiPath}`}`;
}

export async function postApiJson<T = any>(
  url: string,
  body: unknown,
  options: ApiPostOptions = {}
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const timeoutMs = options.timeoutMs ?? 60000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(resolveApiUrl(url), {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: any = {};
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          error: response.ok
            ? "Invalid JSON response received from server."
            : response.status === 404
            ? "এআই সার্ভার রুট (404) পাওয়া যায়নি। অ্যাপটি ফুল-স্ট্যাক মোডে পুনরায় Publish/Deploy করুন।"
            : `Server returned status ${response.status}. Please try again.`,
        };
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      data: parsed,
    };
  } catch (err: any) {
    if (err?.name === "AbortError") {
      throw new Error("REQUEST_TIMEOUT");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
