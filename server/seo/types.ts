export type Lang = "bn" | "en";

export interface Section {
  h2: string;
  p?: string[];
  list?: string[];
  steps?: string[];
  links?: { label: string; href: string }[];
}

export interface Localized {
  /** <title>, aim for 60 characters or fewer. */
  title: string;
  /** Meta description, aim for 155 characters or fewer. */
  description: string;
  h1: string;
  intro: string;
  sections: Section[];
  faq?: { q: string; a: string }[];
  /** Button that opens the matching tool inside the Smart Nagorik app. */
  cta?: { label: string; href: string };
  /** Official sources the page relies on. */
  sources?: { label: string; href: string }[];
}

export type PageKind = "hub" | "service" | "trust" | "article" | "blog" | "districts";

export interface SeoPage {
  /** URL slug under /bn/ and /en/; "" is the language home. */
  slug: string;
  kind: PageKind;
  /** ISO date the content was last reviewed. */
  updated: string;
  /** ISO date first published (articles). */
  published?: string;
  bn: Localized;
  en: Localized;
}
