// Server-side protection and monitoring for Smart Nagorik.
//
// - Security headers on every response.
// - Per-IP rate limits on the API, stricter for the AI endpoints that cost money.
// - Request metrics (counts, errors, latency) for the admin System Health panel.
//
// Everything is in memory: it resets when the app restarts, which is fine for
// limits and live monitoring. No personal data is stored: IPs are only used as
// rate-limit keys and are never logged or returned.

import type { Request, Response, NextFunction } from "express";

/* ------------------------------------------------------------------ */
/* Security headers                                                    */
/* ------------------------------------------------------------------ */

export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader(
    "Permissions-Policy",
    "camera=(self), microphone=(self), geolocation=(self), payment=(), usb=(), interest-cohort=()"
  );
  if (req.secure || req.get("x-forwarded-proto") === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  if (req.path.startsWith("/api/")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
}

/* ------------------------------------------------------------------ */
/* Rate limiting (fixed window per IP and bucket)                      */
/* ------------------------------------------------------------------ */

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let rateLimitedTotal = 0;

export function rateLimit(name: string, max: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${name}:${ip}`;
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count++;
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - bucket.count)));
    if (bucket.count > max) {
      rateLimitedTotal++;
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "অনেক বেশি অনুরোধ এসেছে। কিছুক্ষণ পর আবার চেষ্টা করুন। (Too many requests, please try again shortly.)",
        retryAfter,
      });
    }
    next();
  };
}

// Drop expired buckets so memory stays flat.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}, 5 * 60 * 1000).unref();

/* ------------------------------------------------------------------ */
/* Input checks                                                        */
/* ------------------------------------------------------------------ */

/** Rejects any string field in the JSON body longer than `maxChars`, except the named image fields. */
export function limitTextFields(maxChars: number, imageFields: string[] = ["image"]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body;
    if (body && typeof body === "object") {
      for (const [field, value] of Object.entries(body)) {
        if (imageFields.includes(field)) continue;
        if (typeof value === "string" && value.length > maxChars) {
          return res.status(413).json({ error: `"${field}" is too long (max ${maxChars} characters).` });
        }
      }
    }
    next();
  };
}

/* ------------------------------------------------------------------ */
/* Metrics                                                             */
/* ------------------------------------------------------------------ */

type RouteStats = { count: number; errors: number; totalMs: number; maxMs: number };
const routeStats = new Map<string, RouteStats>();
const recentErrors: { at: string; route: string; status: number }[] = [];
const startedAt = Date.now();
let totalRequests = 0;

export function requestMetrics(req: Request, res: Response, next: NextFunction) {
  if (!req.path.startsWith("/api/")) return next();
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    // Group by route, not raw URL, so ids never end up in the stats.
    const route = `${req.method} ${req.path.replace(/\/[0-9a-f-]{8,}$/i, "/:id")}`;
    const stats = routeStats.get(route) || { count: 0, errors: 0, totalMs: 0, maxMs: 0 };
    stats.count++;
    stats.totalMs += ms;
    stats.maxMs = Math.max(stats.maxMs, ms);
    if (res.statusCode >= 500 || res.statusCode === 429) {
      stats.errors++;
      recentErrors.unshift({ at: new Date().toISOString(), route, status: res.statusCode });
      recentErrors.length = Math.min(recentErrors.length, 30);
    }
    routeStats.set(route, stats);
    totalRequests++;
  });
  next();
}

export function getMetricsSnapshot() {
  const mem = process.memoryUsage();
  return {
    startedAt: new Date(startedAt).toISOString(),
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    nodeVersion: process.version,
    memoryMb: { rss: Math.round(mem.rss / 1048576), heapUsed: Math.round(mem.heapUsed / 1048576) },
    totalRequests,
    rateLimitedTotal,
    routes: [...routeStats.entries()]
      .map(([route, s]) => ({
        route,
        count: s.count,
        errors: s.errors,
        avgMs: Math.round(s.totalMs / Math.max(1, s.count)),
        maxMs: Math.round(s.maxMs),
      }))
      .sort((a, b) => b.count - a.count),
    recentErrors: [...recentErrors],
  };
}
