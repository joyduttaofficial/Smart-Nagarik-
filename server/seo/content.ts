// Public, indexable content pages for Smart Nagorik, in Bangla and English.
//
// Rules for anything added here:
// - Facts about government services must come from the official portal that
//   is linked in `sources`; do not state fees, deadlines or processing times
//   unless they are verified, because they change.
// - Never claim government affiliation, reviews, ratings or certifications.
// - Each language version is written for its own readers, not machine
//   translated.

import type { SeoPage } from "./types";

export const CONTENT_REVIEWED = "2026-12-08";

const app = (open: string, lang: "bn" | "en") => `/?open=${open}&lang=${lang}`;

const SRC = {
  nid: { label: "Election Commission NID services — services.nidw.gov.bd", href: "https://services.nidw.gov.bd" },
  passport: { label: "Department of Immigration & Passports — epassport.gov.bd", href: "https://www.epassport.gov.bd" },
  dip: { label: "Department of Immigration & Passports — dip.gov.bd", href: "https://dip.gov.bd" },
  bdris: { label: "Birth & Death Registration Information System — bdris.gov.bd", href: "https://bdris.gov.bd" },
  land: { label: "Ministry of Land — land.gov.bd", href: "https://land.gov.bd" },
  eporcha: { label: "e-Porcha land records — eporcha.gov.bd", href: "https://eporcha.gov.bd" },
  mutation: { label: "e-Mutation (Namjari) — mutation.land.gov.bd", href: "https://mutation.land.gov.bd" },
  ldtax: { label: "Land development tax — ldtax.gov.bd", href: "https://ldtax.gov.bd" },
  nbr: { label: "National Board of Revenue — nbr.gov.bd", href: "https://nbr.gov.bd" },
  etin: { label: "NBR e-TIN registration — secure.incometax.gov.bd", href: "https://secure.incometax.gov.bd" },
  ereturn: { label: "NBR online return (e-Return) — etaxnbr.gov.bd", href: "https://etaxnbr.gov.bd" },
  vat: { label: "NBR online VAT — vat.gov.bd", href: "https://vat.gov.bd" },
  rjsc: { label: "Registrar of Joint Stock Companies and Firms — roc.gov.bd", href: "https://roc.gov.bd" },
  egd: { label: "Bangladesh Police online GD — gd.police.gov.bd", href: "https://gd.police.gov.bd" },
  dncrp: { label: "Directorate of National Consumer Rights Protection — dncrp.gov.bd", href: "https://dncrp.gov.bd" },
  portal: { label: "Bangladesh National Portal — bangladesh.gov.bd", href: "https://bangladesh.gov.bd" },
};

const INDEPENDENT_BN =
  "স্মার্ট নাগরিক একটি স্বাধীন ডিজিটাল সহায়তা প্ল্যাটফর্ম; এটি কোনো সরকারি পোর্টাল নয় এবং কোনো সরকারি দপ্তরের সাথে সম্পর্কিত নয়। চূড়ান্ত আবেদন সবসময় সংশ্লিষ্ট অফিসিয়াল পোর্টালে করুন।";
const INDEPENDENT_EN =
  "Smart Nagorik is an independent digital assistance platform. It is not a government portal and is not affiliated with any government office. Always submit applications on the official portal.";

