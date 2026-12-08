// Server-rendered public pages under /bn/ and /en/.
//
// These pages are plain HTML with no JavaScript, so search engines and AI
// crawlers can read them without running the app. Each page links to the tool
// inside the Smart Nagorik app that does the work.

import type { Lang, Localized, SeoPage } from "./types";
import { PAGES } from "./content";
import { TRUST_PAGES, BLOG_ARTICLES, BLOG_INDEX } from "./content-trust";
import { DISTRICTS_BD, DIVISIONS_BD } from "../../src/data/bangladeshDistrictsData";

export const ALL_PAGES: SeoPage[] = [...PAGES, ...TRUST_PAGES, BLOG_INDEX, ...BLOG_ARTICLES];
const BY_SLUG = new Map(ALL_PAGES.map((p) => [p.slug, p]));

export function findPage(slug: string): SeoPage | undefined {
  return BY_SLUG.get(slug);
}

export function pagePath(lang: Lang, slug: string): string {
  return `/${lang}/${slug ? `${slug}/` : ""}`;
}

/** Values the server reads from environment variables. */
export interface SiteConfig {
  siteUrl: string;
  googleVerification?: string;
  bingVerification?: string;
  yandexVerification?: string;
  gaMeasurementId?: string;
  /** Real, owned social profile URLs for Organization.sameAs. */
  sameAs: string[];
  contactEmail: string;
  contactPhone?: string;
  /** Postal address as one line, only if the owner sets it. */
  address?: string;
}

export function siteConfigFromEnv(siteUrl: string): SiteConfig {
  const clean = (v?: string) => (v || "").trim() || undefined;
  const ga = clean(process.env.GA_MEASUREMENT_ID);
  return {
    siteUrl,
    googleVerification: clean(process.env.GOOGLE_SITE_VERIFICATION),
    bingVerification: clean(process.env.BING_SITE_VERIFICATION),
    yandexVerification: clean(process.env.YANDEX_VERIFICATION),
    // Only a GA4 id shape is accepted, so nothing else can be injected.
    gaMeasurementId: ga && /^G-[A-Z0-9]{4,15}$/.test(ga) ? ga : undefined,
    contactEmail: clean(process.env.CONTACT_EMAIL) || "moderninnovix@gmail.com",
    contactPhone: clean(process.env.CONTACT_PHONE),
    address: clean(process.env.ORG_ADDRESS),
    sameAs: (process.env.SOCIAL_PROFILES || "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^https:\/\/[^\s"<>]+$/.test(s)),
  };
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** JSON for a <script type="application/ld+json"> block; "<" is escaped so text cannot close the tag. */
const ld = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (lang === "en") return `${d} ${EN_MONTHS[m - 1]} ${y}`;
  const bn = (n: number) => String(n).replace(/\d/g, (c) => BN_DIGITS[Number(c)]);
  return `${bn(d)} ${BN_MONTHS[m - 1]} ${bn(y)}`;
}

