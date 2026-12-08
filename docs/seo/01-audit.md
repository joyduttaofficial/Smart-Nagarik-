# Smart Nagorik — SEO audit (before changes)

Audited on 8 December 2026 against the live site (https://smartnagorik.moderninnovix.com) and the `main` branch at commit e6fae98.

## 1. Architecture

| Item | Finding |
|---|---|
| Framework | React 19 single-page app built with Vite 6, styled with Tailwind v4. **Not Next.js**: the Next.js files the brief suggests (`app/layout.tsx`, `app/sitemap.ts`, …) do not apply. |
| Server | Express (`server.ts`, started through `server.js`) on Hostinger Node.js 22. It serves the built app plus the `/api/*` endpoints. |
| Routing | Inside the app, screens switch through React state (`activeTab`, `homeSubView`), not URLs. The only real URLs are `/`, `/desh` and `/desh/<district>` (64 districts). |
| Data | Firebase Auth and Firestore; Gemini AI runs through the server. |
| Rendering | The app renders in the browser. `index.html` contains a small static summary (an h1 and a feature list) that crawlers without JavaScript can read; React replaces it on load. |

## 2. Findings by priority

### Critical
1. **Almost no indexable URLs.** All tools (NID, passport, tax, land, drafter, …) live inside one URL, so search engines cannot index a page per service. The sitemap lists 66 URLs: the homepage, `/desh` and 64 district pages, which differ only in the district name.
2. **Soft 404s.** Every unknown path (for example `/bn/`, `/blog`, `/desh/notadistrict`) returns HTTP 200 with the homepage. Search engines treat these as duplicates or soft 404s.
3. **Contact page shows an address that is very likely not real:** "স্মার্ট নাগরিক ভবন, আইসিটি টাওয়ার, আগারগাঁও, শেরে বাংলা নগর, ঢাকা-১২০৭" (Smart Nagorik Bhaban, ICT Tower, Agargaon, Sher-e-Bangla Nagar, Dhaka-1207). It suggests a government building, which hurts trust and conflicts with presenting the site as an independent, non-government platform. **This needs the owner's decision; it has not been changed.**
4. **No published trust pages.** There is no privacy policy, terms, disclaimer, editorial policy or AI usage disclosure at a public URL. The site collects names, phone numbers, AI chat messages and documents.

### High
5. **No bilingual URLs or hreflang.** Bangla and English share one URL. The language is a browser setting (localStorage `app_lang`), so English content can never be indexed separately.
6. **Title mismatch.** The HTML title is "Smart Nagorik | স্মার্ট নাগরিক – AI citizen & business assistant for Bangladesh", but the app replaces it after load with "Smart Nagorik — বাংলাদেশ নাগরিক ও বিজনেস সহায়ক". District pages only get their own title client-side, so the served HTML for all 64 districts carries the same title and description.
7. **Thin structured data.** There is one `WebApplication` block on the homepage only: no `Organization`, `WebSite`, `BreadcrumbList` or `FAQPage`, and no `sameAs` profiles.
8. **No search engine verification support.** There is no hook for Google Search Console or Bing Webmaster verification tags, and no IndexNow.
9. **No social sharing image.** There is no `og:image` or `twitter:image`, so links shared on Facebook, LinkedIn and X show no picture.

### Medium
10. **Weak internal linking.** There are no crawlable `<a href>` links between services: navigation uses buttons that change state.
11. **The homepage H1 is service-led** ("বাংলাদেশের আইন, জমি, ট্যাক্স রিটার্ন ও সকল নাগরিক সেবা—এক প্ল্যাটফর্মে।", roughly "Bangladesh law, land, tax returns and all citizen services in one place"). It does not contain the brand or the "AI assistant" intent.
12. **Large shared bundles.** `firebase` (684 KB, 161 KB gzipped) and `charts` (381 KB) chunks load for every visitor. The charts chunk is only needed in the admin panel.
13. **No web app manifest.** There are icons, but the app cannot be installed.

### Low
14. The `llms.txt` and the static summary do not mention the newer features (AI Agent, tracker, open data).
15. Several unused components remain in the bundle source (LandingPage, PromoSlider and others). They are not shipped because nothing imports them.

## 3. Already in good shape
- `robots.txt` exists, allows search engines and AI crawlers, and blocks `/api/`.
- `sitemap.xml` and `llms.txt` exist (added in an earlier pass).
- Per-path canonical URLs for `/`, `/desh` and each district.
- Hashed assets are cached for a year; HTML is not cached.
- Security headers, HTTPS with HSTS, and rate limiting on the API.
- `lang="bn"` on the document; Bangla text is real Unicode, not images.
- The site works on phones, with no sideways scrolling from 320 to 1280 px.
- Admin and private data sit behind sign-in and Firestore rules, and no private routes have public URLs.
