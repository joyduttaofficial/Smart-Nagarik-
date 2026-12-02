import React, { useState } from "react";
import { GovService } from "../types";
import { Search, ExternalLink, FileText, CheckCircle2, ChevronRight, HelpCircle, BookOpen, Scale, Briefcase, Landmark } from "lucide-react";
import LegalGlossary from "./LegalGlossary";

interface ServiceGuidesProps {
  lang?: "bn" | "en";
}

export default function ServiceGuides({ lang = "bn" }: ServiceGuidesProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");

  const services: GovService[] = [
    {
      id: "e-gd",
      nameBangla: "অনলাইন জিডি (e-GD)",
      nameEnglish: "Online General Diary",
      url: "https://gd.police.gov.bd",
      description: "জরুরি মূল্যবান দলিল, পরিচয়পত্র, মোবাইল ফোন হারানো বা নিরাপত্তা হুমকির সম্মুখীন হলে থানায় না গিয়ে বাড়ি বসেই ডিজিটাল সাধারণ ডায়েরি (GD) করা সম্ভব।",
      requiredDocuments: [
        "জাতীয় পরিচয়পত্র (NID) নম্বর ও জন্ম তারিখ",
        "একটি সচল মোবাইল নম্বর (ওটিপি ভেরিফিকেশনের জন্য)",
        "হারানো জিনিসপত্রের বিবরণ (যেমন: মোবাইল আইএমইআই, মডেল, বা দলিলের নম্বর)"
      ],
      steps: [
        "e-GD ওয়েবসাইটে (gd.police.gov.bd) প্রবেশ করুন অথবা 'Online GD' অ্যাপটি ডাউনলোড করুন।",
        "জাতীয় পরিচয়পত্র নম্বর, জন্ম তারিখ এবং মোবাইল নম্বর দিয়ে রেজিস্ট্রেশন সম্পন্ন করুন।",
        "মোবাইলে পাঠানো ওটিপি (OTP) ও লাইভ ফেস ভেরিফিকেশন সম্পন্ন করুন।",
        "আপনার অভিযোগ বা হারানোর ধরণ (কাগজপত্র/মোবাইল/অন্যান্য) সিলেক্ট করুন।",
        "আবেদন ফরমটি পূরণ করুন এবং যেকোনো প্রাসঙ্গিক নথির স্ক্যান কপি বা ছবি যুক্ত করুন।",
        "আবেদন সাবমিট করলে তদন্তকারী কর্মকর্তার তথ্যসহ একটি কপি অনলাইনে পেয়ে যাবেন।"
      ],
      icon: "🚨",
    },
    {
      id: "e-porcha",
      nameBangla: "ই-পর্চা ও খতিয়ান (e-Porcha)",
      nameEnglish: "Land Records e-Service",
      url: "https://eporcha.gov.bd",
      description: "ভূমি আইন অনুযায়ী আপনার নিজের বা উত্তরাধিকার সূত্রে পাওয়া জমির আরএস, সিএস, বিএস বা খতিয়ানের নকল বা পর্চার ডিজিটাল কপি ঘরে বসেই সংগ্রহ করুন।",
      requiredDocuments: [
        "সংশ্লিষ্ট বিভাগ, জেলা, উপজেলা ও মৌজার নাম",
        "খতিয়ানের ধরণ (আরএস/বিএস/সিএস/এসএ ইত্যাদি)",
        "খতিয়ান নম্বর, দাগ নম্বর অথবা প্রকৃত মালিকের নাম"
      ],
      steps: [
        "ই-পর্চা পোর্টালে (eporcha.gov.bd) প্রবেশ করে 'খতিয়ান অনুসন্ধান' নির্বাচন করুন।",
        "আপনার জমির বিভাগ, জেলা, উপজেলা এবং সঠিক মৌজা সিলেক্ট করুন।",
        "খতিয়ান নম্বর বা দাগ নম্বর অথবা মালিকের নাম দিয়ে অনুসন্ধান করুন।",
        "সার্টিফাইড কপির জন্য 'আবেদন করুন' বোতামে চাপুন।",
        "জাতীয় পরিচয়পত্র নম্বর, জন্ম তারিখ এবং মোবাইল নম্বর দিয়ে ফি প্রদান করুন (বিকাশ/নগদ)।",
        "আবেদন প্রক্রিয়া শেষে আপনার ঠিকানায় ডাকযোগের মাধ্যমে খতিয়ানের সার্টিফাইড কপি পেয়ে যাবেন।"
      ],
      icon: "🗺️",
    },
    {
      id: "birth-reg",
      nameBangla: "জন্ম ও মৃত্যু নিবন্ধন (BDRIS)",
      nameEnglish: "Birth & Death Registration",
      url: "https://bdris.gov.bd",
      description: "নতুন জন্ম নিবন্ধন আবেদন, সংশোধন, হারিয়ে যাওয়া সনদের অনলাইন অনুসন্ধান ও প্রত্যয়ন সংগ্রহের রাষ্ট্রীয় ডিজিটাল ওয়ান-স্টপ সার্ভিস।",
      requiredDocuments: [
        "পিতা-মাতার অনলাইন জন্ম নিবন্ধন নম্বর ও এনআইডি কপি",
        "হাসপাতালের ছাড়পত্র বা অনুমোদিত ডাক্তারের প্রত্যয়ন পত্র",
        "ঠিকানার প্রমাণপত্র (যেমন: বিদ্যুৎ বিল বা হোল্ডিং ট্যাক্স রসিদ)"
      ],
      steps: [
        "বিডিআরআইএস পোর্টাল (bdris.gov.bd)-এ গিয়ে 'জন্ম নিবন্ধন আবেদন' নির্বাচন করুন।",
        "আবেদনকারীর নাম, জন্ম তারিখ এবং পিতা-মাতার এনআইডি ও অনলাইন জন্ম নিবন্ধন নম্বর দিন।",
        "বর্তমান ও স্থায়ী ঠিকানার তথ্যগুলো ইউনিয়ন পরিষদ বা সিটি কর্পোরেশন অনুযায়ী সিলেক্ট করুন।",
        "প্রয়োজনীয় নথিপত্র (হাসপাতালের ছাড়পত্র ও ট্যাক্স রসিদ) স্ক্যান করে আপলোড করুন।",
        "আবেদনটি সাবমিট করে প্রাপ্ত অ্যাপ্লিকেশন আইডি সহ প্রিন্ট কপি সংশ্লিষ্ট কার্যালয়ে জমা দিন।"
      ],
      icon: "👶",
    },
    {
      id: "nid",
      nameBangla: "জাতীয় পরিচয়পত্র সংশোধন (NID)",
      nameEnglish: "National ID Correction",
      url: "https://services.nidw.gov.bd",
      description: "জাতীয় পরিচয়পত্রের বানান ভুল, জন্ম তারিখ সংশোধন বা নতুন রক্তের গ্রুপ হালনাগাদ করার জন্য নির্বাচন কমিশনের অফিসিয়াল পোর্টাল।",
      requiredDocuments: [
        "এসএসসি/এইচএসসি বা সমমানের শিক্ষাগত যোগ্যতার সার্টিফিকেট",
        "অনলাইন জন্ম নিবন্ধন সনদ ও পাসপোর্ট কপি",
        "বিবাহিতদের ক্ষেত্রে নিকাহনামা বা স্ত্রীর এনআইডি কপি",
        "সরকারি ফি প্রদানের রসিদ (বিকাশ বা রকেটের মাধ্যমে পরিশোধযোগ্য)"
      ],
      steps: [
        "services.nidw.gov.bd ওয়েবসাইটে গিয়ে 'রেজিস্ট্রেশন করুন' অপশনে ক্লিক করুন।",
        "আপনার এনআইডি নম্বর ও জন্ম তারিখ দিন এবং 'NID Wallet' অ্যাপের সাহায্যে ফেস ভেরিফিকেশন করুন।",
        "লগইন করার পর 'প্রোফাইল' ট্যাবে গিয়ে 'সংশোধন' বোতাম চাপুন।",
        "যে তথ্যগুলো পরিবর্তন করতে চান তা টাইপ করুন এবং মোবাইল ব্যাংকিংয়ের মাধ্যমে নির্ধারিত সংশোধন ফি পরিশোধ করুন।",
        "সংশোধনের সপক্ষে উপযুক্ত প্রামাণ্য নথিসমূহ স্পষ্ট ছবি বা পিডিএফ আকারে আপলোড করে সাবমিট করুন।"
      ],
      icon: "🪪",
    },
    {
      id: "e-tin",
      nameBangla: "ই-টিন সার্টিফিকেট (e-TIN)",
      nameEnglish: "Income Tax Registration",
      url: "https://incometax.gov.bd",
      description: "আয়কর রিটার্ন দাখিল, জমি ক্রয়-বিক্রয়, ব্যাংক লোন বা ব্যবসার ট্রেড লাইসেন্স আবেদন করার জন্য জাতীয় রাজস্ব বোর্ড (NBR) থেকে ই-টিন নম্বর তাৎক্ষণিক সংগ্রহ করুন।",
      requiredDocuments: [
        "করদাতার জাতীয় পরিচয়পত্র (NID) নম্বর ও জন্ম তারিখ",
        "একটি সচল মোবাইল নম্বর (ওটিপি ভেরিফিকেশনের জন্য)",
        "ব্যবসার ক্ষেত্রে ট্রেড লাইসেন্স বা প্রাতিষ্ঠানিক ঠিকানা"
      ],
      steps: [
        "NBR ইনকাম ট্যাক্স পোর্টাল (incometax.gov.bd) এ প্রবেশ করুন।",
        "'Register' ট্যাবে গিয়ে ইউজার আইডি ও পাসওয়ার্ড দিয়ে প্রথমে রেজিস্ট্রেশন করুন।",
        "লগইন করে 'TIN Application' অপশনে ক্লিক করুন।",
        "আপনার করদাতার ধরণ (Individual/Company) এবং কর অঞ্চলের ঠিকানা নির্বাচন করুন।",
        "আপনার এনআইডি নম্বর ও সঠিক জন্ম তারিখ দিয়ে 'Verify NID' বোতাম চাপুন।",
        "তাত্ক্ষণিকভাবে আপনার তথ্যের সত্যতা যাচাই হয়ে ১২ ডিজিটের TIN নম্বরসহ সার্টিফিকেট তৈরি হবে।"
      ],
      icon: "💼",
    },
    {
      id: "consumer",
      nameBangla: "ভোক্তা অধিকার অভিযোগ (DNCRP)",
      nameEnglish: "Consumer Rights Complaints",
      url: "https://dncrp.gov.bd",
      description: "মেয়াদোত্তীর্ণ পণ্য বিক্রি, পণ্যের গায়ে অতিরিক্ত মূল্য রাখা, নকল প্রডাক্ট দেওয়া বা প্রতারিত হলে জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরে আইনি অভিযোগ জানান।",
      requiredDocuments: [
        "অভিযোগকারীর নাম, পিতার নাম, মোবাইল নম্বর ও স্থায়ী ঠিকানা",
        "অভিযুক্ত প্রতিষ্ঠান বা দোকানের নাম ও সঠিক ঠিকানা",
        "ক্রয়ের ক্যাশ মেমো বা রসিদ এবং প্রতারণার প্রমাণ (যেমন পণ্যের ছবি, ভিডিও বা স্ক্রিনশট)"
      ],
      steps: [
        "জাতীয় ভোক্তা অধিকার সংরক্ষণ অধিদপ্তরের পোর্টাল (dncrp.gov.bd) থেকে 'অভিযোগ দাখিল' ফরম ডাউনলোড করুন।",
        "আপনার পূর্ণ বিবরণ এবং অভিযুক্ত ব্যবসাপ্রতিষ্ঠানের নাম ও ঘটনার তারিখ দিন।",
        "প্রতারণার বিবরণ লিখে ক্রয়ের রসিদ এবং প্রমাণ হিসেবে ছবি বা ভিডিও সংযুক্তি আকারে যোগ করুন।",
        "ক্রয় বা প্রতারিত হওয়ার ৩০ দিনের মধ্যে nccc@dncrp.gov.bd ইমেইলে অভিযোগপত্রটি দাখিল করুন।",
        "শুনানি শেষে অপরাধ প্রমাণিত হলে জরিমানার ২৫ শতাংশ টাকা সরাসরি অভিযোগকারীকে পুরস্কারস্বরূপ প্রদান করা হয়।"
      ],
      icon: "⚖️",
    },
    {
      id: "traffic-law",
      nameBangla: "সড়ক পরিবহন ও ট্রাফিক আইন বিধিমালা",
      nameEnglish: "Road Transport & Traffic Fines",
      url: "https://brta.gov.bd",
      description: "সড়ক দুর্ঘটনা রোধ এবং গণসচেতনতা বৃদ্ধিতে ২০১৮ সালের সড়ক পরিবহন আইন অনুযায়ী বিভিন্ন অপরাধের দণ্ডবিধি, জরিমানা এবং লাইসেন্স সংক্রান্ত স্পষ্ট ব্যাখ্যা।",
      requiredDocuments: [
        "বৈধ ড্রাইভিং লাইসেন্স (স্মার্ট কার্ড বা ডিজিটাল কপি)",
        "যানবাহনের রেজিস্ট্রেশন সার্টিফিকেট (ব্লু-বুক)",
        "হালনাগাদ ট্যাক্স টোকেন এবং ইন্স্যুরেন্সের কপি"
      ],
      steps: [
        "ড্রাইভিং লাইসেন্স ব্যতীত গাড়ি চালালে ধারা ৬৬ অনুযায়ী অনূর্ধ্ব ৬ মাসের কারাদণ্ড বা অনূর্ধ্ব ২৫,০০০ টাকা জরিমানা হতে পারে।",
        "হেলমেট ছাড়া মোটরবাইক চালালে বা ট্রাফিক সিগন্যাল অমান্য করলে অনূর্ধ্ব ১০,০০০ টাকা জরিমানার বিধান রয়েছে।",
        "অনুমোদনহীন বা অবৈধভাবে গাড়ির মডিফিকেশন বা স্পিড লিমিট অমান্য করলে ধারা ৮৪ অনুযায়ী কঠিন জরিমানার মুখে পড়তে পারেন।",
        "ডিজিটাল ট্রাফিক পস (POS) মেশিনের মাধ্যমে অন-স্পট কেস হলে বিকাশ বা নগদ এর মাধ্যমে অনলাইনে তাৎক্ষণিক জরিমানা পরিশোধ করা যায়।"
      ],
      icon: "🏍️",
    },
    {
      id: "cyber-law",
      nameBangla: "সাইবার নিরাপত্তা ও অনলাইন হয়রানি আইন",
      nameEnglish: "Cyber Security & Defamation Laws",
      url: "https://www.police.gov.bd",
      description: "ডিজিটাল প্ল্যাটফর্মে পরিচয় চুরি (Identity Theft), হ্যাকিং, ব্ল্যাকমেইল বা কোনো নারী নাগরিক অনলাইন হেনস্থার শিকার হলে দ্রুত প্রতিকার পাওয়ার আইনি গাইড।",
      requiredDocuments: [
        "প্রতারণামূলক চ্যাট স্ক্রিনশট, ফেসবুক আইডি লিঙ্ক বা ফেক পেইজের ইউআরএল (URL)",
        "হুমকি বা ব্ল্যাকমেইলিংয়ের ডিজিটাল অডিও রেকর্ড বা স্ক্রিনশট কপি",
        "অভিযোগকারীর জাতীয় পরিচয়পত্র (NID)"
      ],
      steps: [
        "অনলাইনে হয়রানি বা ব্ল্যাকমেইলিংয়ের শিকার হলে তাৎক্ষণিকভাবে নিকটস্থ থানায় গিয়ে সাধারণ ডায়েরি (GD) করুন।",
        "পুলিশের বিশেষ উইং 'Cyber Support for Women' (CSW) ফেসবুক পেজে সরাসরি মেসেজ পাঠিয়ে সাহায্য চাইতে পারেন।",
        "অনুমতি ছাড়া কারও ছবি বিকৃত বা হ্যাক করা দণ্ডনীয় ফৌজদারি অপরাধ, যার জন্য কঠিন মেয়াদের কারাদণ্ড ও অর্থদণ্ড হতে পারে।",
        "জাতীয় জরুরি সেবা নম্বর ৯৯৯-এ কল করেও তাৎক্ষণিক সাইবার ক্রাইম টিমের আইনি ও প্রযুক্তিগত সহায়তা নেওয়া যায়।"
      ],
      icon: "🛡️",
    },
    {
      id: "business-setup",
      nameBangla: "ট্রেড লাইসেন্স ও আরজেএসসি ব্যবসা আইন",
      nameEnglish: "Trade License & Company Setup",
      url: "https://roc.gov.bd",
      description: "বাংলাদেশে আইনিভাবে যেকোনো ব্যবসা বা স্টার্টআপ পরিচালনার জন্য অতি প্রয়োজনীয় ট্রেড লাইসেন্স সংগ্রহ এবং যৌথ মূলধনী কোম্পানি (RJSC) নিবন্ধনের আইনি নিয়মাবলি।",
      requiredDocuments: [
        "উদ্যোক্তা বা পার্টনারদের জাতীয় পরিচয়পত্র (NID) এবং পাসপোর্ট সাইজ ছবি",
        "ব্যবসা প্রতিষ্ঠানের ভাড়ার চুক্তিপত্র বা হোল্ডিং ট্যাক্সের রসিদ",
        "লিমিটেড কোম্পানির ক্ষেত্রে মেমোরেন্ডাম অব অ্যাসোসিয়েশন (MoA) এবং আরজেএসসি নাম ছাড়পত্র"
      ],
      steps: [
        "একক মালিকানার (Sole Proprietorship) ব্যবসার জন্য সংশ্লিষ্ট সিটি কর্পোরেশন বা ইউনিয়ন পরিষদ কার্যালয় থেকে ট্রেড লাইসেন্স আবেদন করুন।",
        "লিমিটেড কোম্পানির ক্ষেত্রে প্রথমে আরজেএসসি (roc.gov.bd) পোর্টাল থেকে কোম্পানির নাম ছাড়পত্র (Name Clearance) নিন।",
        "কোম্পানি নিবন্ধনের জন্য ই-পেমেন্ট গেটওয়ের মাধ্যমে সরকারি রেজিস্ট্রেশন ও স্ট্যাম্প ডিউটি ফি পরিশোধ করুন।",
        "ট্রেড লাইসেন্স বা আরজেএসসি সার্টিফিকেশন পাওয়ার পর বাধ্যতামূলকভাবে করদাতার ১২-ডিজিটের ই-টিন (e-TIN) এবং ভ্যাট (BIN) সংগ্রহ করুন।"
      ],
      icon: "🏢",
    },
    {
      id: "freelancer-tax",
      nameBangla: "ফ্রিল্যান্সার কর রেয়াত ও প্রণোদনা আইন",
      nameEnglish: "Freelancer Tax Exemption & Incentive",
      url: "https://www.bpc.org.bd",
      description: "বাংলাদেশে আইটি বা আউটসোর্সিং খাতের বৈদেশিক আয় সম্পূর্ণ আয়কর মুক্ত! আয়ের ওপর আড়াই শতাংশ (২.৫%) নগদ প্রণোদনা এবং ফ্রিল্যান্সার আইডি কার্ড পাওয়ার আইনি গাইড।",
      requiredDocuments: [
        "গত ৩-৬ মাসের অনলাইন বায়ার পেমেন্ট স্টেটমেন্ট (যেমন: Payoneer, Upwork বা ফাইভার রসিদ)",
        "জাতীয় পরিচয়পত্র (NID) এবং ব্যাংক অ্যাকাউন্ট বিবরণী",
        "বাংলাদেশ ফ্রিল্যান্সার ডেভেলপমেন্ট সোসাইটি (BFDS) বা বাংলাদেশ আইসিটি ডিভিশনের রিকমেন্ডেশন লেটার"
      ],
      steps: [
        "বাংলাদেশ সরকারের অফিসিয়াল পোর্টাল (freelancers.gov.bd) এ প্রবেশ করে ফ্রিল্যান্সার আইডি কার্ডের জন্য আবেদন করুন।",
        "আপনার বৈধ আন্তর্জাতিক আয়ের ব্যাংক বিবরণী আপলোড করে ভেরিফিকেশন সম্পন্ন করুন, যা আপনাকে আইনি ফ্রিল্যান্সার স্বীকৃতি দেবে।",
        "আউটসোর্সিং রেমিট্যান্স বৈধ ব্যাংকিং চ্যানেলে নিয়ে আসলে ব্যাংক স্বয়ংক্রিয়ভাবে ২.৫% নগদ সরকারি প্রণোদনা আপনার অ্যাকাউন্টে যোগ করে দেবে।",
        "আয়কর রেওয়াত বা ট্যাক্স এক্সেমপশন দাবি করার জন্য আয়কর অফিসে বাৎসরিক জিরো-রিটার্ন জমা দেওয়ার সময় রেমিট্যান্স সার্টিফিকেট সংযুক্ত করতে হবে।"
      ],
      icon: "🚀",
    }
  ];

  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.nameBangla.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.nameEnglish.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === "all") return matchesSearch;
    if (activeTab === "essential") return matchesSearch && ["e-gd", "nid", "birth-reg", "traffic-law", "cyber-law"].includes(service.id);
    if (activeTab === "legal") return matchesSearch && ["e-porcha", "e-tin", "consumer", "business-setup", "freelancer-tax"].includes(service.id);
    
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Search and Tabs Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="border-l-4 border-[#006A4E] pl-4 py-1">
          <p className="text-xs font-bold text-[#006A4E] mb-0.5">
            {lang === "bn" ? "আসসালামু আলাইকুম ও নমস্কার!" : "Assalamu Alaikum & Nomoshkar!"}
          </p>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#006A4E]" />
            {lang === "bn" ? "নাগরিক আইনি নির্দেশিকা ও সরকারি সেবা পোর্টাল" : "Smart Citizen Legal Directory & Gov Services"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {lang === "bn"
              ? "বাংলাদেশের গুরুত্বপূর্ণ নাগরিক আইন, ট্রাফিক আইন, সাইবার নিরাপত্তা, ব্যবসার বিধিমালা এবং কর রেয়াতের স্পষ্ট আইনি ব্যাখ্যা।"
              : "Clear explanation of land laws, cyber security, traffic rules, business regulations, and tax exemptions in Bangladesh."
            }
          </p>
        </div>

        {/* Search - only visible if not in glossary tab */}
        {activeTab !== "glossary" && (
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder={lang === "bn" ? "আইন বা সেবা খুঁজুন (যেমন: খতিয়ান, ট্রাফিক আইন, জিডি...)" : "Search laws or services (e.g. land deeds, traffic, GD...)"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-[#006A4E]/20 focus:border-[#006A4E] transition-all font-semibold"
            />
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 gap-1">
        <button
          onClick={() => setActiveTab("all")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "all"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {lang === "bn" ? "সকল আইনি নির্দেশিকা" : "All Legal Guides"}
        </button>
        <button
          onClick={() => setActiveTab("essential")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "essential"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {lang === "bn" ? "দৈনন্দিন সুরক্ষা (GD, ট্রাফিক জরিমানা, সাইবার সিকিউরিটি)" : "Daily Protection (e-GD, Traffic Fines, Cyber)"}
        </button>
        <button
          onClick={() => setActiveTab("legal")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "legal"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {lang === "bn" ? "ব্যবসা ও কর আইন (ট্রেড লাইসেন্স, খতিয়ান, ফ্রিল্যান্সার কর রেয়াত)" : "Business & Tax (Trade License, Land Records, Freelancer)"}
        </button>
        <button
          onClick={() => setActiveTab("glossary")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "glossary"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          {lang === "bn" ? "🔍 আইনি ও কর অভিধান (Legal Glossary)" : "🔍 Legal & Tax Glossary"}
        </button>
      </div>

      {activeTab === "glossary" ? (
        <LegalGlossary lang={lang} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col transition-all hover:border-slate-300"
              >
                {/* Header */}
                <div className="p-5 bg-slate-50/50 border-b border-slate-200 flex items-start gap-4">
                  <span className="text-3xl p-2 bg-white rounded-lg shadow-2xs border border-slate-150 shrink-0">
                    {service.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-black text-slate-800 truncate">
                      {lang === "bn" ? service.nameBangla : service.nameEnglish}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono tracking-wider">{service.nameEnglish}</p>
                  </div>
                  <a
                    href={service.url}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-black text-[#006A4E] hover:text-[#00523C] bg-emerald-50 hover:bg-emerald-100 py-1.5 px-3 rounded-lg transition-colors shrink-0"
                  >
                    {lang === "bn" ? "ওয়েবসাইট" : "Website"}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 space-y-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{service.description}</p>
                  </div>

                  {/* Documents Needed */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      {lang === "bn" ? "প্রয়োজনীয় কাগজপত্র ও আইনি তথ্যসমূহ" : "Required Documents & Information"}
                    </h4>
                    <ul className="grid grid-cols-1 gap-1.5">
                      {service.requiredDocuments.map((doc, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#006A4E] shrink-0 mt-0.5" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Step-by-Step */}
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                      {lang === "bn" ? "আইন ও আবেদন প্রক্রিয়ার স্পষ্ট ব্যাখ্যা" : "Step-by-Step Guideline Explanation"}
                    </h4>
                    <ol className="space-y-2">
                      {service.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-2.5 text-xs text-slate-600 leading-relaxed font-medium">
                          <span className="flex items-center justify-center w-5 h-5 bg-emerald-50 text-[#006A4E] font-bold rounded-full text-[10px] shrink-0 mt-0.5 border border-emerald-100">
                            {idx + 1}
                          </span>
                          <span className="flex-1">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-1 lg:col-span-2 py-12 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs text-slate-500 font-semibold">
                {lang === "bn" 
                  ? "আপনার অনুসন্ধানের সাথে মেলে এমন কোনো সেবা বা আইনি নির্দেশিকা পাওয়া যায়নি।" 
                  : "No matching services or legal guides found for your query."
                }
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