const UI = {
  bn: {
    brand: "স্মার্ট নাগরিক",
    nav: [
      ["services", "সেবাসমূহ"],
      ["ai-assistant", "এআই সহকারী"],
      ["districts", "৬৪ জেলা"],
      ["emergency", "জরুরি"],
      ["blog", "ব্লগ"],
    ],
    openApp: "অ্যাপ খুলুন",
    switchTo: "English",
    home: "হোম",
    reviewed: "সর্বশেষ পর্যালোচনা",
    published: "প্রকাশিত",
    sources: "অফিসিয়াল উৎস",
    faq: "সাধারণ প্রশ্নোত্তর",
    footerServices: "সেবা নির্দেশিকা",
    footerAbout: "স্মার্ট নাগরিক",
    footerPolicies: "নীতিমালা",
    independent:
      "স্মার্ট নাগরিক একটি স্বাধীন ডিজিটাল সহায়তা প্ল্যাটফর্ম, কোনো সরকারি পোর্টাল নয়। এখানের তথ্য সাধারণ নির্দেশনা, আইনি পরামর্শ নয়। আবেদন সবসময় অফিসিয়াল পোর্টালে করুন।",
    builtBy: "তৈরি করেছে",
    division: "বিভাগ",
    readMore: "পড়ুন",
    notFoundTitle: "পাতাটি পাওয়া যায়নি",
    notFoundBody: "আপনি যে পাতাটি খুঁজছেন তা নেই বা সরানো হয়েছে।",
    skip: "মূল লেখায় যান",
  },
  en: {
    brand: "Smart Nagorik",
    nav: [
      ["services", "Services"],
      ["ai-assistant", "AI assistant"],
      ["districts", "64 districts"],
      ["emergency", "Emergency"],
      ["blog", "Blog"],
    ],
    openApp: "Open the app",
    switchTo: "বাংলা",
    home: "Home",
    reviewed: "Last reviewed",
    published: "Published",
    sources: "Official sources",
    faq: "Frequently asked questions",
    footerServices: "Service guides",
    footerAbout: "Smart Nagorik",
    footerPolicies: "Policies",
    independent:
      "Smart Nagorik is an independent digital assistance platform, not a government portal. Information here is general guidance, not legal advice. Always apply on the official portal.",
    builtBy: "Built by",
    division: "Division",
    readMore: "Read",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you are looking for does not exist or has moved.",
    skip: "Skip to content",
  },
} as const;

const FOOTER_SERVICES = [
  "government-services",
  "nid",
  "passport",
  "birth-registration",
  "land-services",
  "tax-services",
  "business-services",
  "document-generator",
  "districts",
  "emergency",
];
const FOOTER_ABOUT = ["about", "services", "ai-assistant", "blog", "contact"];
const FOOTER_POLICIES = ["privacy", "terms", "disclaimer", "editorial-policy", "ai-disclosure"];

/** Page title with the brand appended when it is missing and still fits. */
export function fullTitle(page: SeoPage, lang: Lang): string {
  const t = page[lang].title;
  if (/smart nagorik|স্মার্ট নাগরিক/i.test(t)) return t;
  const branded = `${t} | ${lang === "bn" ? "স্মার্ট নাগরিক" : "Smart Nagorik"}`;
  return branded.length <= 70 ? branded : t;
}

/** Short link text: the page H1 is too long for menus. */
function shortName(page: SeoPage, lang: Lang): string {
  const t = page[lang].title.split("|")[0].trim();
  return t.replace(/\s+[—–-]\s+.*$/, "").trim();
}

const CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:"Hind Siliguri","Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#1e293b;background:#f8fafc;line-height:1.7;font-size:17px}
a{color:#006a4e}
a:hover{color:#004d38}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px;z-index:9}
header{background:#006a4e;color:#fff;border-bottom:3px solid #f42a41}
.bar{max-width:1040px;margin:0 auto;padding:10px 20px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px}
.logo{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:700;font-size:1.15rem}
.logo img{width:34px;height:34px}
nav{display:flex;flex-wrap:wrap;gap:4px 14px;flex:1}
nav a{color:#e2f5ee;text-decoration:none;font-size:.95rem}
nav a:hover,nav a[aria-current]{color:#fff;text-decoration:underline}
.actions{display:flex;gap:8px;align-items:center}
.btn{display:inline-block;background:#f42a41;color:#fff;text-decoration:none;padding:6px 14px;border-radius:8px;font-weight:600;font-size:.95rem}
.btn:hover{background:#d61f35;color:#fff}
.lang{color:#fff;border:1px solid rgba(255,255,255,.6);padding:5px 12px;border-radius:8px;text-decoration:none;font-size:.95rem}
main{max-width:820px;margin:0 auto;padding:24px 20px 40px}
.crumbs{font-size:.9rem;color:#64748b;margin-bottom:8px}
.crumbs a{color:#64748b}
h1{color:#006a4e;font-size:1.85rem;line-height:1.35;margin:4px 0 12px}
h2{font-size:1.3rem;margin:32px 0 8px;color:#0f172a}
h3{font-size:1.05rem;margin:18px 0 4px}
.intro{font-size:1.1rem;color:#334155}
.meta{font-size:.9rem;color:#64748b}
.cta{margin:20px 0}
.cta .btn{padding:10px 18px;font-size:1rem}
.note{background:#ecfdf5;border-left:4px solid #006a4e;padding:12px 16px;border-radius:6px;font-size:.95rem}
ol li,ul li{margin:4px 0}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px 16px;padding:0;list-style:none}
.post{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 18px;margin:12px 0}
.post h2{margin:0 0 4px;font-size:1.15rem}
footer{background:#0f172a;color:#cbd5e1;font-size:.92rem}
footer .cols{max-width:1040px;margin:0 auto;padding:28px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px}
footer h2{color:#fff;font-size:1rem;margin:0 0 8px}
footer ul{list-style:none;margin:0;padding:0}
footer a{color:#cbd5e1}
footer .legal{max-width:1040px;margin:0 auto;padding:0 20px 24px;color:#94a3b8;font-size:.85rem}
@media (max-width:640px){h1{font-size:1.5rem}body{font-size:16px}}
`;

interface RenderOptions {
  status?: number;
  noindex?: boolean;
}

function headTags(cfg: SiteConfig): string {
  const tags: string[] = [];
  if (cfg.googleVerification)
    tags.push(`<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">`);
  if (cfg.bingVerification) tags.push(`<meta name="msvalidate.01" content="${esc(cfg.bingVerification)}">`);
  if (cfg.yandexVerification) tags.push(`<meta name="yandex-verification" content="${esc(cfg.yandexVerification)}">`);
  if (cfg.gaMeasurementId) tags.push(gaSnippet(cfg.gaMeasurementId));
  return tags.join("\n");
}

/**
 * GA4 page views only: IP truncation on, no ad personalisation signals, and
 * the URL is sent without its query string so nothing typed into a form or a
 * deep link can reach analytics.
 */
export function gaSnippet(id: string): string {
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${id}",{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});</script>`;
}

export function organizationLd(siteUrl: string, cfg: Pick<SiteConfig, "sameAs" | "contactEmail" | "contactPhone" | "address">) {
  return {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "Modern Innovix",
    url: "https://moderninnovix.com",
    founder: { "@type": "Person", name: "Joy Dutta" },
    areaServed: { "@type": "Country", name: "Bangladesh" },
    email: cfg.contactEmail,
    ...(cfg.contactPhone ? { telephone: cfg.contactPhone } : {}),
    ...(cfg.address
      ? { address: { "@type": "PostalAddress", streetAddress: cfg.address, addressCountry: "BD" } }
      : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: cfg.contactEmail,
      ...(cfg.contactPhone ? { telephone: cfg.contactPhone } : {}),
      url: `${siteUrl}/en/contact/`,
      availableLanguage: ["bn", "en"],
    },
    ...(cfg.sameAs.length ? { sameAs: cfg.sameAs } : {}),
  };
}

export function websiteLd(siteUrl: string) {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "Smart Nagorik",
    alternateName: ["স্মার্ট নাগরিক", "SmartNagorik"],
    url: `${siteUrl}/`,
    inLanguage: ["bn-BD", "en-BD"],
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

export function softwareLd(siteUrl: string, description: string) {
  return {
    "@type": "SoftwareApplication",
    "@id": `${siteUrl}/#app`,
    name: "Smart Nagorik",
    alternateName: "স্মার্ট নাগরিক",
    url: `${siteUrl}/`,
    description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    inLanguage: ["bn", "en"],
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
    areaServed: { "@type": "Country", name: "Bangladesh" },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
}

function breadcrumbTrail(page: SeoPage, lang: Lang): { name: string; path: string }[] {
  const trail: { name: string; path: string }[] = [{ name: UI[lang].home, path: pagePath(lang, "") }];
  if (!page.slug) return trail;
  if (page.slug.startsWith("blog/")) trail.push({ name: shortName(BLOG_INDEX, lang), path: pagePath(lang, "blog") });
  trail.push({ name: shortName(page, lang), path: pagePath(lang, page.slug) });
  return trail;
}

function renderSections(c: Localized): string {
  return c.sections
    .map((s) => {
      let out = `<h2>${esc(s.h2)}</h2>`;
      for (const p of s.p || []) out += `<p>${esc(p)}</p>`;
      if (s.list?.length) out += `<ul>${s.list.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
      if (s.steps?.length) out += `<ol>${s.steps.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>`;
      if (s.links?.length)
        out += `<ul>${s.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join("")}</ul>`;
      return out;
    })
    .join("\n");
}

function renderDistricts(lang: Lang): string {
  return DIVISIONS_BD.map((div) => {
    const items = DISTRICTS_BD.filter((d) => d.divisionId === div.id)
      .map((d) => `<li><a href="/desh/${d.id}">${esc(lang === "bn" ? d.nameBn : d.nameEn)}</a></li>`)
      .join("");
    return `<h2>${esc(lang === "bn" ? div.nameBn : div.nameEn)}</h2><ul class="cards">${items}</ul>`;
  }).join("\n");
}

function renderBlogList(lang: Lang): string {
  return BLOG_ARTICLES.map((a) => {
    const c = a[lang];
    return `<article class="post"><h2><a href="${pagePath(lang, a.slug)}">${esc(c.h1)}</a></h2><p class="meta">${UI[lang].published}: <time datetime="${a.published || a.updated}">${formatDate(a.published || a.updated, lang)}</time></p><p>${esc(c.description)}</p></article>`;
  }).join("\n");
}

function footerList(slugs: string[], lang: Lang): string {
  return slugs
    .map((s) => findPage(s))
    .filter((p): p is SeoPage => !!p)
    .map((p) => `<li><a href="${pagePath(lang, p.slug)}">${esc(shortName(p, lang))}</a></li>`)
    .join("");
}

function shell(opts: {
  lang: Lang;
  title: string;
  description: string;
  canonical?: string;
  alternates?: { bn: string; en: string };
  ogType: string;
  jsonLd: unknown[];
  body: string;
  activeSlug?: string;
  noindex?: boolean;
  cfg: SiteConfig;
}): string {
  const { lang, cfg } = opts;
  const t = UI[lang];
  const other: Lang = lang === "bn" ? "en" : "bn";
  const site = cfg.siteUrl;
  const ogImage = `${site}/og-image.png`;
  const switchHref = opts.alternates ? opts.alternates[other] : pagePath(other, "");
  const nav = t.nav
    .map(
      ([slug, label]) =>
        `<a href="${pagePath(lang, slug)}"${opts.activeSlug === slug ? ' aria-current="page"' : ""}>${label}</a>`
    )
    .join("");

  return `<!doctype html>
<html lang="${lang === "bn" ? "bn-BD" : "en-BD"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}">
${opts.noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
${opts.canonical ? `<link rel="canonical" href="${opts.canonical}">\n<link rel="alternate" type="text/markdown" href="${opts.canonical}index.md">` : ""}
${
  opts.alternates
    ? `<link rel="alternate" hreflang="bn-BD" href="${site}${opts.alternates.bn}">
<link rel="alternate" hreflang="en-BD" href="${site}${opts.alternates.en}">
<link rel="alternate" hreflang="x-default" href="${site}${opts.alternates.en}">`
    : ""
}
<meta name="theme-color" content="#006A4E">
<link rel="icon" type="image/svg+xml" href="/smart-nagorik-logo.svg">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="${opts.ogType}">
<meta property="og:site_name" content="Smart Nagorik">
<meta property="og:locale" content="${lang === "bn" ? "bn_BD" : "en_US"}">
<meta property="og:locale:alternate" content="${lang === "bn" ? "en_US" : "bn_BD"}">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.description)}">
${opts.canonical ? `<meta property="og:url" content="${opts.canonical}">` : ""}
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Smart Nagorik — AI citizen assistant for Bangladesh">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(opts.title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap" media="print" onload="this.media='all'">
<style>${CSS.trim()}</style>
${opts.jsonLd.length ? ld({ "@context": "https://schema.org", "@graph": opts.jsonLd }) : ""}
${headTags(cfg)}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header><div class="bar">
<a class="logo" href="${pagePath(lang, "")}"><img src="/smart-nagorik-logo.svg" alt="" width="34" height="34">${t.brand}</a>
<nav aria-label="${lang === "bn" ? "প্রধান মেনু" : "Main menu"}">${nav}</nav>
<div class="actions"><a class="lang" href="${switchHref}" hreflang="${other}" lang="${other}">${t.switchTo}</a><a class="btn" href="/?lang=${lang}">${t.openApp}</a></div>
</div></header>
<main id="main">
${opts.body}
</main>
<footer>
<div class="cols">
<div><h2>${t.footerServices}</h2><ul>${footerList(FOOTER_SERVICES, lang)}</ul></div>
<div><h2>${t.footerAbout}</h2><ul>${footerList(FOOTER_ABOUT, lang)}</ul></div>
<div><h2>${t.footerPolicies}</h2><ul>${footerList(FOOTER_POLICIES, lang)}</ul></div>
</div>
<p class="legal">${esc(t.independent)} ${t.builtBy} <a href="https://moderninnovix.com">Modern Innovix</a> · <a href="${pagePath(lang, "contact")}">${lang === "bn" ? "যোগাযোগ" : "Contact"}</a> · <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a></p>
</footer>
</body>
</html>`;
}

export function renderSeoPage(page: SeoPage, lang: Lang, cfg: SiteConfig): string {
  const c = page[lang];
  const t = UI[lang];
  const site = cfg.siteUrl;
  const path = pagePath(lang, page.slug);
  const url = `${site}${path}`;
  const trail = breadcrumbTrail(page, lang);
  const isArticle = page.kind === "article";

  const graph: unknown[] = [
    organizationLd(site, cfg),
    websiteLd(site),
    {
      "@type": isArticle ? "WebPage" : page.kind === "blog" ? "CollectionPage" : page.slug === "about" ? "AboutPage" : page.slug === "contact" ? "ContactPage" : "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: fullTitle(page, lang),
      description: c.description,
      inLanguage: lang === "bn" ? "bn-BD" : "en-BD",
      isPartOf: { "@id": `${site}/#website` },
      dateModified: page.updated,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: trail.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, item: `${site}${b.path}` })),
    },
  ];
  if (!page.slug) graph.push(softwareLd(site, c.description));
  if (isArticle) {
    graph.push({
      "@type": "Article",
      "@id": `${url}#article`,
      headline: c.h1,
      description: c.description,
      inLanguage: lang === "bn" ? "bn-BD" : "en-BD",
      datePublished: page.published || page.updated,
      dateModified: page.updated,
      mainEntityOfPage: { "@id": `${url}#webpage` },
      author: { "@id": `${site}/#organization` },
      publisher: { "@id": `${site}/#organization` },
      image: `${site}/og-image.png`,
    });
  }
  if (c.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }

  const crumbs =
    trail.length > 1
      ? `<nav class="crumbs" aria-label="${lang === "bn" ? "অবস্থান" : "Breadcrumb"}">${trail
          .map((b, i) =>
            i === trail.length - 1 ? `<span aria-current="page">${esc(b.name)}</span>` : `<a href="${b.path}">${esc(b.name)}</a>`
          )
          .join(" › ")}</nav>`
      : "";

  let body = `${crumbs}<h1>${esc(c.h1)}</h1>`;
  if (isArticle && page.published) {
    body += `<p class="meta">${t.published}: <time datetime="${page.published}">${formatDate(page.published, lang)}</time></p>`;
  }
  body += `<p class="intro">${esc(c.intro)}</p>`;
  if (c.cta) body += `<p class="cta"><a class="btn" href="${esc(c.cta.href)}">${esc(c.cta.label)}</a></p>`;
  if (page.kind === "districts") body += renderDistricts(lang);
  if (page.kind === "blog") body += renderBlogList(lang);
  body += renderSections(c);
  if (c.faq?.length) {
    body += `<h2>${t.faq}</h2>${c.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}`;
  }
  if (c.sources?.length) {
    body += `<h2>${t.sources}</h2><ul>${c.sources
      .map((s) => `<li><a href="${esc(s.href)}" rel="noopener" target="_blank">${esc(s.label)}</a></li>`)
      .join("")}</ul>`;
  }
  body += `<p class="note">${esc(t.independent)}</p>`;
  body += `<p class="meta">${t.reviewed}: <time datetime="${page.updated}">${formatDate(page.updated, lang)}</time></p>`;

  return shell({
    lang,
    title: fullTitle(page, lang),
    description: c.description,
    canonical: url,
    alternates: { bn: pagePath("bn", page.slug), en: pagePath("en", page.slug) },
    ogType: isArticle ? "article" : "website",
    jsonLd: graph,
    body,
    activeSlug: page.slug.split("/")[0],
    cfg,
  });
}

export function renderNotFound(lang: Lang, cfg: SiteConfig): string {
  const t = UI[lang];
  const links = ["services", "ai-assistant", "districts", "emergency", "contact"]
    .map((s) => findPage(s)!)
    .map((p) => `<li><a href="${pagePath(lang, p.slug)}">${esc(shortName(p, lang))}</a></li>`)
    .join("");
  return shell({
    lang,
    title: `${t.notFoundTitle} | ${t.brand}`,
    description: t.notFoundBody,
    ogType: "website",
    jsonLd: [],
    body: `<h1>${t.notFoundTitle}</h1><p class="intro">${t.notFoundBody}</p><ul><li><a href="${pagePath(lang, "")}">${t.home}</a></li>${links}</ul>`,
    noindex: true,
    cfg,
  });
}

/** Every indexable page URL, with both language versions, for the sitemap. */
export function sitemapEntries(siteUrl: string) {
  return ALL_PAGES.flatMap((p) =>
    (["bn", "en"] as Lang[]).map((lang) => ({
      loc: `${siteUrl}${pagePath(lang, p.slug)}`,
      lastmod: p.updated,
      alternates: { bn: `${siteUrl}${pagePath("bn", p.slug)}`, en: `${siteUrl}${pagePath("en", p.slug)}` },
      priority: !p.slug ? "0.9" : p.kind === "trust" ? "0.3" : "0.7",
    }))
  );
}

/** Title / description / H1 of each page, for the admin SEO audit. */
export function seoReport(siteUrl: string) {
  const rows = ALL_PAGES.flatMap((p) =>
    (["bn", "en"] as Lang[]).map((lang) => ({
      url: `${siteUrl}${pagePath(lang, p.slug)}`,
      lang,
      kind: p.kind,
      title: fullTitle(p, lang),
      description: p[lang].description,
      h1: p[lang].h1,
      updated: p.updated,
      hasFaq: !!p[lang].faq?.length,
      sources: p[lang].sources?.length || 0,
    }))
  );
  const count = (key: "title" | "description" | "h1") => {
    const m = new Map<string, number>();
    rows.forEach((r) => m.set(r[key], (m.get(r[key]) || 0) + 1));
    return m;
  };
  const titles = count("title");
  const descs = count("description");
  const h1s = count("h1");
  return rows.map((r) => {
    const warnings: string[] = [];
    if (!r.title) warnings.push("Missing title");
    else if (r.title.length > 70) warnings.push(`Title is ${r.title.length} characters; it may be cut off in results`);
    if (!r.description) warnings.push("Missing meta description");
    else if (r.description.length > 170) warnings.push(`Description is ${r.description.length} characters; it may be cut off`);
    else if (r.description.length < 70) warnings.push("Description is short");
    if (!r.h1) warnings.push("Missing H1");
    if ((titles.get(r.title) || 0) > 1) warnings.push("Duplicate title");
    if ((descs.get(r.description) || 0) > 1) warnings.push("Duplicate description");
    if ((h1s.get(r.h1) || 0) > 1) warnings.push("Duplicate H1");
    return { ...r, warnings };
  });
}

/* ------------------------------------------------------------------ */
/* Markdown versions, served when a client asks for text/markdown.     */
/* ------------------------------------------------------------------ */

const mdText = (s: string) => s.replace(/\s+/g, " ").trim();

export function renderSeoMarkdown(page: SeoPage, lang: Lang, cfg: SiteConfig): string {
  const c = page[lang];
  const t = UI[lang];
  const site = cfg.siteUrl;
  const abs = (href: string) => (href.startsWith("/") ? `${site}${href}` : href);
  const out: string[] = [`# ${mdText(c.h1)}`, "", mdText(c.intro), ""];
  if (c.cta) out.push(`[${c.cta.label}](${abs(c.cta.href)})`, "");
  if (page.kind === "districts") {
    for (const div of DIVISIONS_BD) {
      out.push(`## ${lang === "bn" ? div.nameBn : div.nameEn}`, "");
      for (const d of DISTRICTS_BD.filter((x) => x.divisionId === div.id))
        out.push(`- [${lang === "bn" ? d.nameBn : d.nameEn}](${site}/desh/${d.id})`);
      out.push("");
    }
  }
  if (page.kind === "blog") {
    for (const a of BLOG_ARTICLES) out.push(`- [${a[lang].h1}](${site}${pagePath(lang, a.slug)}): ${mdText(a[lang].description)}`);
    out.push("");
  }
  for (const s of c.sections) {
    out.push(`## ${mdText(s.h2)}`, "");
    for (const p of s.p || []) out.push(mdText(p), "");
    if (s.list?.length) out.push(...s.list.map((i) => `- ${mdText(i)}`), "");
    if (s.steps?.length) out.push(...s.steps.map((i, n) => `${n + 1}. ${mdText(i)}`), "");
    if (s.links?.length) out.push(...s.links.map((l) => `- [${l.label}](${abs(l.href)})`), "");
  }
  if (c.faq?.length) {
    out.push(`## ${t.faq}`, "");
    for (const f of c.faq) out.push(`### ${mdText(f.q)}`, "", mdText(f.a), "");
  }
  if (c.sources?.length) out.push(`## ${t.sources}`, "", ...c.sources.map((s) => `- [${s.label}](${s.href})`), "");
  out.push(`> ${t.independent}`, "", `${t.reviewed}: ${page.updated}`, "");
  const other: Lang = lang === "bn" ? "en" : "bn";
  out.push(`---`, `Canonical: ${site}${pagePath(lang, page.slug)}`, `${other === "en" ? "English" : "বাংলা"}: ${site}${pagePath(other, page.slug)}`, "");
  return `---\ntitle: ${JSON.stringify(fullTitle(page, lang))}\ndescription: ${JSON.stringify(c.description)}\nlang: ${lang}\n---\n\n${out.join("\n")}`;
}

/** Markdown for the app homepage (/), in English with the Bangla name. */
export function renderHomeMarkdown(cfg: SiteConfig): string {
  const site = cfg.siteUrl;
  const hub = findPage("")!;
  const list = (slugs: string[]) =>
    slugs
      .map((s) => findPage(s))
      .filter((p): p is SeoPage => !!p)
      .map((p) => `- [${shortName(p, "en")}](${site}${pagePath("en", p.slug)}) · [বাংলা](${site}${pagePath("bn", p.slug)}): ${mdText(p.en.description)}`)
      .join("\n");
  return `---
title: "Smart Nagorik | AI Citizen Assistant Bangladesh"
lang: en
---

# Smart Nagorik (স্মার্ট নাগরিক)

${mdText(hub.en.intro)}

বাংলায়: ${mdText(hub.bn.intro)}

> ${UI.en.independent}

## Use the app

- Web app: ${site}/ (Bangla by default; add \`?lang=en\` for English)
- Open a tool directly: \`${site}/?open=<tool>&lang=bn|en\`, where tool is one of ai_chat, guides, tax, land, law, draft, tracker, sos, open_data, contact.

## Service guides

${list(FOOTER_SERVICES)}

## About and policies

${list([...FOOTER_ABOUT, ...FOOTER_POLICIES])}

## Contact

- Email: ${cfg.contactEmail}${cfg.contactPhone ? `\n- Phone: ${cfg.contactPhone}` : ""}${cfg.address ? `\n- Address: ${cfg.address}` : ""}
- Contact page: ${site}/en/contact/
- Built by Modern Innovix: https://moderninnovix.com

## For agents

- MCP server (read-only, public data, no sign-in): ${site}/mcp — card at ${site}/.well-known/mcp/server-card.json
- llms.txt: ${site}/llms.txt
- Sitemap: ${site}/sitemap.xml
- Any page under /bn/ or /en/ is available as Markdown: send \`Accept: text/markdown\` or add \`index.md\` to the URL.
`;
}
