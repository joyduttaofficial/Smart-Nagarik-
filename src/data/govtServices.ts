export interface GovtPortalService {
  id: string;
  category: "driving" | "land" | "vat" | "nid_passport" | "health" | "education" | "emergency";
  nameBangla: string;
  nameEnglish: string;
  sealBadge: string;
  sealColor: string;
  portalUrl: string;
  descriptionBangla: string;
  descriptionEnglish: string;
  popular?: boolean;
}

export const GOVT_PORTAL_SERVICES: GovtPortalService[] = [
  // 🚗 1. DRIVING LICENSE & VEHICLE SERVICES (বিআরটিএ ও ড্রাইভিং লাইসেন্স)
  {
    id: "dl-bsp",
    category: "driving",
    nameBangla: "বিআরটিএ সার্ভিস পোর্টাল (BSP)",
    nameEnglish: "BRTA Service Portal (BSP)",
    sealBadge: "বিআরটিএ অফিশিয়াল",
    sealColor: "bg-[#006A4E] text-white",
    portalUrl: "https://bsp.brta.gov.bd",
    descriptionBangla: "অনলাইনে ড্রাইভিং লাইসেন্স আবেদন, লার্নার পারমিট ডাউনলোড, পরীক্ষা ও বায়োমেট্রিক শিডিউল বুকিং।",
    descriptionEnglish: "Online driving license application, learner permit download, test & biometric appointment booking.",
    popular: true
  },
  {
    id: "dl-status",
    category: "driving",
    nameBangla: "ড্রাইভিং লাইসেন্স স্ট্যাটাস চেক (DL Checker)",
    nameEnglish: "BRTA DL Checker App & Status",
    sealBadge: "লাইসেন্স ভেরিফায়ার",
    sealColor: "bg-emerald-800 text-white",
    portalUrl: "https://dlchecker.brta.gov.bd",
    descriptionBangla: "রেফারেন্স নম্বর বা লাইসেন্স নম্বর দিয়ে আপনার স্মার্ট কার্ড ড্রাইভিং লাইসেন্সের প্রিন্টিং স্ট্যাটাস জানুন।",
    descriptionEnglish: "Verify smart card driving license printing and delivery status via reference/license number.",
    popular: true
  },
  {
    id: "dl-tax-token",
    category: "driving",
    nameBangla: "ই-ট্যাক্স টোকেন ও ফিটনেস ফি (BRTA Payment)",
    nameEnglish: "e-Tax Token & Vehicle Fitness Fee",
    sealBadge: "যানবাহন ফিটনেস",
    sealColor: "bg-teal-700 text-white",
    portalUrl: "https://bsp.brta.gov.bd/feePayment",
    descriptionBangla: "মোটরসাইকেল, প্রাইভেটকার ও বাণিজ্যিক গাড়ির ট্যাক্স টোকেন নবায়ন, রেজিস্ট্রেশন ও ফিটনেস ফি জমা দিন।",
    descriptionEnglish: "Renew vehicle tax token, pay registration and fitness fees online for all motor vehicles.",
    popular: false
  },
  {
    id: "dl-eticket",
    category: "driving",
    nameBangla: "ডিএমপি ই-ট্রাফিক ফাইন ও জরিমানা (E-Traffic Fine)",
    nameEnglish: "DMP E-Traffic Fine Payment",
    sealBadge: "ডিএমপি ট্রাফিক",
    sealColor: "bg-sky-800 text-white",
    portalUrl: "https://dmp.gov.bd",
    descriptionBangla: "ট্রাফিক কেস, ইউক্যাশ/বিকাশ ই-পেমেন্ট ফাইন ও ভিডিও প্রসিকিউশন মামলার তথ্য যাচাই করুন।",
    descriptionEnglish: "Pay traffic prosecution fines and check video violation cases online via mobile banking.",
    popular: false
  },

  // 🌾 2. LAND SERVICES & E-PORCHIA (ভূমি সেবা ও ই-পর্চা)
  {
    id: "land-eporchia",
    category: "land",
    nameBangla: "জাতীয় ই-পর্চা পোর্টাল (e-Porchia System)",
    nameEnglish: "National e-Porchia Portal",
    sealBadge: "ভূমি মন্ত্রণালয়",
    sealColor: "bg-[#006A4E] text-white",
    portalUrl: "https://eporchia.gov.bd",
    descriptionBangla: "সিএস, এসএ, আরএস ও বিএস খতিয়ান অনুসন্ধান, ই-পর্চা সার্টিফাইড কপি আবেদন ও অনলাইন ডেলিভারি।",
    descriptionEnglish: "Search CS, SA, RS & BS Khatian records, request certified e-Porchia copies online.",
    popular: true
  },
  {
    id: "land-namjari",
    category: "land",
    nameBangla: "অনলাইন ই-নামজারি (e-Namjari / Mutation)",
    nameEnglish: "Online E-Namjari (Land Mutation)",
    sealBadge: "নামজারি অনলাইন",
    sealColor: "bg-amber-800 text-white",
    portalUrl: "https://mutation.land.gov.bd",
    descriptionBangla: "জমি বা ফ্ল্যাট ক্রয়ের পর নামজারি বা খতিয়ান খারিজ আবেদন এবং শুনানির অনলাইন ট্র্যাকিং।",
    descriptionEnglish: "Apply online for land mutation (Namjari) after purchase and track hearing notifications.",
    popular: true
  },
  {
    id: "land-tax",
    category: "land",
    nameBangla: "ভূমি উন্নয়ন কর (Land Tax / খাজনা)",
    nameEnglish: "Land Development Tax (LD Tax)",
    sealBadge: "অনলাইন খাজনা",
    sealColor: "bg-emerald-900 text-white",
    portalUrl: "https://ldtax.gov.bd",
    descriptionBangla: "মৌজা অনুযায়ী বার্ষিক ভূমি উন্নয়ন কর (খাজনা) হিসাব, অনলাইন পরিশোধ ও ই-দাখিলা গ্রহণ।",
    descriptionEnglish: "Calculate annual land development tax, pay online, and receive digital Tax Dakhila receipt.",
    popular: true
  },
  {
    id: "land-mortgage",
    category: "land",
    nameBangla: "স্মার্ট ভূমি রেজিস্ট্রেশন ও খতিয়ান ম্যাপ",
    nameEnglish: "Smart Land Registration & Maps",
    sealBadge: "ভূমি রেকর্ড",
    sealColor: "bg-green-800 text-white",
    portalUrl: "https://land.gov.bd",
    descriptionBangla: "মৌজা ম্যাপ ডিজিটাল ভিউ, রেকর্ড সংশোধন ফি এবং ভূমি সেবা হটলাইন ১৬১২২ নির্দেশিকা।",
    descriptionEnglish: "Digital Mouza maps, record correction fees, and land service hotline 16122 guidelines.",
    popular: false
  },

  // 💰 3. VAT, REVENUE & INCOME TAX (ভ্যাট, রাজস্ব ও আয়কর)
  {
    id: "vat-evat",
    category: "vat",
    nameBangla: "জাতীয় এনবিআর ই-ভ্যাট পোর্টাল (NBR e-VAT)",
    nameEnglish: "National NBR e-VAT Online System",
    sealBadge: "এনবিআর ভ্যাট",
    sealColor: "bg-red-800 text-white",
    portalUrl: "https://vat.gov.bd",
    descriptionBangla: "অনলাইন ভ্যাট রেজিস্ট্রেশন (BIN/BIN সনদ), মাসিক ভ্যাট রিটার্ন ৯.১ ফিলিং এবং চালান যাচাই।",
    descriptionEnglish: "Online VAT registration (BIN certificate), monthly 9.1 VAT return filing, and challan verification.",
    popular: true
  },
  {
    id: "vat-etaxreturn",
    category: "vat",
    nameBangla: "অনলাইন আয়কর রিটার্ন (e-Return NBR)",
    nameEnglish: "NBR Online Income Tax e-Return",
    sealBadge: "এনবিআর ইনকাম ট্যাক্স",
    sealColor: "bg-red-900 text-white",
    portalUrl: "https://etaxnbr.gov.bd",
    descriptionBangla: "ব্যক্তিশ্রেণি ও কোম্পানির ডিজিটাল ই-রিটার্ন প্রস্তুতকরণ, অনলাইনে জমা ও ই-রিটার্ন প্রাপ্তিস্বীকার পত্র।",
    descriptionEnglish: "Prepare & submit individual/company income tax e-Returns online and get instant acknowledgment.",
    popular: true
  },
  {
    id: "vat-etin",
    category: "vat",
    nameBangla: "অনলাইন ই-টিআইএন নিবন্ধন (e-TIN Register)",
    nameEnglish: "Online e-TIN Registration",
    sealBadge: "ই-টিআইএন সনদ",
    sealColor: "bg-rose-800 text-white",
    portalUrl: "https://secure.incometax.gov.bd/TINHome",
    descriptionBangla: "জাতীয় পরিচয়পত্র দিয়ে মাত্র ৫ মিনিটে ১২ ডিজিটের ই-টিআইএন সার্টিফিকেট তৈরি ও পুনর্নবন্ধন।",
    descriptionEnglish: "Generate 12-digit e-TIN certificate in 5 minutes using your NID for official use.",
    popular: true
  },
  {
    id: "vat-customs",
    category: "vat",
    nameBangla: "জাতীয় সঞ্চয়পত্র ও কাস্টমস ই-সেবা",
    nameEnglish: "National Savings & Customs e-Services",
    sealBadge: "বাংলাদেশ ব্যাংক",
    sealColor: "bg-slate-800 text-white",
    portalUrl: "https://resources.nbr.gov.bd",
    descriptionBangla: "জাতীয় সঞ্চয়পত্র মুনাফা হিসাব, ব্যাংক অ্যাকাউন্ট সংযুক্তি ও কাস্টমস ডিউটি রেট তালিকা।",
    descriptionEnglish: "Sanchayapatra interest tracking, bank account linkage, and customs duty rate directory.",
    popular: false
  },

  // 🆔 4. NID & PASSPORT (জাতীয় পরিচয়পত্র ও ই-পাসপোর্ট)
  {
    id: "nid-portal",
    category: "nid_passport",
    nameBangla: "বাংলাদেশ নির্বাচন কমিশন এনআইডি সার্ভিস",
    nameEnglish: "Bangladesh Election Commission NID Portal",
    sealBadge: "নির্বাচন কমিশন",
    sealColor: "bg-[#006A4E] text-white",
    portalUrl: "https://services.nidw.gov.bd/nid-pub",
    descriptionBangla: "এনআইডি নাম, ঠিকানা, রক্তের গ্রুপ সংশোধন, অনলাইন আইডি রি-ইস্যু ও ভোটার এলাকা স্থানান্তর।",
    descriptionEnglish: "NID card corrections, online re-issue requests, address updates, and NID wallet verification.",
    popular: true
  },
  {
    id: "passport-epassport",
    category: "nid_passport",
    nameBangla: "ই-পাসপোর্ট ও অনলাইন ভিসা পোর্টাল",
    nameEnglish: "e-Passport Online Portal Bangladesh",
    sealBadge: "ইমিগ্রেশন ও পাসপোর্ট",
    sealColor: "bg-[#006A4E] text-white",
    portalUrl: "https://epassport.gov.bd",
    descriptionBangla: "ই-পাসপোর্ট অনলাইন ফর্ম পূরণ, অ্যাপয়েন্টমেন্ট শিডিউল, ফি চালান ব্যাংক ড্রাফট ও স্ট্যাটাস ট্র্যাকিং।",
    descriptionEnglish: "Fill e-Passport forms, schedule biometric enrollment appointments, and track passport delivery status.",
    popular: true
  },

  // 🏥 5. HEALTHCARE & EMERGENCY (স্বাস্থ্য ও ইমার্জেন্সি)
  {
    id: "health-dghs",
    category: "health",
    nameBangla: "স্বাস্থ্য অধিদপ্তর সরকারি হাসপাতাল পোর্টাল",
    nameEnglish: "DGHS National Health Services",
    sealBadge: "স্বাস্থ্য ও পরিবার কল্যাণ",
    sealColor: "bg-rose-700 text-white",
    portalUrl: "https://dghs.gov.bd",
    descriptionBangla: "উপজেলা ও জেলাভিত্তিক সরকারি হাসপাতাল তালিকা, আইসিইউ বেড স্ট্যাটাস ও ফ্রি ওষুধ সহায়িকা।",
    descriptionEnglish: "Public hospital directory, ICU bed availability info, and free medicine rules.",
    popular: false
  },
  {
    id: "health-surokkha",
    category: "health",
    nameBangla: "সুরক্ষা ভ্যাকসিন ও অনলাইন টিকাদান সনদ",
    nameEnglish: "Surokkha National Vaccine Portal",
    sealBadge: "সুরক্ষা সনদ",
    sealColor: "bg-[#006A4E] text-white",
    portalUrl: "https://surokkha.gov.bd",
    descriptionBangla: "কোভিড-১৯ ও জাতীয় টিকা কার্ড ডাউনলোড, টিকা সনদ ভেরিফিকেশন ও পাসপোর্ট লিঙ্ক পরিবর্তন।",
    descriptionEnglish: "Download national vaccination certificate, verify vaccine card, and update passport info.",
    popular: false
  },

  // 🏫 6. EDUCATION & BOARD RESULTS (শিক্ষা ও ফলাফল)
  {
    id: "edu-board",
    category: "education",
    nameBangla: "অনলাইন শিক্ষা বোর্ড ফলাফল পোর্টাল",
    nameEnglish: "Education Board Results Portal",
    sealBadge: "শিক্ষা মন্ত্রণালয়",
    sealColor: "bg-blue-800 text-white",
    portalUrl: "http://www.educationboardresults.gov.bd",
    descriptionBangla: "জেএসসি, এসএসসি, এইচএসসি ও কারিগরি বোর্ডের অফিশিয়াল রোল ও রেজিস্ট্রেশনভিত্তিক গ্রেড ফলাফল।",
    descriptionEnglish: "Official examination results (JSC, SSC, HSC) with full marksheets & roll verification.",
    popular: true
  }
];
