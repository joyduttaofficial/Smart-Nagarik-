// Trust and policy pages, plus the blog. The privacy policy describes what the
// code actually does; update it whenever data handling changes.

import type { SeoPage } from "./types";
import { CONTENT_REVIEWED } from "./content";

export const TRUST_PAGES: SeoPage[] = [
  {
    slug: "privacy",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "গোপনীয়তা নীতি | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিক কোন তথ্য সংগ্রহ করে, কোথায় রাখে, কার সাথে শেয়ার করে এবং আপনার তথ্য কীভাবে নিয়ন্ত্রণ করবেন।",
      h1: "গোপনীয়তা নীতি",
      intro:
        "এই নীতিতে সহজ ভাষায় বলা হয়েছে স্মার্ট নাগরিক ব্যবহার করার সময় কোন তথ্য কোথায় যায়। স্মার্ট নাগরিক পরিচালনা করে মডার্ন ইনোভিক্স।",
      sections: [
        {
          h2: "শুধু আপনার ডিভাইসে যা থাকে",
          list: [
            "ভাষা ও অ্যানিমেশন সেটিং",
            "আবেদন ট্র্যাকারের তালিকা",
            "চুক্তিপত্র স্ক্যান ও ফসলের রোগ নির্ণয়ের ইতিহাস",
            "ডিজিটাল লকারে রাখা কাগজপত্র",
          ],
          p: ["এগুলো আপনার ব্রাউজারের স্টোরেজে থাকে, আমাদের সার্ভারে পাঠানো হয় না। ব্রাউজারের ডেটা মুছলে এগুলোও মুছে যায়।"],
        },
        {
          h2: "প্রক্রিয়াকরণের জন্য যা পাঠানো হয়",
          p: [
            "এআই সহকারীর প্রশ্ন, দলিল খসড়ার তথ্য এবং বিশ্লেষণের জন্য আপলোড করা ছবি বা লেখা আমাদের সার্ভার হয়ে Google-এর Gemini এআই সেবায় পাঠানো হয়, উত্তর তৈরির জন্য। আমাদের সার্ভার এই লেখা বা ছবি সংরক্ষণ করে না। Google তাদের নিজস্ব শর্ত অনুযায়ী এগুলো প্রক্রিয়া করে।",
            "তাই এআই-কে কখনো পাসওয়ার্ড, ব্যাংক তথ্য, সম্পূর্ণ এনআইডি নম্বর বা অন্য কারও ব্যক্তিগত তথ্য দেবেন না।",
          ],
        },
        {
          h2: "আমাদের ডেটাবেসে যা রাখা হয় (Google Firebase)",
          list: [
            "অ্যাকাউন্ট থাকলে: ইমেইল, নাম, ভূমিকা এবং লগইনের সময় ও ডিভাইসের ধরন।",
            "ব্যবহারের পরিসংখ্যান: বেনামী ভিজিটর আইডি, ডিভাইসের ধরন, কোন অংশ দেখা হয়েছে ও কতক্ষণ; লগইন থাকলে ইমেইলও। শুধু অ্যাডমিনরা দেখতে পারেন।",
            "যোগাযোগ ফর্মে পাঠানো নাম, মোবাইল নম্বর ও বার্তা।",
            "নাগরিক অভিযোগ কেন্দ্রে দাখিল করা অভিযোগ, যা সবার জন্য দৃশ্যমান একটি তালিকায় দেখা যায়। তাই অভিযোগে ব্যক্তিগত তথ্য লিখবেন না।",
          ],
        },
        {
          h2: "যাদের সেবা আমরা ব্যবহার করি",
          list: [
            "Google Firebase: লগইন ও ডেটাবেস",
            "Google Gemini: এআই উত্তর",
            "Hostinger: ওয়েবসাইট হোস্টিং",
            "Google Fonts: ফন্ট",
          ],
          p: ["আমরা আপনার তথ্য বিক্রি করি না এবং বিজ্ঞাপনের জন্য শেয়ার করি না।"],
        },
        {
          h2: "আপনার নিয়ন্ত্রণ",
          p: [
            "অ্যাকাউন্ট বা যোগাযোগ ফর্মের তথ্য মুছতে বা দেখতে চাইলে যোগাযোগ পাতার মাধ্যমে অনুরোধ করুন। ডিভাইসে রাখা তথ্য আপনি নিজেই ব্রাউজার থেকে মুছতে পারেন।",
          ],
          links: [{ label: "যোগাযোগ", href: "/bn/contact/" }],
        },
      ],
    },
    en: {
      title: "Privacy Policy | Smart Nagorik",
      description: "What Smart Nagorik collects, where it is stored, who it is shared with and how you control your information.",
      h1: "Privacy policy",
      intro: "This policy explains in plain language where your information goes when you use Smart Nagorik. Smart Nagorik is operated by Modern Innovix.",
      sections: [
        {
          h2: "What stays only on your device",
          list: [
            "Language and animation settings",
            "Your application tracker",
            "Contract scan and crop check history",
            "Documents kept in the digital locker",
          ],
          p: ["These are kept in your browser's storage and are not sent to our servers. Clearing your browser data deletes them."],
        },
        {
          h2: "What is sent for processing",
          p: [
            "AI assistant questions, document drafting details and images or text uploaded for analysis are sent through our server to Google's Gemini AI service to produce an answer. Our server does not store this text or these images. Google processes them under its own terms.",
            "So never give the AI passwords, bank details, your full NID number or anyone else's personal information.",
          ],
        },
        {
          h2: "What is stored in our database (Google Firebase)",
          list: [
            "If you have an account: your email, name, role, and the time and device type of your sign-ins.",
            "Usage statistics: an anonymous visitor ID, device type, which sections were viewed and for how long, plus your email if you are signed in. Only administrators can see these.",
            "Name, mobile number and message sent through the contact form.",
            "Grievances filed in the civic grievance centre, which appear in a list everyone can see. Do not include personal details in a grievance.",
          ],
        },
        {
          h2: "Services we use",
          list: ["Google Firebase: sign-in and database", "Google Gemini: AI answers", "Hostinger: website hosting", "Google Fonts: fonts"],
          p: ["We do not sell your information or share it for advertising."],
        },
        {
          h2: "Your choices",
          p: [
            "To see or delete your account or contact form information, send a request through the contact page. You can delete on-device data yourself from your browser.",
          ],
          links: [{ label: "Contact", href: "/en/contact/" }],
        },
      ],
    },
  },
  {
    slug: "terms",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "ব্যবহারের শর্তাবলি | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিক ব্যবহারের শর্তাবলি: সেবার ধরন, আপনার দায়িত্ব, এআই উত্তরের সীমাবদ্ধতা ও দায় সীমিতকরণ।",
      h1: "ব্যবহারের শর্তাবলি",
      intro: "স্মার্ট নাগরিক ব্যবহার করলে আপনি নিচের শর্তগুলোতে সম্মত হচ্ছেন।",
      sections: [
        {
          h2: "সেবার ধরন",
          p: [
            "স্মার্ট নাগরিক তথ্য, হিসাব ও খসড়া তৈরির একটি সহায়তা টুল। এটি সরকারি সেবা দেয় না, কোনো আবেদন গ্রহণ বা অনুমোদন করে না এবং কোনো সরকারি দপ্তরের প্রতিনিধিত্ব করে না।",
          ],
        },
        {
          h2: "আপনার দায়িত্ব",
          list: [
            "অফিসিয়াল উৎস থেকে তথ্য যাচাই করে তারপর সিদ্ধান্ত নিন।",
            "অন্যের ব্যক্তিগত তথ্য বা আইনবিরোধী কিছু আপলোড বা প্রকাশ করবেন না।",
            "সেবার অপব্যবহার, স্বয়ংক্রিয়ভাবে অতিরিক্ত অনুরোধ পাঠানো বা নিরাপত্তা ভাঙার চেষ্টা করবেন না।",
          ],
        },
        {
          h2: "দায় সীমিতকরণ",
          p: [
            "তথ্য নির্ভুল রাখার চেষ্টা করা হলেও কোনো নিশ্চয়তা দেওয়া হয় না। এআই উত্তর, হিসাব বা খসড়ার ওপর নির্ভর করে নেওয়া সিদ্ধান্তের জন্য মডার্ন ইনোভিক্স দায়ী থাকবে না।",
          ],
          links: [{ label: "দায়মুক্তি বিবৃতি", href: "/bn/disclaimer/" }],
        },
        { h2: "পরিবর্তন", p: ["এই শর্তাবলি সময়ে সময়ে হালনাগাদ হতে পারে; পাতার তারিখ দেখে সর্বশেষ সংস্করণ জানুন।"] },
      ],
    },
    en: {
      title: "Terms of Use | Smart Nagorik",
      description: "Terms of use for Smart Nagorik: what the service is, your responsibilities, the limits of AI answers and our liability.",
      h1: "Terms of use",
      intro: "By using Smart Nagorik you agree to these terms.",
      sections: [
        {
          h2: "What the service is",
          p: [
            "Smart Nagorik is a tool for information, calculations and drafting. It does not provide government services, does not accept or approve applications and does not represent any government office.",
          ],
        },
        {
          h2: "Your responsibilities",
          list: [
            "Check information against official sources before acting on it.",
            "Do not upload or publish other people's personal data or anything unlawful.",
            "Do not misuse the service, send automated bulk requests or try to break its security.",
          ],
        },
        {
          h2: "Limitation of liability",
          p: [
            "We work to keep information accurate but give no guarantee. Modern Innovix is not liable for decisions made in reliance on AI answers, calculations or drafts.",
          ],
          links: [{ label: "Disclaimer", href: "/en/disclaimer/" }],
        },
        { h2: "Changes", p: ["These terms may be updated from time to time; the date on this page shows the latest version."] },
      ],
    },
  },
  {
    slug: "disclaimer",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "দায়মুক্তি বিবৃতি | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিক কোনো সরকারি পোর্টাল নয়। এআই উত্তর আইনি, কর বা আর্থিক পরামর্শ নয়।",
      h1: "দায়মুক্তি বিবৃতি",
      intro:
        "স্মার্ট নাগরিক একটি স্বাধীন ডিজিটাল সহায়তা প্ল্যাটফর্ম। এটি কোনো সরকারি পোর্টাল নয় এবং বাংলাদেশ সরকারের কোনো মন্ত্রণালয়, অধিদপ্তর বা দপ্তরের সাথে সম্পর্কিত নয়।",
      sections: [
        {
          h2: "পরামর্শ নয়",
          p: [
            "এআই উত্তর, ক্যালকুলেটরের হিসাব ও দলিলের খসড়া সাধারণ তথ্য ও প্রাথমিক সহায়তা। এগুলো আইনি, কর, আর্থিক বা চিকিৎসা পরামর্শ নয়। গুরুত্বপূর্ণ সিদ্ধান্তের আগে সংশ্লিষ্ট দপ্তর বা যোগ্য পেশাজীবীর পরামর্শ নিন।",
          ],
        },
        {
          h2: "সরকারি নিয়ম বদলায়",
          p: ["ফি, শেষ তারিখ, করের হার ও প্রয়োজনীয় কাগজপত্র পরিবর্তন হতে পারে। চূড়ান্ত তথ্যের জন্য সবসময় অফিসিয়াল পোর্টাল দেখুন।"],
        },
        {
          h2: "বাইরের লিংক",
          p: ["সরকারি ও অন্যান্য ওয়েবসাইটের লিংক সুবিধার জন্য দেওয়া; সেসব সাইটের বিষয়বস্তুর জন্য আমরা দায়ী নই।"],
        },
      ],
    },
    en: {
      title: "Disclaimer | Smart Nagorik",
      description: "Smart Nagorik is not a government portal, and AI answers are not legal, tax or financial advice.",
      h1: "Disclaimer",
      intro:
        "Smart Nagorik is an independent digital assistance platform. It is not a government portal and is not affiliated with any ministry, directorate or office of the Government of Bangladesh.",
      sections: [
        {
          h2: "Not advice",
          p: [
            "AI answers, calculator results and document drafts are general information and first guidance. They are not legal, tax, financial or medical advice. Consult the relevant office or a qualified professional before important decisions.",
          ],
        },
        {
          h2: "Government rules change",
          p: ["Fees, deadlines, tax rates and required documents can change. Always check the official portal for the final word."],
        },
        { h2: "External links", p: ["Links to government and other websites are provided for convenience; we are not responsible for their content."] },
      ],
    },
  },
  {
    slug: "editorial-policy",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "সম্পাদকীয় ও তথ্য হালনাগাদ নীতি | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিকের নির্দেশিকা কীভাবে লেখা, যাচাই ও হালনাগাদ করা হয় এবং ভুল পেলে কীভাবে সংশোধন হয়।",
      h1: "সম্পাদকীয় ও তথ্য হালনাগাদ নীতি",
      intro: "স্মার্ট নাগরিকের প্রতিটি নির্দেশিকা নিচের নিয়ম মেনে লেখা ও হালনাগাদ করা হয়।",
      sections: [
        {
          h2: "উৎস",
          list: [
            "প্রথম উৎস সংশ্লিষ্ট সরকারি দপ্তরের অফিসিয়াল পোর্টাল ও প্রকাশিত প্রজ্ঞাপন।",
            "প্রতিটি পাতার নিচে ব্যবহৃত উৎসের লিংক দেওয়া থাকে।",
            "যাচাই করা যায়নি এমন ফি, সময়সীমা বা পরিসংখ্যান প্রকাশ করা হয় না।",
          ],
        },
        {
          h2: "পর্যালোচনা ও হালনাগাদ",
          list: [
            "প্রতিটি পাতায় সর্বশেষ পর্যালোচনার তারিখ দেখানো হয়।",
            "সরকারি নিয়ম বদলালে বা ভুল জানা গেলে পাতা হালনাগাদ করা হয়।",
            "জাতীয় পরিসংখ্যান স্বয়ংক্রিয়ভাবে প্রতিদিন অফিসিয়াল ওপেন ডেটা থেকে হালনাগাদ হয়।",
          ],
        },
        {
          h2: "সংশোধন",
          p: ["ভুল পেলে যোগাযোগ পাতার মাধ্যমে জানান; যাচাইয়ের পর সংশোধন করা হয়।"],
          links: [{ label: "যোগাযোগ", href: "/bn/contact/" }],
        },
      ],
    },
    en: {
      title: "Editorial & Content Update Policy | Smart Nagorik",
      description: "How Smart Nagorik guides are written, checked and updated, and how corrections are handled.",
      h1: "Editorial and content update policy",
      intro: "Every Smart Nagorik guide is written and updated under the rules below.",
      sections: [
        {
          h2: "Sources",
          list: [
            "The primary source is the relevant government office's official portal and published notices.",
            "Every page links to the sources it uses.",
            "Fees, deadlines or statistics that cannot be verified are not published.",
          ],
        },
        {
          h2: "Review and updates",
          list: [
            "Each page shows the date it was last reviewed.",
            "Pages are updated when government rules change or an error is reported.",
            "National statistics update automatically every day from official open data.",
          ],
        },
        {
          h2: "Corrections",
          p: ["Report errors through the contact page; they are corrected after checking."],
          links: [{ label: "Contact", href: "/en/contact/" }],
        },
      ],
    },
  },
  {
    slug: "ai-disclosure",
    kind: "trust",
    updated: CONTENT_REVIEWED,
    bn: {
      title: "এআই ব্যবহার সংক্রান্ত নীতি | স্মার্ট নাগরিক",
      description: "স্মার্ট নাগরিক কোথায় ও কীভাবে এআই ব্যবহার করে, এর সীমাবদ্ধতা কী এবং এআই এজেন্ট কীভাবে আপনার অনুমতি নেয়।",
      h1: "এআই ব্যবহার সংক্রান্ত নীতি",
      intro: "স্মার্ট নাগরিকের কয়েকটি টুল Google-এর Gemini এআই মডেল ব্যবহার করে। এই পাতায় তা স্পষ্টভাবে জানানো হলো।",
      sections: [
        {
          h2: "যেখানে এআই ব্যবহার হয়",
          list: [
            "এআই সহকারী ও এজেন্ট মোড",
            "দলিল ও আবেদনপত্রের খসড়া",
            "চুক্তিপত্রের ঝুঁকি স্ক্যান ও ফর্ম যাচাই",
            "ফসলের রোগ নির্ণয়",
            "নাগরিক অভিযোগের আবেদনপত্র",
          ],
        },
        {
          h2: "সীমাবদ্ধতা",
          p: [
            "এআই ভুল করতে পারে, পুরনো তথ্য দিতে পারে বা আত্মবিশ্বাসের সাথে ভুল উত্তর দিতে পারে। তাই উত্তরকে প্রাথমিক তথ্য হিসেবে নিন এবং অফিসিয়াল উৎস থেকে যাচাই করুন।",
          ],
        },
        {
          h2: "এআই এজেন্ট ও আপনার অনুমতি",
          p: [
            "এজেন্ট মোডে এআই শুধু কাজ প্রস্তাব করে। টুল খোলা, অভিযোগ দাখিল, কল করা বা রিমাইন্ডার যোগ করার প্রতিটি ধাপ আপনি নিজে নিশ্চিত না করলে কিছুই হয় না।",
          ],
        },
        { h2: "আপনার তথ্য", p: ["এআই-তে পাঠানো তথ্য কীভাবে প্রক্রিয়া হয় তা গোপনীয়তা নীতিতে বলা আছে।"], links: [{ label: "গোপনীয়তা নীতি", href: "/bn/privacy/" }] },
      ],
    },
    en: {
      title: "AI Usage Disclosure | Smart Nagorik",
      description: "Where and how Smart Nagorik uses AI, its limits, and how the AI agent asks for your confirmation.",
      h1: "AI usage disclosure",
      intro: "Several Smart Nagorik tools use Google's Gemini AI models. This page explains where and how.",
      sections: [
        {
          h2: "Where AI is used",
          list: [
            "The AI assistant and Agent mode",
            "Document and application drafts",
            "Contract risk scans and form checks",
            "Crop disease detection",
            "Civic grievance applications",
          ],
        },
        {
          h2: "Limits",
          p: [
            "AI can make mistakes, give outdated information or sound confident when it is wrong. Treat answers as first guidance and check them against official sources.",
          ],
        },
        {
          h2: "The AI agent and your confirmation",
          p: [
            "In Agent mode the AI only suggests actions. Nothing happens, whether opening a tool, filing a grievance, calling a number or adding a reminder, until you confirm each step yourself.",
          ],
        },
        { h2: "Your information", p: ["How information sent to the AI is handled is explained in the privacy policy."], links: [{ label: "Privacy policy", href: "/en/privacy/" }] },
      ],
    },
  },
];

