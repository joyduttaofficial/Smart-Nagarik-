# Smart Nagorik — SEO and brand authority work: final report

Date: 8 December 2026. The audit that came before this work is in `01-audit.md`, and the keyword map is in `03-keyword-map.md`.

The app was **not rebuilt**. The React app, sign-in, the database layout and every existing tool work as before. The new public pages are rendered by the existing Express server.

## 1. Done and tested locally

| Area | What changed | How it was tested |
|---|---|---|
| Homepage | Title "Smart Nagorik \| AI Citizen Assistant Bangladesh", the requested meta description, and the H1 "বাংলাদেশের নাগরিক ও ব্যবসার জন্য স্মার্ট AI সহকারী" (English: "Smart Nagorik – Your AI-Powered Citizen and Business Assistant in Bangladesh"). The title the app sets after loading now matches. | Served HTML and rendered app checked in the browser |
| Bilingual pages | 22 pages × 2 languages = 44 URLs under `/bn/…/` and `/en/…/`: home, services, ai-assistant, government-services, nid, passport, birth-registration, land-services, tax-services, business-services, document-generator, districts, emergency, about, contact, blog, one article, and 5 policy pages. Plain HTML with no JavaScript needed, so search engines and AI crawlers read them directly. | Crawl of all 44 pages |
| hreflang and canonical | Each page has a self-canonical URL and `bn-BD`, `en-BD` and `x-default` alternates that point at each other. There is **no redirect by IP address or browser language**. | Reciprocity checked on every page |
| URL hygiene | `/bn/nid` and `/en/NID/` both 301 to `/en/nid/` (lower case, trailing slash). | Status codes checked |
| Soft 404s fixed | Unknown addresses (`/blog`, `/desh/notadistrict`, `/bn/nope/`) now return **404** with `noindex`. The app still loads on them, so visitors are not stranded. | Status codes checked |
| District pages | `/desh/<district>` now has its own title and description in the served HTML (before, only after JavaScript ran). | Checked for several districts |
| Structured data | Organization (Modern Innovix, founder Joy Dutta), WebSite, WebPage/AboutPage/ContactPage, BreadcrumbList, SoftwareApplication (home), Article (blog), and FAQPage only where the questions are shown on the page. No reviews, ratings or government affiliation. | JSON-LD parsed on every page |
| Social sharing | 1200×630 `og-image.png`, Open Graph and Twitter large-image cards on every page. | Image rendered and checked |
| Icons and manifest | `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `manifest.webmanifest`. | 200 responses |
| Sitemap and robots | The sitemap now lists 110 URLs (app, 64 districts, 44 bilingual pages) with hreflang alternates and last-reviewed dates. robots.txt is unchanged (allows search and AI crawlers, blocks `/api/`). `llms.txt` is updated with the new pages and the independence statement. | Fetched and parsed |
| Internal links | Every public page has a header menu, a language switcher, breadcrumbs and a footer linking all guides and policies. The static homepage HTML links to the guides. | 131 internal links checked: none broken |
| Trust pages | About, Contact, Privacy, Terms, Disclaimer, Editorial policy (which also covers content updates) and AI usage disclosure. Each page states that Smart Nagorik is an independent platform, not a government portal, and shows a "last reviewed" date and its official sources. | Crawl |
| Search engine verification | Google, Bing and Yandex verification tags are added automatically once their environment variables are set. | Tested with sample values, and without them |
| IndexNow | Key file at `/f89df0e8a8b2e629b63149d5525cc70e.txt`. One minute after each production start, all public URLs are sent to IndexNow (Bing, Yandex and others). | Key file served; the live submission happens after deploy |
| Analytics readiness | GA4 loads **only** if `GA_MEASUREMENT_ID` is set. It sends page views without the query string, with IP anonymisation and Google signals off. Chat text, documents and form contents are never sent. | Tested with a sample id, and without it |
| Admin "SEO Audit" tab | Search-result preview, title/description/H1 length and duplicate warnings, and a setup checklist showing which environment variables are missing. Super admins only. | API returns 401 without sign-in. **The tab itself was not opened**, because that needs an admin sign-in |
| App deep links | `/?open=tax&lang=en` opens that tool in that language, then cleans the URL. The buttons on the public pages use this. | Checked in the browser |
| Privacy fixes | The app no longer writes a made-up IP address ("103.242.21.14") and location to `user_logs`. `firestore.rules` now lets only super admins read user logs, and stops users changing their own status. | Code updated. **The rules take effect only after you publish them** (see below) |
| Logo text | The logo's hidden label said "Official Emblem"; it now says "Smart Nagorik logo". | — |

The SPA footer itself was **not** changed, to keep the published layout. The crawlable links are in the new pages and in the homepage's static HTML.

## 2. Needs you (external accounts or decisions)

1. **Publish `firestore.rules`** in the Firebase console (Firestore → Rules). This also includes the rules still waiting from the previous update.
2. **Google Search Console:** add the property, choose "HTML tag", and put only the `content` value in hPanel as `GOOGLE_SITE_VERIFICATION`. Redeploy, click Verify, then submit `https://smartnagorik.moderninnovix.com/sitemap.xml`.
3. **Bing Webmaster Tools:** do the same with `BING_SITE_VERIFICATION`, or import the site from Search Console.
4. **Optional:** set `GA_MEASUREMENT_ID` (format `G-XXXXXXX`) to turn on GA4.
5. **Social profiles:** none exist yet, so none are claimed. When you create real ones, set `SOCIAL_PROFILES` to a comma-separated list of their URLs; they then appear as `sameAs`.
6. **Contact page address:** the in-app Contact page still shows "স্মার্ট নাগরিক ভবন, আইসিটি টাওয়ার, আগারগাঁও…". It reads like a government building and was not changed. Please confirm whether it is real; if not, it should be removed or replaced with a real address.
7. **Content:** before you add fees, deadlines or processing times to any guide, check them on the official portal.

## 3. Not promised

No ranking, traffic or indexing timeline is guaranteed. How quickly pages are indexed depends on the search engines. Use Search Console's Pages and Performance reports to track progress.

## 4. Agent readiness (9 December 2026)

| Item | What changed |
|---|---|
| Content signals | robots.txt declares `Content-Signal: search=yes, ai-input=yes, ai-train=no` for all crawlers. |
| Organization details | JSON-LD now has `email` and a `contactPoint` (moderninnovix@gmail.com, contact page, Bangla and English). `telephone` and `address` are added only if you set `CONTACT_PHONE` / `ORG_ADDRESS` in hPanel. None were invented. |
| sameAs | Filled from `SOCIAL_PROFILES` once real profiles exist. |
| Contact links | The homepage and every public page link to the contact page and to `mailto:moderninnovix@gmail.com`. |
| Markdown | `/` and every `/bn/…/` and `/en/…/` page return Markdown for `Accept: text/markdown`, or at `…/index.md`. |
| Link headers | RFC 8288 `Link` headers point to the Markdown version, `llms.txt`, the sitemap and the MCP server card. |
| MCP server | Read-only server at `/mcp` (Streamable HTTP, JSON responses, no sign-in, rate-limited to 60 requests/minute per IP). Tools: `list_guides`, `get_guide`, `search_guides`, `list_districts`, `get_emergency_numbers`. It uses only public page content: no AI calls, no Firestore, no user data. Card at `/.well-known/mcp/server-card.json`. |