export const PAGES: SeoPage[] = [
  /* ------------------------------------------------------------------ */
  /* Language home                                                       */
  /* ------------------------------------------------------------------ */
  {
    slug: "",
    kind: "hub",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "স্মার্ট নাগরিক | বাংলাদেশের AI নাগরিক সহকারী",
      description:
        "স্মার্ট নাগরিক: বাংলাদেশের নাগরিক ও ব্যবসার জন্য এআই সহকারী। এনআইডি, পাসপোর্ট, জন্ম নিবন্ধন, জমি, ট্যাক্স, ব্যবসা ও দলিলের সহায়তা, বাংলা ও ইংরেজিতে।",
      h1: "বাংলাদেশের নাগরিক ও ব্যবসার জন্য স্মার্ট AI সহকারী",
      intro:
        "স্মার্ট নাগরিক (Smart Nagorik) একটি বিনামূল্যের এআই চালিত সহায়তা প্ল্যাটফর্ম, যা বাংলাদেশের মানুষকে সরকারি সেবা, জমি, কর, ব্যবসা ও আইনি কাগজপত্র সহজ বাংলায় বুঝতে ও প্রস্তুত করতে সাহায্য করে। এটি তৈরি করেছে বাংলাদেশভিত্তিক প্রযুক্তি প্রতিষ্ঠান মডার্ন ইনোভিক্স (Modern Innovix)।",
      sections: [
        {
          h2: "স্মার্ট নাগরিক দিয়ে যা করতে পারবেন",
          list: [
            "এআই সহকারীকে বাংলা বা ইংরেজিতে সরকারি সেবা, আইন ও কাগজপত্র নিয়ে প্রশ্ন করুন।",
            "এনআইডি সংশোধন, পাসপোর্ট, জন্ম নিবন্ধন ও ই-টিনের ধাপে ধাপে নির্দেশিকা দেখুন।",
            "জমির পরিমাপ রূপান্তর, রেজিস্ট্রি খরচের হিসাব ও ফরায়েজ (উত্তরাধিকার) বণ্টন করুন।",
            "আয়কর ও ভ্যাটের আনুমানিক হিসাব করুন।",
            "বাসা ভাড়ার চুক্তি, আবেদনপত্র, জিডি ও আইনি নোটিশের খসড়া তৈরি করুন।",
            "৬৪ জেলার হাসপাতাল, পুলিশ, ফায়ার সার্ভিস ও জরুরি নম্বর খুঁজুন।",
            "নিজের সরকারি আবেদনগুলো ট্র্যাক করুন ও ফলো-আপ রিমাইন্ডার পান।",
          ],
        },
        {
          h2: "কীভাবে কাজ করে",
          steps: [
            "হোমপেজ থেকে প্রয়োজনীয় টুলটি বেছে নিন, অথবা সরাসরি এআই সহকারীকে প্রশ্ন করুন।",
            "নির্দেশিকা পড়ুন বা প্রয়োজনীয় তথ্য দিয়ে হিসাব ও খসড়া তৈরি করুন।",
            "অফিসিয়াল সরকারি পোর্টালের লিংক থেকে চূড়ান্ত আবেদন বা যাচাই করুন।",
          ],
        },
        {
          h2: "কেন স্মার্ট নাগরিকের ওপর আস্থা রাখবেন",
          list: [
            "বেশিরভাগ টুল লগইন ছাড়াই, বিনামূল্যে ব্যবহার করা যায়।",
            "প্রতিটি নির্দেশিকায় অফিসিয়াল সরকারি পোর্টালের লিংক দেওয়া থাকে।",
            "চুক্তিপত্র স্ক্যান, ফসলের রোগ নির্ণয় ও আবেদন ট্র্যাকারের তথ্য আপনার নিজের ডিভাইসেই থাকে।",
            "এআই যা বলে তা প্রাথমিক তথ্য; চূড়ান্ত সিদ্ধান্তের আগে সংশ্লিষ্ট দপ্তরে যাচাই করার কথা আমরা সবসময় মনে করিয়ে দিই।",
          ],
          p: [INDEPENDENT_BN],
        },
      ],
      faq: [
        {
          q: "স্মার্ট নাগরিক কি সরকারি ওয়েবসাইট?",
          a: "না। স্মার্ট নাগরিক মডার্ন ইনোভিক্সের তৈরি একটি স্বাধীন সহায়তা প্ল্যাটফর্ম। এটি সরকারি সেবা বুঝতে সাহায্য করে এবং অফিসিয়াল পোর্টালের লিংক দেয়, কিন্তু নিজে কোনো সরকারি আবেদন গ্রহণ করে না।",
        },
        {
          q: "স্মার্ট নাগরিক ব্যবহার করতে কি টাকা লাগে?",
          a: "না, সব নাগরিক টুল বিনামূল্যে ব্যবহার করা যায় এবং বেশিরভাগ টুলের জন্য লগইন লাগে না।",
        },
        {
          q: "এআই সহকারীর উত্তর কি আইনি পরামর্শ?",
          a: "না। এআই সহকারীর উত্তর প্রাথমিক তথ্য। আইনি, কর বা আর্থিক সিদ্ধান্তের আগে সংশ্লিষ্ট দপ্তর বা বিশেষজ্ঞের পরামর্শ নিন।",
        },
        {
          q: "আমার তথ্য কি নিরাপদ?",
          a: "চুক্তিপত্র স্ক্যান, আবেদন ট্র্যাকার ও ডিজিটাল লকারের তথ্য শুধু আপনার ব্রাউজারে থাকে। বিস্তারিত জানতে আমাদের গোপনীয়তা নীতি পড়ুন।",
        },
      ],
      cta: { label: "স্মার্ট নাগরিক অ্যাপ খুলুন", href: "/?lang=bn" },
    },
    en: {
      title: "Smart Nagorik | AI Citizen Assistant Bangladesh",
      description:
        "Discover Smart Nagorik, Bangladesh's AI-powered citizen and business assistant. Get help with NID, passport, birth registration, land, tax and documents.",
      h1: "Smart Nagorik – Your AI-Powered Citizen and Business Assistant in Bangladesh",
      intro:
        "Smart Nagorik (স্মার্ট নাগরিক) is a free, AI-powered platform that helps people in Bangladesh understand and prepare for government services, land matters, tax, business registration and legal paperwork, in Bangla and English. It is built by Modern Innovix, a Bangladesh-based technology company.",
      sections: [
        {
          h2: "What you can do with Smart Nagorik",
          list: [
            "Ask the AI assistant about government services, laws and paperwork, in Bangla or English.",
            "Follow step-by-step guides for NID correction, passports, birth registration and e-TIN.",
            "Convert land measurements, estimate registration costs and calculate Faraid inheritance shares.",
            "Estimate income tax and VAT.",
            "Draft rental agreements, applications, police GDs and legal notices.",
            "Find hospitals, police, fire service and emergency numbers for all 64 districts.",
            "Track your own government applications and get follow-up reminders.",
          ],
        },
        {
          h2: "How it works",
          steps: [
            "Pick a tool on the home page, or ask the AI assistant directly.",
            "Read the guide, or enter your details to get a calculation or a draft document.",
            "Use the linked official government portal to submit or verify.",
          ],
        },
        {
          h2: "Why people trust Smart Nagorik",
          list: [
            "Most tools are free and work without an account.",
            "Every guide links to the official government portal.",
            "Contract scans, crop checks and the application tracker stay on your own device.",
            "AI answers are clearly marked as first guidance, with a reminder to confirm with the relevant office.",
          ],
          p: [INDEPENDENT_EN],
        },
      ],
      faq: [
        {
          q: "Is Smart Nagorik a government website?",
          a: "No. Smart Nagorik is an independent platform built by Modern Innovix. It explains government services and links to official portals, but it does not accept government applications itself.",
        },
        { q: "Does Smart Nagorik cost anything?", a: "No. All citizen tools are free, and most work without signing in." },
        {
          q: "Is the AI assistant's answer legal advice?",
          a: "No. AI answers are first guidance. Check with the relevant office or a qualified professional before making legal, tax or financial decisions.",
        },
        {
          q: "Is my information safe?",
          a: "Contract scans, the application tracker and the digital locker stay in your browser. See our privacy policy for details.",
        },
      ],
      cta: { label: "Open the Smart Nagorik app", href: "/?lang=en" },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Services hub                                                        */
  /* ------------------------------------------------------------------ */
  {
    slug: "services",
    kind: "hub",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "স্মার্ট নাগরিক সেবাসমূহ | সব নাগরিক ও ব্যবসা টুল",
      description:
        "স্মার্ট নাগরিকের সব সেবা এক জায়গায়: এআই সহকারী, সরকারি সেবা নির্দেশিকা, জমি, ট্যাক্স ও ভ্যাট, ব্যবসা, দলিল খসড়া, জেলা তথ্য ও জরুরি সেবা।",
      h1: "স্মার্ট নাগরিক সেবাসমূহ",
      intro: "স্মার্ট নাগরিকের প্রতিটি টুল বিনামূল্যে ব্যবহার করা যায়। নিচে প্রতিটি সেবার বিস্তারিত নির্দেশিকা পাবেন।",
      sections: [
        {
          h2: "নাগরিক সেবা",
          links: [
            { label: "এআই সহকারী", href: "/bn/ai-assistant/" },
            { label: "সরকারি সেবা নির্দেশিকা", href: "/bn/government-services/" },
            { label: "এনআইডি সংশোধন ও সেবা", href: "/bn/nid/" },
            { label: "পাসপোর্ট আবেদন", href: "/bn/passport/" },
            { label: "জন্ম নিবন্ধন", href: "/bn/birth-registration/" },
            { label: "জমি ও ভূমি সেবা", href: "/bn/land-services/" },
          ],
        },
        {
          h2: "কর, ব্যবসা ও দলিল",
          links: [
            { label: "আয়কর ও ভ্যাট", href: "/bn/tax-services/" },
            { label: "ব্যবসা ও ট্রেড লাইসেন্স", href: "/bn/business-services/" },
            { label: "এআই দলিল ও আবেদন খসড়া", href: "/bn/document-generator/" },
          ],
        },
        {
          h2: "তথ্য ও জরুরি সেবা",
          links: [
            { label: "৬৪ জেলার তথ্য", href: "/bn/districts/" },
            { label: "জরুরি হেল্পলাইন", href: "/bn/emergency/" },
          ],
        },
      ],
      cta: { label: "অ্যাপে সব টুল দেখুন", href: "/?lang=bn" },
    },
    en: {
      title: "Smart Nagorik Services | Citizen & Business Tools",
      description:
        "Every Smart Nagorik service in one place: AI assistant, government service guides, land, tax and VAT, business, document drafting, districts and emergency help.",
      h1: "Smart Nagorik services",
      intro: "Every Smart Nagorik tool is free to use. Each service below has its own detailed guide.",
      sections: [
        {
          h2: "Citizen services",
          links: [
            { label: "AI assistant", href: "/en/ai-assistant/" },
            { label: "Government service guides", href: "/en/government-services/" },
            { label: "NID correction and services", href: "/en/nid/" },
            { label: "Passport application", href: "/en/passport/" },
            { label: "Birth registration", href: "/en/birth-registration/" },
            { label: "Land services", href: "/en/land-services/" },
          ],
        },
        {
          h2: "Tax, business and documents",
          links: [
            { label: "Income tax and VAT", href: "/en/tax-services/" },
            { label: "Business and trade licence", href: "/en/business-services/" },
            { label: "AI document generator", href: "/en/document-generator/" },
          ],
        },
        {
          h2: "Information and emergencies",
          links: [
            { label: "Information for all 64 districts", href: "/en/districts/" },
            { label: "Emergency helplines", href: "/en/emergency/" },
          ],
        },
      ],
      cta: { label: "See all tools in the app", href: "/?lang=en" },
    },
  },

  /* ------------------------------------------------------------------ */
  /* AI assistant                                                        */
  /* ------------------------------------------------------------------ */
  {
    slug: "ai-assistant",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "স্মার্ট নাগরিক এআই সহকারী | বাংলায় প্রশ্ন করুন",
      description:
        "স্মার্ট নাগরিক এআই সহকারীকে বাংলা বা ইংরেজিতে সরকারি সেবা, জমি, কর, ব্যবসা ও আইন নিয়ে প্রশ্ন করুন। লগইন ছাড়াই বিনামূল্যে।",
      h1: "স্মার্ট নাগরিক এআই সহকারী",
      intro:
        "স্মার্ট নাগরিক এআই সহকারী বাংলাদেশের সরকারি সেবা, জমি, আয়কর, ভ্যাট, ব্যবসা ও আইনি বিষয়ে প্রশ্নের উত্তর দেয়, সহজ বাংলা বা ইংরেজিতে। লগইন লাগে না।",
      sections: [
        {
          h2: "যে বিষয়ে প্রশ্ন করতে পারেন",
          list: [
            "এনআইডি, পাসপোর্ট, জন্ম নিবন্ধনের প্রয়োজনীয় কাগজপত্র ও ধাপ",
            "জমির নামজারি, খতিয়ান ও ফরায়েজ",
            "আয়কর রিটার্ন, ই-টিন ও ভ্যাট",
            "ট্রেড লাইসেন্স ও কোম্পানি নিবন্ধন",
            "বাড়ি ভাড়া, ভোক্তা অধিকার ও সাইবার নিরাপত্তা",
          ],
        },
        {
          h2: "এজেন্ট মোড",
          p: [
            "এজেন্ট মোড চালু করলে এআই প্রয়োজনমতো কাজও প্রস্তাব করে: সংশ্লিষ্ট টুল খোলা, জেলার তথ্য দেখানো, নাগরিক অভিযোগ প্রস্তুত করা বা আবেদন ট্র্যাকারে রিমাইন্ডার যোগ করা। আপনি প্রতিটি ধাপ নিশ্চিত না করা পর্যন্ত কিছুই হয় না।",
          ],
        },
        {
          h2: "ভালো উত্তর পাওয়ার পরামর্শ",
          list: [
            "আপনার অবস্থা সংক্ষেপে লিখুন (যেমন: \"এনআইডিতে বাবার নামের বানান ভুল, কী করব?\")।",
            "কোনো পাসওয়ার্ড, ব্যাংক তথ্য বা সম্পূর্ণ এনআইডি নম্বর লিখবেন না।",
            "উত্তরে দেওয়া অফিসিয়াল লিংক থেকে তথ্য যাচাই করুন।",
          ],
          links: [{ label: "এআই ব্যবহার সংক্রান্ত নীতি", href: "/bn/ai-disclosure/" }],
        },
      ],
      cta: { label: "এআই সহকারীকে প্রশ্ন করুন", href: app("ai_chat", "bn") },
    },
    en: {
      title: "Smart Nagorik AI Assistant | Ask in Bangla or English",
      description:
        "Ask the Smart Nagorik AI assistant about government services, land, tax, business and law in Bangladesh, in Bangla or English. Free, no sign-in needed.",
      h1: "Smart Nagorik AI assistant",
      intro:
        "The Smart Nagorik AI assistant answers questions about government services, land, income tax, VAT, business and legal matters in Bangladesh, in plain Bangla or English. No sign-in is needed.",
      sections: [
        {
          h2: "What you can ask about",
          list: [
            "Documents and steps for NID, passport and birth registration",
            "Land mutation (namjari), khatian records and Faraid inheritance",
            "Income tax returns, e-TIN and VAT",
            "Trade licences and company registration",
            "Tenancy, consumer rights and cyber safety",
          ],
        },
        {
          h2: "Agent mode",
          p: [
            "With Agent mode on, the AI can also suggest actions: open the right tool, show district information, prepare a civic grievance or add a reminder to your application tracker. Nothing happens until you confirm each step.",
          ],
        },
        {
          h2: "Tips for better answers",
          list: [
            "Describe your situation briefly (for example: \"My father's name is misspelt on my NID, what should I do?\").",
            "Never type passwords, bank details or your full NID number.",
            "Check the facts using the official links in the answer.",
          ],
          links: [{ label: "AI usage disclosure", href: "/en/ai-disclosure/" }],
        },
      ],
      cta: { label: "Ask the AI assistant", href: app("ai_chat", "en") },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Government services                                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "government-services",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "সরকারি সেবা নির্দেশিকা | স্মার্ট নাগরিক",
      description:
        "বাংলাদেশের গুরুত্বপূর্ণ সরকারি অনলাইন সেবার সহজ নির্দেশিকা: এনআইডি, পাসপোর্ট, জন্ম নিবন্ধন, ই-পর্চা, ই-টিন, অনলাইন জিডি ও ভোক্তা অভিযোগ।",
      h1: "সরকারি সেবা নির্দেশিকা",
      intro:
        "বাংলাদেশের অনেক সরকারি সেবা এখন অনলাইনে পাওয়া যায়। স্মার্ট নাগরিক প্রতিটি সেবার প্রয়োজনীয় কাগজপত্র ও ধাপ সহজ বাংলায় বুঝিয়ে দেয় এবং অফিসিয়াল পোর্টালের লিংক দেয়।",
      sections: [
        {
          h2: "জনপ্রিয় নির্দেশিকা",
          links: [
            { label: "এনআইডি সংশোধন", href: "/bn/nid/" },
            { label: "পাসপোর্ট আবেদন", href: "/bn/passport/" },
            { label: "জন্ম নিবন্ধন", href: "/bn/birth-registration/" },
            { label: "জমির খতিয়ান ও নামজারি", href: "/bn/land-services/" },
            { label: "ই-টিন ও আয়কর রিটার্ন", href: "/bn/tax-services/" },
            { label: "ট্রেড লাইসেন্স ও কোম্পানি নিবন্ধন", href: "/bn/business-services/" },
          ],
        },
        {
          h2: "অনলাইন জিডি (সাধারণ ডায়েরি)",
          p: [
            "মূল্যবান কাগজপত্র, এনআইডি বা মোবাইল ফোন হারালে থানায় না গিয়েই বাংলাদেশ পুলিশের অনলাইন জিডি সেবায় সাধারণ ডায়েরি করা যায়। এর জন্য এনআইডি নম্বর, জন্ম তারিখ ও একটি সচল মোবাইল নম্বর লাগে।",
          ],
        },
        {
          h2: "ভোক্তা অধিকার অভিযোগ",
          p: [
            "মেয়াদোত্তীর্ণ বা নকল পণ্য, বেশি দাম বা প্রতারণার শিকার হলে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে অভিযোগ করা যায়। ক্রয়ের রসিদ ও প্রমাণ সংরক্ষণ করুন।",
          ],
        },
      ],
      cta: { label: "অ্যাপে সব নির্দেশিকা দেখুন", href: app("guides", "bn") },
      sources: [SRC.portal, SRC.egd, SRC.dncrp],
    },
    en: {
      title: "Bangladesh Government Service Guides | Smart Nagorik",
      description:
        "Plain-language guides to key Bangladesh government online services: NID, passport, birth registration, e-Porcha, e-TIN, online GD and consumer complaints.",
      h1: "Government service guides",
      intro:
        "Many Bangladesh government services are now online. Smart Nagorik explains the documents and steps for each one in plain language and links to the official portal.",
      sections: [
        {
          h2: "Popular guides",
          links: [
            { label: "NID correction", href: "/en/nid/" },
            { label: "Passport application", href: "/en/passport/" },
            { label: "Birth registration", href: "/en/birth-registration/" },
            { label: "Land records and mutation", href: "/en/land-services/" },
            { label: "e-TIN and income tax returns", href: "/en/tax-services/" },
            { label: "Trade licence and company registration", href: "/en/business-services/" },
          ],
        },
        {
          h2: "Online GD (General Diary)",
          p: [
            "If you lose documents, your NID or your phone, you can file a General Diary with Bangladesh Police online without visiting a police station. You need your NID number, date of birth and an active mobile number.",
          ],
        },
        {
          h2: "Consumer rights complaints",
          p: [
            "If you were sold expired or fake goods, overcharged or cheated, you can complain to the Directorate of National Consumer Rights Protection. Keep the receipt and any evidence.",
          ],
        },
      ],
      cta: { label: "See all guides in the app", href: app("guides", "en") },
      sources: [SRC.portal, SRC.egd, SRC.dncrp],
    },
  },

  /* ------------------------------------------------------------------ */
  /* NID                                                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "nid",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "এনআইডি সংশোধনের নিয়ম | জাতীয় পরিচয়পত্র সহায়তা",
      description:
        "জাতীয় পরিচয়পত্র (NID) সংশোধনের ধাপ, প্রয়োজনীয় কাগজপত্র ও অফিসিয়াল লিংক। বানান, জন্ম তারিখ বা অন্যান্য তথ্য সংশোধনের সহজ নির্দেশিকা।",
      h1: "জাতীয় পরিচয়পত্র (এনআইডি) সংশোধনের নিয়ম",
      intro:
        "জাতীয় পরিচয়পত্রে নামের বানান, জন্ম তারিখ বা অন্য তথ্য ভুল থাকলে নির্বাচন কমিশনের অনলাইন সেবা থেকে সংশোধনের আবেদন করা যায়।",
      sections: [
        {
          h2: "প্রয়োজনীয় কাগজপত্র",
          list: [
            "এসএসসি/এইচএসসি বা সমমানের সনদ (প্রযোজ্য ক্ষেত্রে)",
            "অনলাইন জন্ম নিবন্ধন সনদ ও পাসপোর্টের কপি (থাকলে)",
            "বিবাহিতদের ক্ষেত্রে নিকাহনামা বা স্বামী/স্ত্রীর এনআইডির কপি",
            "নির্ধারিত সংশোধন ফি পরিশোধের প্রমাণ",
          ],
        },
        {
          h2: "আবেদনের ধাপ",
          steps: [
            "services.nidw.gov.bd ওয়েবসাইটে গিয়ে রেজিস্ট্রেশন করুন।",
            "এনআইডি নম্বর ও জন্ম তারিখ দিন এবং NID Wallet অ্যাপ দিয়ে ফেস ভেরিফিকেশন করুন।",
            "লগইন করে প্রোফাইল থেকে সংশোধনের অপশন বেছে নিন।",
            "যে তথ্য পরিবর্তন করতে চান তা লিখুন এবং নির্ধারিত ফি পরিশোধ করুন।",
            "সংশোধনের পক্ষে প্রামাণ্য কাগজপত্রের স্পষ্ট ছবি বা পিডিএফ আপলোড করে সাবমিট করুন।",
          ],
        },
        {
          h2: "মনে রাখুন",
          list: [
            "ফি ও প্রয়োজনীয় কাগজপত্র সংশোধনের ধরন অনুযায়ী ভিন্ন হয়; আবেদনের আগে অফিসিয়াল সাইটে দেখে নিন।",
            "বড় পরিবর্তনের (যেমন জন্ম তারিখ) ক্ষেত্রে উপজেলা বা জেলা নির্বাচন অফিসে শুনানি হতে পারে।",
            "অন্য কাউকে আপনার এনআইডি নম্বর, পাসওয়ার্ড বা ওটিপি দেবেন না।",
          ],
        },
      ],
      faq: [
        {
          q: "এনআইডি সংশোধনের আবেদন কোথায় করব?",
          a: "নির্বাচন কমিশনের অফিসিয়াল সাইট services.nidw.gov.bd থেকে অনলাইনে আবেদন করতে হয়।",
        },
        {
          q: "স্মার্ট নাগরিক কি আমার এনআইডি সংশোধন করে দেবে?",
          a: "না। স্মার্ট নাগরিক প্রক্রিয়াটি বুঝিয়ে দেয় ও কাগজপত্র গুছাতে সাহায্য করে; আবেদন আপনাকে অফিসিয়াল সাইটে করতে হবে।",
        },
      ],
      cta: { label: "সরকারি সেবা নির্দেশিকা খুলুন", href: app("guides", "bn") },
      sources: [SRC.nid],
    },
    en: {
      title: "NID Card Correction in Bangladesh | Step-by-Step Guide",
      description:
        "How to correct your Bangladesh National ID (NID): documents needed, online steps on the Election Commission portal and what to watch out for.",
      h1: "How to correct your National ID (NID) in Bangladesh",
      intro:
        "If your National ID card has a misspelt name, a wrong date of birth or other incorrect details, you can apply for a correction online through the Election Commission's NID service.",
      sections: [
        {
          h2: "Documents you will need",
          list: [
            "SSC/HSC or equivalent certificate (where relevant)",
            "Online birth registration certificate and passport copy (if you have one)",
            "For married applicants, the nikahnama or the spouse's NID copy",
            "Proof of paying the correction fee",
          ],
        },
        {
          h2: "How to apply",
          steps: [
            "Register on services.nidw.gov.bd.",
            "Enter your NID number and date of birth and complete face verification with the NID Wallet app.",
            "Sign in and choose the correction option from your profile.",
            "Enter the corrected details and pay the fee.",
            "Upload clear photos or PDFs of your supporting documents and submit.",
          ],
        },
        {
          h2: "Good to know",
          list: [
            "Fees and required documents depend on the type of correction; check the official site before applying.",
            "Major changes, such as a date of birth, may need a hearing at the upazila or district election office.",
            "Never share your NID number, password or OTP with anyone.",
          ],
        },
      ],
      faq: [
        { q: "Where do I apply for an NID correction?", a: "Online, on the Election Commission's official site services.nidw.gov.bd." },
        {
          q: "Will Smart Nagorik correct my NID for me?",
          a: "No. Smart Nagorik explains the process and helps you prepare; you submit the application yourself on the official site.",
        },
      ],
      cta: { label: "Open the government service guides", href: app("guides", "en") },
      sources: [SRC.nid],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Passport                                                            */
  /* ------------------------------------------------------------------ */
  {
    slug: "passport",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "ই-পাসপোর্ট আবেদনের নিয়ম | স্মার্ট নাগরিক",
      description:
        "বাংলাদেশে ই-পাসপোর্টের অনলাইন আবেদনের ধাপ, প্রয়োজনীয় কাগজপত্র, ফি পরিশোধ ও বায়োমেট্রিক তথ্য প্রদানের সহজ নির্দেশিকা।",
      h1: "বাংলাদেশে ই-পাসপোর্ট আবেদন করার নিয়ম",
      intro:
        "বাংলাদেশে নতুন পাসপোর্ট বা নবায়নের আবেদন ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তরের ই-পাসপোর্ট পোর্টালে অনলাইনে শুরু করতে হয়, তারপর পাসপোর্ট অফিসে বায়োমেট্রিক তথ্য দিতে হয়।",
      sections: [
        {
          h2: "সাধারণত যা লাগে",
          list: [
            "জাতীয় পরিচয়পত্র (প্রাপ্তবয়স্কদের জন্য) অথবা অনলাইন জন্ম নিবন্ধন সনদ (প্রযোজ্য ক্ষেত্রে)",
            "পুরনো পাসপোর্ট (নবায়নের ক্ষেত্রে)",
            "পেশা বা অন্যান্য প্রমাণপত্র, আবেদনের ধরন অনুযায়ী",
            "অনলাইনে বা ব্যাংকে ফি পরিশোধের প্রমাণ",
          ],
        },
        {
          h2: "আবেদনের ধাপ",
          steps: [
            "epassport.gov.bd-তে আপনার পাসপোর্ট অফিস বেছে নিয়ে অ্যাকাউন্ট খুলুন।",
            "অনলাইন আবেদন ফরম পূরণ করুন এবং পাসপোর্টের মেয়াদ ও পৃষ্ঠাসংখ্যা বেছে নিন।",
            "নির্ধারিত ফি অনলাইনে বা অনুমোদিত ব্যাংকে পরিশোধ করুন।",
            "অ্যাপয়েন্টমেন্ট অনুযায়ী পাসপোর্ট অফিসে গিয়ে ছবি, আঙুলের ছাপ ও চোখের আইরিস দিন।",
            "অফিসিয়াল পোর্টালে আবেদনের অবস্থা দেখুন এবং প্রস্তুত হলে পাসপোর্ট সংগ্রহ করুন।",
          ],
        },
        {
          h2: "মনে রাখুন",
          list: [
            "ফি, মেয়াদ ও ডেলিভারির ধরন (সাধারণ/জরুরি) বদলাতে পারে; আবেদনের আগে অফিসিয়াল সাইটে দেখে নিন।",
            "দালাল বা অননুমোদিত মাধ্যমে টাকা দেবেন না।",
            "আবেদনের পর স্মার্ট নাগরিকের আবেদন ট্র্যাকারে রেফারেন্স নম্বর ও ফলো-আপের তারিখ রাখতে পারেন।",
          ],
        },
      ],
      cta: { label: "আবেদন ট্র্যাকার খুলুন", href: app("tracker", "bn") },
      sources: [SRC.passport, SRC.dip],
    },
    en: {
      title: "How to Apply for an e-Passport in Bangladesh",
      description:
        "Step-by-step guide to applying for a Bangladesh e-Passport online: documents, fee payment, biometric enrolment and tracking your application.",
      h1: "How to apply for an e-Passport in Bangladesh",
      intro:
        "In Bangladesh, new passport and renewal applications start online on the Department of Immigration & Passports e-Passport portal, followed by biometric enrolment at a passport office.",
      sections: [
        {
          h2: "What you usually need",
          list: [
            "National ID card (adults) or online birth registration certificate (where applicable)",
            "Your old passport, for renewals",
            "Proof of profession or other documents, depending on the application",
            "Proof of paying the fee online or at a bank",
          ],
        },
        {
          h2: "How to apply",
          steps: [
            "Create an account on epassport.gov.bd and choose your passport office.",
            "Fill in the online application and choose the validity and number of pages.",
            "Pay the fee online or at an approved bank.",
            "Visit the passport office at your appointment to give your photo, fingerprints and iris scan.",
            "Check your application status on the official portal and collect the passport when it is ready.",
          ],
        },
        {
          h2: "Good to know",
          list: [
            "Fees, validity options and delivery types (regular or express) can change; check the official site before applying.",
            "Do not pay brokers or unofficial agents.",
            "After applying, you can keep the reference number and follow-up date in the Smart Nagorik application tracker.",
          ],
        },
      ],
      cta: { label: "Open the application tracker", href: app("tracker", "en") },
      sources: [SRC.passport, SRC.dip],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Birth registration                                                  */
  /* ------------------------------------------------------------------ */
  {
    slug: "birth-registration",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "জন্ম নিবন্ধন আবেদন ও সংশোধনের নিয়ম | স্মার্ট নাগরিক",
      description:
        "অনলাইনে জন্ম নিবন্ধন আবেদন ও সংশোধনের ধাপ, প্রয়োজনীয় কাগজপত্র এবং অফিসিয়াল বিডিআরআইএস (BDRIS) পোর্টালের লিংক।",
      h1: "জন্ম নিবন্ধন আবেদন ও সংশোধনের নিয়ম",
      intro:
        "জন্ম নিবন্ধনের নতুন আবেদন, সংশোধন ও সনদ যাচাই জন্ম ও মৃত্যু নিবন্ধন তথ্য ব্যবস্থার (BDRIS) মাধ্যমে অনলাইনে করা যায়। আবেদন জমার পর সংশ্লিষ্ট ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন কার্যালয় তা যাচাই করে।",
      sections: [
        {
          h2: "নতুন আবেদনে যা লাগে",
          list: [
            "পিতা-মাতার অনলাইন জন্ম নিবন্ধন নম্বর ও এনআইডির কপি",
            "হাসপাতালের ছাড়পত্র বা অনুমোদিত চিকিৎসকের প্রত্যয়নপত্র",
            "ঠিকানার প্রমাণ (যেমন বিদ্যুৎ বিল বা হোল্ডিং ট্যাক্সের রসিদ)",
          ],
        },
        {
          h2: "আবেদনের ধাপ",
          steps: [
            "bdris.gov.bd-তে গিয়ে জন্ম নিবন্ধন আবেদন বেছে নিন।",
            "আবেদনকারীর নাম, জন্ম তারিখ এবং পিতা-মাতার এনআইডি ও জন্ম নিবন্ধন নম্বর দিন।",
            "বর্তমান ও স্থায়ী ঠিকানা সঠিক ইউনিয়ন পরিষদ বা সিটি কর্পোরেশন অনুযায়ী বেছে নিন।",
            "প্রয়োজনীয় কাগজপত্র স্ক্যান করে আপলোড করুন।",
            "আবেদন সাবমিট করে অ্যাপ্লিকেশন আইডিসহ প্রিন্ট কপি সংশ্লিষ্ট কার্যালয়ে জমা দিন।",
          ],
        },
        {
          h2: "সংশোধনের ক্ষেত্রে",
          p: [
            "জন্ম নিবন্ধনের তথ্য সংশোধনের আবেদনও একই পোর্টাল থেকে করা যায়। সংশোধনের পক্ষে প্রামাণ্য কাগজ (যেমন শিক্ষাগত সনদ বা পাসপোর্ট) লাগে এবং যাচাইয়ের পর নিবন্ধক অনুমোদন দেন।",
          ],
        },
      ],
      cta: { label: "সরকারি সেবা নির্দেশিকা খুলুন", href: app("guides", "bn") },
      sources: [SRC.bdris],
    },
    en: {
      title: "Birth Registration in Bangladesh | Apply & Correct Online",
      description:
        "How to apply for or correct a birth registration in Bangladesh online: documents needed, steps on the official BDRIS portal and what happens next.",
      h1: "Birth registration in Bangladesh: applying and correcting",
      intro:
        "New birth registrations, corrections and certificate checks are done online through the Birth and Death Registration Information System (BDRIS). The relevant union parishad, municipality or city corporation office then verifies the application.",
      sections: [
        {
          h2: "What a new application needs",
          list: [
            "Parents' online birth registration numbers and NID copies",
            "Hospital discharge certificate or a certificate from a registered doctor",
            "Proof of address (for example an electricity bill or holding tax receipt)",
          ],
        },
        {
          h2: "How to apply",
          steps: [
            "Go to bdris.gov.bd and choose a birth registration application.",
            "Enter the applicant's name and date of birth and the parents' NID and birth registration numbers.",
            "Select the present and permanent address by the correct union parishad or city corporation.",
            "Scan and upload the required documents.",
            "Submit, then take the printed copy with the application ID to the relevant office.",
          ],
        },
        {
          h2: "Corrections",
          p: [
            "Corrections are requested on the same portal. You need supporting documents (such as an education certificate or passport), and the registrar approves the change after verification.",
          ],
        },
      ],
      cta: { label: "Open the government service guides", href: app("guides", "en") },
      sources: [SRC.bdris],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Land                                                                */
  /* ------------------------------------------------------------------ */
  {
    slug: "land-services",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "জমির নামজারি, খতিয়ান ও ভূমি সেবা | স্মার্ট নাগরিক",
      description:
        "অনলাইনে খতিয়ান (ই-পর্চা), জমির নামজারি ও ভূমি উন্নয়ন কর পরিশোধের নিয়ম। জমির পরিমাপ রূপান্তর, রেজিস্ট্রি খরচ ও ফরায়েজ হিসাবের টুল।",
      h1: "জমি ও ভূমি সেবা: খতিয়ান, নামজারি ও ভূমি কর",
      intro:
        "ভূমি মন্ত্রণালয়ের অনলাইন সেবার মাধ্যমে খতিয়ানের কপি, নামজারি (মিউটেশন) আবেদন ও ভূমি উন্নয়ন কর পরিশোধ করা যায়। স্মার্ট নাগরিকের জমি হাবে পরিমাপ রূপান্তর, রেজিস্ট্রি খরচের আনুমানিক হিসাব ও ফরায়েজ বণ্টনের টুল আছে।",
      sections: [
        {
          h2: "অনলাইনে খতিয়ান (ই-পর্চা) সংগ্রহ",
          steps: [
            "eporcha.gov.bd-তে খতিয়ান অনুসন্ধান বেছে নিন।",
            "বিভাগ, জেলা, উপজেলা ও মৌজা নির্বাচন করুন।",
            "খতিয়ান নম্বর, দাগ নম্বর বা মালিকের নাম দিয়ে খুঁজুন।",
            "সার্টিফাইড কপির জন্য আবেদন করে নির্ধারিত ফি পরিশোধ করুন।",
          ],
        },
        {
          h2: "জমির নামজারি (মিউটেশন)",
          p: [
            "জমি কেনা বা উত্তরাধিকারসূত্রে পাওয়ার পর নিজের নামে রেকর্ড হালনাগাদ করতে ই-নামজারি পোর্টালে আবেদন করতে হয়। সাধারণত দলিল বা ওয়ারিশ সনদ, খতিয়ানের কপি, এনআইডি ও হালনাগাদ ভূমি করের রসিদ লাগে। সহকারী কমিশনার (ভূমি) অফিস শুনানির পর আবেদন নিষ্পত্তি করে।",
          ],
        },
        {
          h2: "ভূমি উন্নয়ন কর",
          p: ["ভূমি উন্নয়ন কর (খাজনা) অনলাইনে ldtax.gov.bd থেকে হিসাব ও পরিশোধ করা যায়।"],
        },
        {
          h2: "নিরাপদে জমি কেনার পরামর্শ",
          list: [
            "কেনার আগে খতিয়ান, নামজারি ও খাজনার রসিদ মিলিয়ে দেখুন।",
            "সাব-রেজিস্ট্রি অফিসে দলিলের তল্লাশি করুন।",
            "প্রয়োজনে অভিজ্ঞ আইনজীবীর পরামর্শ নিন।",
          ],
        },
      ],
      faq: [
        { q: "ভূমি সেবার হটলাইন নম্বর কত?", a: "ভূমি সেবা সংক্রান্ত তথ্যের জন্য ১৬১২২ নম্বরে কল করা যায়।" },
      ],
      cta: { label: "জমি ও ফরায়েজ হাব খুলুন", href: app("land", "bn") },
      sources: [SRC.land, SRC.eporcha, SRC.mutation, SRC.ldtax],
    },
    en: {
      title: "Land Records, Mutation & Land Tax in Bangladesh",
      description:
        "How to get khatian records (e-Porcha), apply for land mutation (namjari) and pay land development tax online in Bangladesh, plus free land calculators.",
      h1: "Land services in Bangladesh: records, mutation and land tax",
      intro:
        "The Ministry of Land's online services let you get khatian copies, apply for mutation (namjari) and pay land development tax. Smart Nagorik's land hub adds tools for converting land units, estimating registration costs and calculating Faraid inheritance shares.",
      sections: [
        {
          h2: "Getting a khatian record online (e-Porcha)",
          steps: [
            "Choose khatian search on eporcha.gov.bd.",
            "Select the division, district, upazila and mouza.",
            "Search by khatian number, plot (dag) number or owner's name.",
            "Apply for a certified copy and pay the fee.",
          ],
        },
        {
          h2: "Land mutation (namjari)",
          p: [
            "After buying or inheriting land, you update the record in your name through the e-Mutation portal. You usually need the deed or inheritance certificate, the khatian copy, your NID and an up-to-date land tax receipt. The Assistant Commissioner (Land) office decides the application after a hearing.",
          ],
        },
        { h2: "Land development tax", p: ["Land development tax can be calculated and paid online at ldtax.gov.bd."] },
        {
          h2: "Buying land safely",
          list: [
            "Check the khatian, mutation record and tax receipts match before buying.",
            "Search the deed records at the sub-registry office.",
            "Get advice from an experienced lawyer when in doubt.",
          ],
        },
      ],
      faq: [{ q: "What is the land services hotline?", a: "You can call 16122 for information about land services." }],
      cta: { label: "Open the land and Faraid hub", href: app("land", "en") },
      sources: [SRC.land, SRC.eporcha, SRC.mutation, SRC.ldtax],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Tax                                                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "tax-services",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "ই-টিন, আয়কর রিটার্ন ও ভ্যাট ক্যালকুলেটর | স্মার্ট নাগরিক",
      description:
        "অনলাইনে ই-টিন নেওয়ার নিয়ম, ই-রিটার্ন দাখিল ও ভ্যাট নিবন্ধনের অফিসিয়াল লিংক এবং স্মার্ট নাগরিকের বিনামূল্যের আয়কর ও ভ্যাট ক্যালকুলেটর।",
      h1: "আয়কর, ই-টিন ও ভ্যাট সহায়তা",
      intro:
        "জাতীয় রাজস্ব বোর্ডের (এনবিআর) অনলাইন সেবায় ই-টিন নেওয়া, আয়কর রিটার্ন দাখিল ও ভ্যাট নিবন্ধন করা যায়। স্মার্ট নাগরিকের ক্যালকুলেটরে আপনার আনুমানিক আয়কর ও ব্যবসার ভ্যাট হিসাব করতে পারবেন।",
      sections: [
        {
          h2: "অনলাইনে ই-টিন নেওয়ার ধাপ",
          steps: [
            "secure.incometax.gov.bd-তে ইউজার আইডি ও পাসওয়ার্ড দিয়ে রেজিস্ট্রেশন করুন।",
            "লগইন করে TIN Application বেছে নিন।",
            "করদাতার ধরন ও কর অঞ্চলের তথ্য দিন।",
            "এনআইডি নম্বর ও জন্ম তারিখ দিয়ে যাচাই করুন।",
            "তথ্য মিললে ১২ ডিজিটের টিন নম্বরসহ সার্টিফিকেট ডাউনলোড করুন।",
          ],
        },
        {
          h2: "আয়কর রিটার্ন (ই-রিটার্ন)",
          p: [
            "ব্যক্তি করদাতারা এনবিআরের ই-রিটার্ন সিস্টেমে (etaxnbr.gov.bd) অনলাইনে রিটার্ন দাখিল করতে পারেন। করের হার, রেয়াত ও শেষ তারিখ প্রতি অর্থবছরে বদলাতে পারে, তাই দাখিলের আগে এনবিআরের সর্বশেষ নির্দেশনা দেখুন।",
          ],
        },
        {
          h2: "ভ্যাট",
          p: ["ব্যবসার ভ্যাট নিবন্ধন (BIN) ও অনলাইন রিটার্ন vat.gov.bd থেকে করা যায়।"],
        },
        {
          h2: "স্মার্ট নাগরিক ক্যালকুলেটর",
          p: [
            "আয়কর ও ভ্যাট ক্যালকুলেটর আনুমানিক হিসাব দেয়। এটি পরিকল্পনার জন্য সহায়ক; চূড়ান্ত কর নির্ধারণের জন্য এনবিআর বা কর আইনজীবীর পরামর্শ নিন।",
          ],
        },
      ],
      cta: { label: "আয়কর ও ভ্যাট ক্যালকুলেটর খুলুন", href: app("tax", "bn") },
      sources: [SRC.nbr, SRC.etin, SRC.ereturn, SRC.vat],
    },
    en: {
      title: "e-TIN, Income Tax Return & VAT Calculator Bangladesh",
      description:
        "How to get an e-TIN online, file your income tax return and register for VAT in Bangladesh, with official NBR links and a free tax and VAT calculator.",
      h1: "Income tax, e-TIN and VAT help for Bangladesh",
      intro:
        "The National Board of Revenue (NBR) runs online services for getting an e-TIN, filing income tax returns and registering for VAT. Smart Nagorik's calculators give you an estimate of your income tax and your business VAT.",
      sections: [
        {
          h2: "Getting an e-TIN online",
          steps: [
            "Register with a user ID and password on secure.incometax.gov.bd.",
            "Sign in and choose TIN Application.",
            "Enter your taxpayer type and tax zone details.",
            "Verify with your NID number and date of birth.",
            "Once verified, download the certificate with your 12-digit TIN.",
          ],
        },
        {
          h2: "Income tax returns (e-Return)",
          p: [
            "Individual taxpayers can file returns online through the NBR e-Return system (etaxnbr.gov.bd). Tax rates, rebates and deadlines can change each fiscal year, so check NBR's latest guidance before filing.",
          ],
        },
        { h2: "VAT", p: ["Business VAT registration (BIN) and online VAT returns are done at vat.gov.bd."] },
        {
          h2: "Smart Nagorik calculators",
          p: [
            "The income tax and VAT calculators give estimates to help you plan. For your final tax liability, follow NBR guidance or consult a tax professional.",
          ],
        },
      ],
      cta: { label: "Open the tax and VAT calculator", href: app("tax", "en") },
      sources: [SRC.nbr, SRC.etin, SRC.ereturn, SRC.vat],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Business                                                            */
  /* ------------------------------------------------------------------ */
  {
    slug: "business-services",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "ট্রেড লাইসেন্স ও কোম্পানি নিবন্ধনের নিয়ম | স্মার্ট নাগরিক",
      description:
        "বাংলাদেশে ট্রেড লাইসেন্স, আরজেএসসি কোম্পানি নিবন্ধন, ই-টিন ও ভ্যাট নিবন্ধনের ধাপ। ক্ষুদ্র উদ্যোক্তা ও ফ্রিল্যান্সারদের জন্য সহজ নির্দেশিকা।",
      h1: "ব্যবসা শুরু: ট্রেড লাইসেন্স ও কোম্পানি নিবন্ধন",
      intro:
        "বাংলাদেশে আইনগতভাবে ব্যবসা পরিচালনার জন্য সাধারণত ট্রেড লাইসেন্স লাগে, আর লিমিটেড কোম্পানি হলে আরজেএসসি-তে নিবন্ধন করতে হয়। এরপর ই-টিন ও প্রযোজ্য ক্ষেত্রে ভ্যাট নিবন্ধন নিতে হয়।",
      sections: [
        {
          h2: "ধাপে ধাপে",
          steps: [
            "একক মালিকানার ব্যবসার জন্য সংশ্লিষ্ট সিটি কর্পোরেশন, পৌরসভা বা ইউনিয়ন পরিষদ থেকে ট্রেড লাইসেন্সের আবেদন করুন।",
            "লিমিটেড কোম্পানির জন্য প্রথমে আরজেএসসি (roc.gov.bd) থেকে নামের ছাড়পত্র নিন।",
            "আরজেএসসি-তে নিবন্ধনের ফি ও স্ট্যাম্প ডিউটি অনলাইনে পরিশোধ করে নিবন্ধন সম্পন্ন করুন।",
            "ট্রেড লাইসেন্স বা নিবন্ধনের পর ই-টিন এবং প্রযোজ্য হলে ভ্যাট নিবন্ধন (BIN) নিন।",
          ],
        },
        {
          h2: "সাধারণত যা লাগে",
          list: [
            "মালিক বা অংশীদারদের এনআইডি ও ছবি",
            "ব্যবসার স্থানের ভাড়ার চুক্তি বা হোল্ডিং ট্যাক্সের রসিদ",
            "লিমিটেড কোম্পানির ক্ষেত্রে মেমোরেন্ডাম ও আর্টিকেলস অব অ্যাসোসিয়েশন",
          ],
        },
        {
          h2: "স্মার্ট নাগরিকে ব্যবসার টুল",
          list: [
            "দোকান বা অফিস ভাড়ার চুক্তির খসড়া",
            "ভ্যাট ক্যালকুলেটর",
            "চুক্তিপত্রের ঝুঁকি স্ক্যানার",
            "কৃষি ও ক্ষুদ্র উদ্যোক্তা হাব",
          ],
        },
      ],
      cta: { label: "ব্যবসার নির্দেশিকা খুলুন", href: app("guides", "bn") },
      sources: [SRC.rjsc, SRC.etin, SRC.vat],
    },
    en: {
      title: "Trade Licence & Company Registration in Bangladesh",
      description:
        "Steps to get a trade licence, register a company with RJSC and get an e-TIN and VAT registration in Bangladesh. A plain guide for small businesses.",
      h1: "Starting a business: trade licence and company registration",
      intro:
        "To run a business legally in Bangladesh you usually need a trade licence, and a limited company must also register with the RJSC. After that you get an e-TIN and, where it applies, VAT registration.",
      sections: [
        {
          h2: "Step by step",
          steps: [
            "For a sole proprietorship, apply for a trade licence at your city corporation, municipality or union parishad.",
            "For a limited company, first get name clearance from the RJSC (roc.gov.bd).",
            "Pay the RJSC registration fee and stamp duty online and complete the registration.",
            "After the licence or registration, get an e-TIN and, where it applies, VAT registration (BIN).",
          ],
        },
        {
          h2: "What you usually need",
          list: [
            "NID and photos of the owner or partners",
            "Rental agreement or holding tax receipt for the business premises",
            "Memorandum and Articles of Association, for a limited company",
          ],
        },
        {
          h2: "Business tools in Smart Nagorik",
          list: ["Shop or office rental agreement drafts", "VAT calculator", "Contract risk scanner", "Agriculture and SME hub"],
        },
      ],
      cta: { label: "Open the business guides", href: app("guides", "en") },
      sources: [SRC.rjsc, SRC.etin, SRC.vat],
    },
  },

  /* ------------------------------------------------------------------ */
  /* Document generator                                                  */
  /* ------------------------------------------------------------------ */
  {
    slug: "document-generator",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "এআই দিয়ে বাংলা আবেদনপত্র ও দলিলের খসড়া | স্মার্ট নাগরিক",
      description:
        "স্মার্ট নাগরিকের এআই দিয়ে বাসা ভাড়ার চুক্তি, জমির বায়না, ওয়ারিশ সনদের আবেদন, জিডি ও আইনি নোটিশের বাংলা খসড়া তৈরি করুন, বিনামূল্যে।",
      h1: "এআই দলিল ও আবেদনপত্র খসড়া",
      intro:
        "কয়েকটি তথ্য দিলেই স্মার্ট নাগরিক সম্পাদনযোগ্য বাংলা খসড়া তৈরি করে দেয়, যা আপনি দেখে, সংশোধন করে প্রিন্ট করতে পারেন।",
      sections: [
        {
          h2: "যে খসড়া তৈরি করা যায়",
          list: [
            "বাসা বা দোকান ভাড়ার চুক্তিপত্র",
            "জমির বায়নাপত্র",
            "ওয়ারিশ সনদের আবেদন",
            "থানায় সাধারণ ডায়েরির (জিডি) আবেদন",
            "ভোক্তা অভিযোগ ও আইনি নোটিশ",
            "এলাকার নাগরিক সমস্যার জন্য কর্তৃপক্ষ বরাবর আবেদন",
          ],
        },
        {
          h2: "কীভাবে ব্যবহার করবেন",
          steps: [
            "দলিলের ধরন বেছে নিন।",
            "পক্ষগুলোর নাম, ঠিকানা, তারিখ ও শর্তগুলো লিখুন।",
            "তৈরি হওয়া খসড়াটি মনোযোগ দিয়ে পড়ে প্রয়োজনমতো সংশোধন করুন।",
            "প্রিন্ট বা কপি করে ব্যবহার করুন।",
          ],
        },
        {
          h2: "গুরুত্বপূর্ণ",
          p: [
            "এআই তৈরি খসড়া একটি শুরুর কাঠামো, চূড়ান্ত আইনি দলিল নয়। জমি বা বড় অঙ্কের লেনদেনের দলিল স্বাক্ষরের আগে আইনজীবীকে দেখিয়ে নিন এবং প্রয়োজনীয় স্ট্যাম্প ও নিবন্ধনের নিয়ম মানুন।",
          ],
        },
      ],
      cta: { label: "দলিল খসড়া টুল খুলুন", href: app("draft", "bn") },
    },
    en: {
      title: "AI Document Generator for Bangla Applications & Deeds",
      description:
        "Draft Bangla rental agreements, land baina deeds, inheritance applications, police GDs and legal notices with Smart Nagorik's free AI document generator.",
      h1: "AI document and application generator",
      intro:
        "Enter a few details and Smart Nagorik writes an editable Bangla draft that you can review, correct and print.",
      sections: [
        {
          h2: "What you can draft",
          list: [
            "House or shop rental agreements",
            "Land baina (sale agreement) deeds",
            "Applications for an inheritance (warish) certificate",
            "General Diary (GD) applications to the police",
            "Consumer complaints and legal notices",
            "Applications to local authorities about civic problems",
          ],
        },
        {
          h2: "How to use it",
          steps: [
            "Choose the document type.",
            "Enter the names, addresses, dates and terms.",
            "Read the draft carefully and edit it where needed.",
            "Print or copy it.",
          ],
        },
        {
          h2: "Important",
          p: [
            "An AI draft is a starting point, not a final legal document. Have land or high-value agreements checked by a lawyer before signing, and follow the stamp duty and registration rules.",
          ],
        },
      ],
      cta: { label: "Open the document generator", href: app("draft", "en") },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Districts (list is generated by the renderer)                      */
  /* ------------------------------------------------------------------ */
  {
    slug: "districts",
    kind: "districts",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "বাংলাদেশের ৬৪ জেলার তথ্য | স্মার্ট নাগরিক",
      description:
        "বাংলাদেশের ৮ বিভাগ ও ৬৪ জেলার সরকারি হাসপাতাল, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগের তথ্য এক জায়গায়।",
      h1: "বাংলাদেশের ৬৪ জেলার তথ্য",
      intro:
        "প্রতিটি জেলার পাতায় সরকারি হাসপাতাল, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগের তথ্য পাবেন। নিচ থেকে আপনার জেলা বেছে নিন।",
      sections: [],
      cta: { label: "ইন্টারঅ্যাক্টিভ মানচিত্র খুলুন", href: "/desh" },
    },
    en: {
      title: "Information for All 64 Districts of Bangladesh",
      description:
        "Government hospitals, district administration, police, fire service and emergency contacts for all 8 divisions and 64 districts of Bangladesh.",
      h1: "Information for all 64 districts of Bangladesh",
      intro:
        "Each district page lists government hospitals, the district administration, police, fire service and emergency contacts. Choose your district below.",
      sections: [],
      cta: { label: "Open the interactive map", href: "/desh" },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Emergency                                                           */
  /* ------------------------------------------------------------------ */
  {
    slug: "emergency",
    kind: "service",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "জরুরি হেল্পলাইন নম্বর বাংলাদেশ | ৯৯৯ ও অন্যান্য",
      description:
        "বাংলাদেশের জরুরি ও সরকারি হেল্পলাইন: ৯৯৯ (পুলিশ, ফায়ার, অ্যাম্বুলেন্স), ৩৩৩, ১০৯, ১০৯৮, ১৬২৬৩, ১৬১২২, ১০৬ ও ১৬৪৩০।",
      h1: "বাংলাদেশের জরুরি হেল্পলাইন নম্বর",
      intro: "জীবন বা সম্পদের ঝুঁকি থাকলে দেরি না করে ৯৯৯ নম্বরে কল করুন। কল বিনামূল্যে এবং ২৪ ঘণ্টা চালু।",
      sections: [
        {
          h2: "গুরুত্বপূর্ণ নম্বর",
          list: [
            "৯৯৯: জাতীয় জরুরি সেবা (পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স)",
            "৩৩৩: জাতীয় তথ্য বাতায়ন ও সরকারি সেবার তথ্য",
            "১০৯: নারী ও শিশু নির্যাতন প্রতিরোধ",
            "১০৯৮: শিশু সহায়তা",
            "১৬২৬৩: স্বাস্থ্য বাতায়ন (চিকিৎসা পরামর্শ)",
            "১৬১২২: ভূমি সেবা",
            "১০৬: দুর্নীতি দমন কমিশন",
            "১৬৪৩০: সরকারি আইনি সহায়তা",
          ],
        },
        {
          h2: "স্মার্ট নাগরিকে জরুরি সহায়তা",
          p: [
            "স্মার্ট নাগরিকের এসওএস বাটন এক চাপে ৯৯৯ কল করার ব্যবস্থা দেয় এবং আপনি চাইলে আপনার অবস্থান শেয়ার করতে সাহায্য করে। জেলা পাতায় স্থানীয় হাসপাতাল ও ফায়ার স্টেশনের নম্বর পাবেন।",
          ],
          links: [{ label: "৬৪ জেলার তথ্য", href: "/bn/districts/" }],
        },
      ],
      cta: { label: "জরুরি এসওএস খুলুন", href: app("sos", "bn") },
    },
    en: {
      title: "Bangladesh Emergency Helpline Numbers | 999 and More",
      description:
        "Bangladesh emergency and government helplines: 999 (police, fire, ambulance), 333, 109, 1098, 16263, 16122, 106 and 16430.",
      h1: "Emergency helpline numbers in Bangladesh",
      intro: "If a life or property is at risk, call 999 without delay. It is free and works 24 hours a day.",
      sections: [
        {
          h2: "Key numbers",
          list: [
            "999: national emergency service (police, fire service, ambulance)",
            "333: national information service and government service information",
            "109: preventing violence against women and children",
            "1098: child helpline",
            "16263: Shastho Batayon health helpline (medical advice)",
            "16122: land services",
            "106: Anti-Corruption Commission",
            "16430: government legal aid",
          ],
        },
        {
          h2: "Emergency help in Smart Nagorik",
          p: [
            "The Smart Nagorik SOS button calls 999 in one tap and can help you share your location if you choose to. District pages list local hospital and fire station numbers.",
          ],
          links: [{ label: "Information for all 64 districts", href: "/en/districts/" }],
        },
      ],
      cta: { label: "Open emergency SOS", href: app("sos", "en") },
    },
  },

  /* ------------------------------------------------------------------ */
  /* About                                                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "about",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "স্মার্ট নাগরিক সম্পর্কে | মডার্ন ইনোভিক্স",
      description:
        "স্মার্ট নাগরিক কী, কারা তৈরি করেছে এবং কীভাবে তথ্য যাচাই করা হয়। মডার্ন ইনোভিক্সের তৈরি স্বাধীন এআই নাগরিক সহায়তা প্ল্যাটফর্ম।",
      h1: "স্মার্ট নাগরিক সম্পর্কে",
      intro:
        "স্মার্ট নাগরিক বাংলাদেশের মানুষের জন্য একটি বিনামূল্যের, এআই চালিত নাগরিক ও ব্যবসা সহায়তা প্ল্যাটফর্ম। লক্ষ্য একটাই: সরকারি সেবা, জমি, কর ও আইনি কাগজপত্র যেন সবাই সহজ ভাষায় বুঝতে পারেন।",
      sections: [
        {
          h2: "মডার্ন ইনোভিক্স সম্পর্কে",
          p: [
            "স্মার্ট নাগরিক তৈরি করেছে মডার্ন ইনোভিক্স (Modern Innovix), একটি বাংলাদেশভিত্তিক প্রযুক্তি ও সফটওয়্যার প্রতিষ্ঠান। প্রতিষ্ঠাতা জয় দত্ত প্রায় ১৮–২৪ মাস ধরে বাংলাদেশের প্রচলিত আইন, ভূমি ব্যবস্থাপনা, এনবিআর কর কাঠামো ও সরকারি ডিজিটাল সেবা নিয়ে গবেষণা করে প্ল্যাটফর্মটি তৈরি করেছেন।",
          ],
          links: [{ label: "moderninnovix.com", href: "https://moderninnovix.com" }],
        },
        {
          h2: "আমরা কী নই",
          p: [INDEPENDENT_BN],
        },
        {
          h2: "তথ্য কীভাবে যাচাই ও হালনাগাদ করা হয়",
          p: [
            "নির্দেশিকাগুলো অফিসিয়াল সরকারি পোর্টাল ও প্রকাশিত নিয়মের ভিত্তিতে লেখা হয় এবং প্রতিটি পাতায় উৎস ও সর্বশেষ পর্যালোচনার তারিখ দেওয়া থাকে। বিস্তারিত জানতে সম্পাদকীয় নীতি দেখুন।",
          ],
          links: [
            { label: "সম্পাদকীয় নীতি", href: "/bn/editorial-policy/" },
            { label: "এআই ব্যবহার সংক্রান্ত নীতি", href: "/bn/ai-disclosure/" },
          ],
        },
      ],
      cta: { label: "স্মার্ট নাগরিক অ্যাপ খুলুন", href: "/?lang=bn" },
    },
    en: {
      title: "About Smart Nagorik | Built by Modern Innovix",
      description:
        "What Smart Nagorik is, who builds it and how information is checked. An independent AI citizen assistance platform built by Modern Innovix in Bangladesh.",
      h1: "About Smart Nagorik",
      intro:
        "Smart Nagorik is a free, AI-powered citizen and business assistance platform for people in Bangladesh. Its goal is simple: make government services, land, tax and legal paperwork easy to understand.",
      sections: [
        {
          h2: "About Modern Innovix",
          p: [
            "Smart Nagorik is built by Modern Innovix, a Bangladesh-based technology and software company. Its founder, Joy Dutta, spent around 18 to 24 months researching Bangladesh law, land administration, NBR taxation and public digital services to build the platform.",
          ],
          links: [{ label: "moderninnovix.com", href: "https://moderninnovix.com" }],
        },
        { h2: "What we are not", p: [INDEPENDENT_EN] },
        {
          h2: "How information is checked and updated",
          p: [
            "Guides are written from official government portals and published rules, and every page shows its sources and the date it was last reviewed. See the editorial policy for details.",
          ],
          links: [
            { label: "Editorial policy", href: "/en/editorial-policy/" },
            { label: "AI usage disclosure", href: "/en/ai-disclosure/" },
          ],
        },
      ],
      cta: { label: "Open the Smart Nagorik app", href: "/?lang=en" },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Contact                                                             */
  /* ------------------------------------------------------------------ */
  {
    slug: "contact",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "যোগাযোগ | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিক টিমের সাথে যোগাযোগ করুন: প্রশ্ন, ভুল তথ্যের রিপোর্ট বা মতামত পাঠান।",
      h1: "স্মার্ট নাগরিকের সাথে যোগাযোগ",
      intro:
        "প্রশ্ন, প্রযুক্তিগত সমস্যা, ভুল তথ্যের রিপোর্ট বা মতামত পাঠাতে অ্যাপের যোগাযোগ ফর্ম বা ইমেইল ব্যবহার করুন। আমরা যত দ্রুত সম্ভব উত্তর দিই।",
      sections: [
        {
          h2: "ইমেইল",
          p: ["ইমেইলে লিখতে পারেন: moderninnovix@gmail.com। ব্যক্তিগত নথি, এনআইডি নম্বর বা পাসওয়ার্ড ইমেইলে পাঠাবেন না।"],
          links: [{ label: "moderninnovix@gmail.com", href: "mailto:moderninnovix@gmail.com" }],
        },
        {
          h2: "জরুরি প্রয়োজনে",
          p: ["স্মার্ট নাগরিক জরুরি সেবা দেয় না। বিপদে ৯৯৯ নম্বরে কল করুন।"],
          links: [{ label: "জরুরি হেল্পলাইন নম্বর", href: "/bn/emergency/" }],
        },
        {
          h2: "ভুল তথ্য পেলে",
          p: ["কোনো নির্দেশিকায় পুরনো বা ভুল তথ্য দেখলে পাতার নাম ও সঠিক উৎসের লিংকসহ আমাদের জানান।"],
        },
      ],
      cta: { label: "যোগাযোগ ফর্ম খুলুন", href: app("contact", "bn") },
    },
    en: {
      title: "Contact Smart Nagorik",
      description: "Contact the Smart Nagorik team with questions, corrections or feedback.",
      h1: "Contact Smart Nagorik",
      intro:
        "Use the contact form in the app, or email us, for questions, technical problems, corrections or feedback. We reply as soon as we can.",
      sections: [
        {
          h2: "Email",
          p: ["You can also email moderninnovix@gmail.com. Please do not send personal documents, NID numbers or passwords by email."],
          links: [{ label: "moderninnovix@gmail.com", href: "mailto:moderninnovix@gmail.com" }],
        },
        {
          h2: "In an emergency",
          p: ["Smart Nagorik is not an emergency service. If you are in danger, call 999."],
          links: [{ label: "Emergency helpline numbers", href: "/en/emergency/" }],
        },
        {
          h2: "Found something wrong?",
          p: ["If a guide is outdated or wrong, tell us the page name and a link to the correct official source."],
        },
      ],
      cta: { label: "Open the contact form", href: app("contact", "en") },
    },
  },
];