export const BLOG_ARTICLES: SeoPage[] = [
  {
    slug: "blog/what-is-smart-nagorik",
    kind: "article",
    updated: CONTENT_REVIEWED,
    published: CONTENT_REVIEWED,
    bn: {
      title: "স্মার্ট নাগরিক কী? বাংলাদেশের এআই নাগরিক সহকারী",
      description:
        "স্মার্ট নাগরিক কী, কারা তৈরি করেছে, কী কী করা যায় এবং কীভাবে নিরাপদে ব্যবহার করবেন: বাংলাদেশের এআই নাগরিক সহকারীর সহজ পরিচিতি।",
      h1: "স্মার্ট নাগরিক কী?",
      intro:
        "স্মার্ট নাগরিক (Smart Nagorik) হলো বাংলাদেশের মানুষের জন্য তৈরি একটি বিনামূল্যের এআই চালিত ওয়েবসাইট, যা সরকারি সেবা, জমি, কর, ব্যবসা ও আইনি কাগজপত্রের কাজ সহজ করে। এটি তৈরি করেছে মডার্ন ইনোভিক্স।",
      sections: [
        {
          h2: "কেন স্মার্ট নাগরিক",
          p: [
            "সরকারি সেবার তথ্য অনেক ওয়েবসাইটে ছড়িয়ে আছে, আর নিয়মগুলো প্রায়ই জটিল ভাষায় লেখা। স্মার্ট নাগরিক সেগুলো এক জায়গায় এনে সহজ বাংলায় ব্যাখ্যা করে এবং প্রতিটি ক্ষেত্রে অফিসিয়াল পোর্টালের লিংক দেয়।",
          ],
        },
        {
          h2: "প্রধান সুবিধা",
          list: [
            "এআই সহকারী: বাংলা বা ইংরেজিতে প্রশ্ন করুন।",
            "সরকারি সেবা নির্দেশিকা: এনআইডি, পাসপোর্ট, জন্ম নিবন্ধন, ই-টিন।",
            "জমি হাব: পরিমাপ রূপান্তর, রেজিস্ট্রি খরচ, ফরায়েজ।",
            "আয়কর ও ভ্যাট ক্যালকুলেটর।",
            "এআই দলিল খসড়া: ভাড়ার চুক্তি, আবেদনপত্র, জিডি।",
            "৬৪ জেলার জরুরি ও সরকারি তথ্য।",
            "আবেদন ট্র্যাকার ও রিমাইন্ডার।",
          ],
        },
        {
          h2: "নিরাপদে ব্যবহারের নিয়ম",
          list: [
            "পাসওয়ার্ড, ওটিপি বা ব্যাংকের তথ্য কোথাও লিখবেন না।",
            "এআই উত্তর অফিসিয়াল উৎস থেকে যাচাই করুন।",
            "চূড়ান্ত আবেদন সবসময় অফিসিয়াল সরকারি পোর্টালে করুন।",
          ],
        },
        {
          h2: "শুরু করুন",
          links: [
            { label: "সব সেবা দেখুন", href: "/bn/services/" },
            { label: "এআই সহকারী", href: "/bn/ai-assistant/" },
            { label: "স্মার্ট নাগরিক সম্পর্কে", href: "/bn/about/" },
          ],
        },
      ],
      cta: { label: "স্মার্ট নাগরিক অ্যাপ খুলুন", href: "/?lang=bn" },
    },
    en: {
      title: "What Is Smart Nagorik? Bangladesh's AI Citizen Assistant",
      description:
        "What Smart Nagorik is, who builds it, what you can do with it and how to use it safely: a plain introduction to Bangladesh's AI citizen assistant.",
      h1: "What is Smart Nagorik?",
      intro:
        "Smart Nagorik is a free, AI-powered website for people in Bangladesh that makes government services, land, tax, business and legal paperwork easier. It is built by Modern Innovix.",
      sections: [
        {
          h2: "Why Smart Nagorik exists",
          p: [
            "Government service information is spread across many websites and the rules are often written in complex language. Smart Nagorik brings it together, explains it in plain language and always links to the official portal.",
          ],
        },
        {
          h2: "Main features",
          list: [
            "AI assistant: ask in Bangla or English.",
            "Government service guides: NID, passport, birth registration, e-TIN.",
            "Land hub: unit conversion, registration costs, Faraid.",
            "Income tax and VAT calculators.",
            "AI document drafts: rental agreements, applications, GDs.",
            "Emergency and government information for 64 districts.",
            "Application tracker with reminders.",
          ],
        },
        {
          h2: "Using it safely",
          list: [
            "Never type passwords, OTPs or bank details.",
            "Check AI answers against official sources.",
            "Always submit final applications on the official government portal.",
          ],
        },
        {
          h2: "Get started",
          links: [
            { label: "See all services", href: "/en/services/" },
            { label: "AI assistant", href: "/en/ai-assistant/" },
            { label: "About Smart Nagorik", href: "/en/about/" },
          ],
        },
      ],
      cta: { label: "Open the Smart Nagorik app", href: "/?lang=en" },
    },
  },
];

export const BLOG_INDEX: SeoPage = {
  slug: "blog",
  kind: "blog",
  updated: CONTENT_REVIEWED,
  bn: {
    title: "স্মার্ট নাগরিক ব্লগ | নাগরিক সেবার সহজ নির্দেশিকা",
    description: "সরকারি সেবা, জমি, কর ও ডিজিটাল নিরাপত্তা নিয়ে স্মার্ট নাগরিকের সহজ বাংলা লেখা ও নির্দেশিকা।",
    h1: "স্মার্ট নাগরিক ব্লগ",
    intro: "সরকারি সেবা ও নাগরিক জীবনের প্রয়োজনীয় বিষয় নিয়ে যাচাই করা, সহজ ভাষার লেখা।",
    sections: [],
  },
  en: {
    title: "Smart Nagorik Blog | Plain Guides to Citizen Services",
    description: "Plain-language articles from Smart Nagorik on government services, land, tax and digital safety in Bangladesh.",
    h1: "Smart Nagorik blog",
    intro: "Checked, plain-language articles on government services and everyday citizen matters in Bangladesh.",
    sections: [],
  },
};
