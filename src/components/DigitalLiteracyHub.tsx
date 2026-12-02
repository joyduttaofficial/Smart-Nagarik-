import React, { useState } from "react";
import { 
  BookOpen, 
  Tv, 
  Smartphone, 
  TrendingUp, 
  GraduationCap, 
  QrCode, 
  CreditCard, 
  ShieldCheck, 
  Play, 
  CheckCircle, 
  ChevronRight, 
  Sparkles, 
  HelpCircle, 
  ArrowRight,
  BookmarkCheck,
  Award,
  AlertCircle,
  Lightbulb,
  Clock
} from "lucide-react";

interface GuideStep {
  title: string;
  desc: string;
  mockScreen?: string;
}

interface LiteracyGuide {
  id: string;
  title: string;
  category: string;
  duration: string;
  difficulty: "সহজ" | "মধ্যম" | "উন্নত";
  steps: GuideStep[];
  videoPlaceholder: string;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export default function DigitalLiteracyHub() {
  const [activeSection, setActiveSection] = useState<"skills" | "ai-tech" | "quiz">("skills");
  const [selectedGuideId, setSelectedGuideId] = useState<string>("train-ticket");
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  
  // Interactive Simulator State
  const [simbKashPhone, setSimbKashPhone] = useState("");
  const [simbKashAmount, setSimbKashAmount] = useState("");
  const [simbKashPin, setSimbKashPin] = useState("");
  const [simbKashStep, setSimbKashStep] = useState(1);
  const [simSuccess, setSimSuccess] = useState(false);

  // Quiz State
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const guides: LiteracyGuide[] = [
    {
      id: "train-ticket",
      title: "অনলাইনে ট্রেনের টিকিট কাটা (Online Train Ticket Booking)",
      category: "ডিজিটাল জীবন দক্ষতা",
      duration: "৫ মিনিট",
      difficulty: "সহজ",
      videoPlaceholder: "রেলওয়ের বাংলাদেশ অফিশিয়াল পোর্টাল (eticket.railway.gov.bd) থেকে সহজ ৪টি ধাপে টিকিট কাটার ডেমো দেখুন।",
      steps: [
        {
          title: "১. অ্যাকাউন্ট রেজিস্ট্রেশন",
          desc: "বাংলাদেশ রেলওয়ের অফিশিয়াল ই-টিকিট ওয়েবসাইটে গিয়ে আপনার মোবাইল নম্বর, জাতীয় পরিচয়পত্র (NID) নম্বর ও জন্মতারিখ দিয়ে নতুন অ্যাকাউন্ট খুলুন বা লগইন করুন।",
          mockScreen: "eticket.railway.gov.bd - Registration Panel"
        },
        {
          title: "২. ট্রেনের তথ্য অনুসন্ধান",
          desc: "কোথা থেকে যাবেন (From Station), কোথায় পৌঁছাবেন (To Station), ভ্রমণের তারিখ ও কাঙ্ক্ষিত ট্রেনের এসি/নন-এসি সিট ক্যাটাগরি নির্বাচন করে অনুসন্ধান করুন।",
          mockScreen: "Search Results: Dhaka to Chittagong - Suborna Express"
        },
        {
          title: "৩. আসন বা সিট নির্বাচন",
          desc: "পছন্দের ট্রেনের কোচের নাম এবং খালি থাকা সিট ম্যাপ দেখে আপনার সিট সিলেক্ট করুন এবং 'Purchase' বাটনে চাপ দিন।",
          mockScreen: "Coach: SHOVON_CHAIR - Seat: 24, 25 selected"
        },
        {
          title: "৪. পেমেন্ট ও ই-টিকিট ডাউনলোড",
          desc: "বিকাশ, নগদ বা যেকোনো ডেবিট কার্ডের মাধ্যমে পেমেন্ট সম্পন্ন করুন। পেমেন্ট সম্পন্ন হওয়া মাত্র আপনার ইমেইলে ই-টিকিট চলে যাবে যা প্রিন্ট করে স্টেশনে নিয়ে যেতে হবে।",
          mockScreen: "Payment Gateways: bKash / Nagad / Visa"
        }
      ]
    },
    {
      id: "bkash-nagad",
      title: "নিরাপদে মোবাইল ব্যাংকিং লেনদেন (Safe MFS Guide)",
      category: "ডিজিটাল জীবন দক্ষতা",
      duration: "৪ মিনিট",
      difficulty: "সহজ",
      videoPlaceholder: "বিকাশ বা নগদ অ্যাপ দিয়ে পিন এবং ওটিপি শেয়ার না করে নিরাপদে ক্যাশ-আউট ও সেন্ড মানি করুন।",
      steps: [
        {
          title: "১. রিসিভার নম্বর ভেরিফিকেশন",
          desc: "লেনদেনের পূর্বে প্রাপকের মোবাইল নম্বরটি ভালো করে চেক করুন। ভুল নম্বর এড়াতে সবসময় নাম্বারের শেষ ৪ সংখ্যা পুনরায় মিলিয়ে নেওয়া উচিত।",
          mockScreen: "bKash Transfer - Number Input Field"
        },
        {
          title: "২. টাকা বা এমাউন্ট ইনপুট",
          desc: "আপনার কাঙ্ক্ষিত টাকার অংক উল্লেখ করুন এবং রেফারেন্সে প্রাসঙ্গিক কারণ লিখতে পারেন।",
          mockScreen: "Transfer Amount: 1500 BDT"
        },
        {
          title: "৩. পিন (PIN) গোপন রাখা",
          desc: "সবচেয়ে গুরুত্বপূর্ণ ধাপ। ফোনের স্ক্রিন আড়াল করে আপনার গোপন ৫ সংখ্যার পিন টাইপ করুন। মনে রাখবেন, বিকাশ বা ব্যাংক কখনোই ফোন করে পিন চায় না।",
          mockScreen: "MFS Gate: Enter 5 Digit Confidential PIN"
        },
        {
          title: "৪. কনফার্ম করতে ট্যাপ করে রাখুন",
          desc: "স্ক্রিনের নিচের দিকে ট্যাপ করে ধরে রাখুন। সফল ট্রানজেকশনের পর স্ক্রিনে আসা ট্রানজেকশন আইডি স্ক্রিনশট নিয়ে রাখুন।",
          mockScreen: "Transaction Successful! TrxID: 9K8X7L2"
        }
      ]
    },
    {
      id: "e-challan",
      title: "সরকারি ফি পরিশোধের ই-চালান পেমেন্ট (e-Challan)",
      category: "ডিজিটাল জীবন দক্ষতা",
      duration: "৬ মিনিট",
      difficulty: "মধ্যম",
      videoPlaceholder: "পাসপোর্ট ফি, পুলিশ ভেরিফিকেশন ফি বা যেকোনো সরকারি ট্যাক্স ই-চালান দিয়ে ঘরে বসে দিন।",
      steps: [
        {
          title: "১. ই-চালান ওয়েব পোর্টাল",
          desc: "echallan.gov.bd ওয়েবসাইটে প্রবেশ করে 'অনলাইন চালানের জন্য আবেদন' করুন। আপনি যে মন্ত্রণালয় বা সার্ভিসের ফি দিবেন তা ড্রপডাউন থেকে সিলেক্ট করুন।",
          mockScreen: "echallan.gov.bd - Ministry Select Grid"
        },
        {
          title: "২. জাতীয় তথ্য পূরণ",
          desc: "যার নামে চালানটি কাটা হবে তার নাম, জাতীয় পরিচয়পত্র (NID) নম্বর ও সচল মোবাইল নম্বর দিন। এটি আপনার ট্যাক্স ফাইলের প্রমাণ হিসেবেও ব্যবহৃত হবে।",
          mockScreen: "Challan Creator: Personal Details Input"
        },
        {
          title: "৩. চালান কোড নির্বাচন",
          desc: "ফি নির্ধারণ করার পর সঠিক চালান কোডটি (উৎস কর বা লাইসেন্স ফি) নিশ্চিত করুন যাতে টাকা সঠিক সরকারি কোষাগারে পৌঁছায়।",
          mockScreen: "E-Challan Code validation window"
        },
        {
          title: "৪. চালানের কপি সংগ্রহ",
          desc: "মোবাইল ব্যাংকিং বা ইন্টারনেট ব্যাংকিং ব্যবহার করে চালান ফি দিন এবং তাৎক্ষণিকভাবে জেনারেট হওয়া পিডিএফ চালান কপিটি প্রিন্ট করে জমা দিন।",
          mockScreen: "Challan PDF Generated - Government Receipt"
        }
      ]
    },
    {
      id: "qr-code",
      title: "কিউআর কোড (QR Code) স্ক্যানিং ও পেমেন্ট ব্যবহার",
      category: "ডিজিটাল জীবন দক্ষতা",
      duration: "৩ মিনিট",
      difficulty: "সহজ",
      videoPlaceholder: "দোকানের কাউন্টারে থাকা বাংলা কিউআর (Bangla QR) ব্যবহার করে সহজে এবং নিরাপদে কেনাকাটা করুন।",
      steps: [
        {
          title: "১. অ্যাপের ক্যামেরা খুলুন",
          desc: "আপনার বিকাশ, নগদ বা যেকোনো ব্যাংক অ্যাপ ওপেন করে হোম স্ক্রিনের 'Scan QR' বোতামে চাপ দিন এবং মোবাইলের ক্যামেরা অন করুন।",
          mockScreen: "MFS Camera viewfinder targeting QR grid"
        },
        {
          title: "২. বাংলা কিউআর স্ক্যান",
          desc: "দোকানের ঝুলানো কিউআর কোডের সামনে ক্যামেরাটি ধরুন। কোডটি স্ক্যান হওয়া মাত্রই স্বয়ংক্রিয়ভাবে দোকানের অফিশিয়াল নাম স্ক্রিনে চলে আসবে।",
          mockScreen: "Scan Found: 'M/S Bhai Bhai Store' Verified"
        },
        {
          title: "৩. সঠিক বিল টাইপ করুন",
          desc: "দোকানদার কর্তৃক নির্ধারিত বিলের পরিমাণটি টাইপ করে মিলিয়ে নিন এবং পিন দিয়ে লেনদেন সম্পন্ন করুন।",
          mockScreen: "Confirm Bill: 240 BDT"
        }
      ]
    }
  ];

  const aiCourses = [
    {
      title: "🤖 দৈনন্দিন কাজে এআই এর সহজ ব্যবহার",
      desc: "বাংলাদেশী সাধারণ নাগরিকদের জন্য চ্যাটবট বা এআই ব্যবহার করে দলিল লেখা, ইমেইল পাঠানো এবং ঘরে বসে পড়াশোনা করার পদ্ধতি।",
      highlights: [
        "স্মার্ট নাগরিক প্ল্যাটফর্মের সাহায্যে যেকোনো দরখাস্ত বা নোটিশের খসড়া তৈরি",
        "ভাষা শিক্ষা ও গণিত সমাধানে এআই কে পার্সোনাল শিক্ষক হিসেবে ব্যবহার করা",
        "কৃষিকাজ বা বাজারের মূল্য নির্ধারণে এআই এর পরামর্শ নেওয়া"
      ]
    },
    {
      title: "🌐 নিরাপদ ইন্টারনেট ব্যবহারের সুবর্ণ নিয়ম",
      desc: "অনলাইনে নিরাপদ ও সুরক্ষিত থাকার জন্য সাধারণ সাইবার হাইজিন প্র্যাকটিসসমূহ যা সবার জানা আবশ্যক।",
      highlights: [
        "প্রতিটি সোশ্যাল মিডিয়া ও ব্যাংক অ্যাকাউন্টে আলাদা কঠিন পাসওয়ার্ড রাখা",
        "অজানা ব্যক্তি থেকে আসা হোয়াটসঅ্যাপ বা মেসেঞ্জার লিংক ক্লিক না করা",
        "পাবলিক ওয়াইফাই ব্যবহারের সময় সংবেদনশীল লেনদেন এড়ানো"
      ]
    },
    {
      title: "🔒 ডাটা প্রাইভেসি ও ব্যক্তিগত সুরক্ষা",
      desc: "আপনার মোবাইল ফোন এবং ব্যক্তিগত ছবি ও তথ্যের গোপনীয়তা অনলাইনে কীভাবে সুনিশ্চিত করবেন।",
      highlights: [
        "মোবাইলের টু-ফ্যাক্টর অথেনটিকেশন (2FA) চালু রাখা",
        "যেকোনো অ্যাপ ইনস্টল করার সময় অপ্রয়োজনীয় গ্যালারি ও কন্টাক্ট পারমিশন রিজেক্ট করা",
        "ব্যক্তিগত ডাটা বা ছবি সোশ্যাল মিডিয়ায় সবসময় পাবলিকলি শেয়ার না করা"
      ]
    }
  ];

  const quizQuestions: QuizQuestion[] = [
    {
      id: 1,
      question: "আপনার মোবাইলে আসা বিকাশ/নগদের ওয়ান-টাইম পাসওয়ার্ড (OTP) কেউ চাইলে আপনি কী করবেন?",
      options: [
        "পরিবারের সদস্যদের সাথে শেয়ার করব",
        "বিকাশ কাস্টমার কেয়ারের কর্মকর্তা দাবি করলে দেব",
        "কখনোই কারও সাথে কোনো পরিস্থিতিতেই ওটিপি বা পিন শেয়ার করব না",
        "জরুরি প্রাইজমানি পাওয়ার জন্য দেব"
      ],
      answerIndex: 2,
      explanation: "বিকাশ, নগদ, রকেট বা যেকোনো ব্যাংক কখনো আপনার ওটিপি (OTP) বা পিন (PIN) ফোন করে জানতে চাইবে না। এটি সম্পূর্ণ ব্যক্তিগত এবং গোপনীয়।"
    },
    {
      id: 2,
      question: "অনলাইনে কোনো ওয়েবসাইট ফিশিং বা ভুয়া কিনা তা কীভাবে বুঝবেন?",
      options: [
        "সেটির ডোমেইনের বানান সূক্ষ্মভাবে পরিবর্তন করা থাকবে (যেমন bkash এর বদলে bkaash)",
        "পেজের ডিজাইন আসল সাইটের মতোই হুবহু দেখা যাবে",
        "তাড়াহুড়ো করে পিন বা ওটিপি চাইবে",
        "উপরের সবগুলোই ভুয়া সাইটের লক্ষণ"
      ],
      answerIndex: 3,
      explanation: "ভুয়া ওয়েবসাইটগুলো একদম আসলের মতো দেখতে হলেও তাদের লিংকের বানান ভুল থাকে এবং তারা তড়িৎ গতিতে আপনার পাসওয়ার্ড বা কার্ড নম্বর হাতিয়ে নেওয়ার কৌশল ব্যবহার করে।"
    },
    {
      id: 3,
      question: "টু-ফ্যাক্টর অথেনটিকেশন (2FA) চালু থাকলে আপনার লাভ কী?",
      options: [
        "মোবাইল চার্জ বেশি থাকবে",
        "কেউ আপনার পাসওয়ার্ড জানলেও ওটিপি ছাড়া আপনার অ্যাকাউন্টে হ্যাক করতে পারবে না",
        "ইন্টারনেট স্পিড বাড়বে",
        "এটি অ্যাকাউন্ট খোলার একটি সাধারণ নিয়ম মাত্র"
      ],
      answerIndex: 1,
      explanation: "টু-ফ্যাক্টর অথেনটিকেশন সিকিউরিটির দ্বিতীয় স্তর যোগ করে। পাসওয়ার্ড জেনে গেলেও আপনার কাছে আসা ওটিপি ছাড়া হ্যাকার হ্যাক করতে ব্যর্থ হবে।"
    }
  ];

  const selectedGuide = guides.find(g => g.id === selectedGuideId) || guides[0];

  const handleSelectOption = (index: number) => {
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === quizQuestions[currentQuizIndex].answerIndex) {
      setQuizScore(quizScore + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizFinished(false);
    setShowExplanation(false);
  };

  const handleSimulatebKash = (e: React.FormEvent) => {
    e.preventDefault();
    if (simbKashStep === 1) {
      if (!simbKashPhone || simbKashPhone.length < 11) {
        alert("দয়া করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।");
        return;
      }
      setSimbKashStep(2);
    } else if (simbKashStep === 2) {
      if (!simbKashAmount || isNaN(Number(simbKashAmount))) {
        alert("সঠিক টাকার অংক লিখুন।");
        return;
      }
      setSimbKashStep(3);
    } else if (simbKashStep === 3) {
      if (!simbKashPin) {
        alert("পিন টাইপ করুন।");
        return;
      }
      setSimbKashStep(4);
      setSimSuccess(true);
    }
  };

  const resetbKashSim = () => {
    setSimbKashPhone("");
    setSimbKashAmount("");
    setSimbKashPin("");
    setSimbKashStep(1);
    setSimSuccess(false);
  };

  return (
    <div className="space-y-8 py-2 animate-fade-in text-left">
      {/* Visual Header Grid Banner */}
      <div className="bg-gradient-to-r from-teal-700 to-[#006A4E] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-emerald-500/20">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20 text-xs font-semibold backdrop-blur-xs">
            <GraduationCap className="w-4 h-4 text-emerald-100" />
            <span>আসসালামু আলাইকুম ও নমস্কার! · স্মার্ট নাগরিক সচেতনতা উইং</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            🎓 ডিজিটাল লিটারেসি ও এআই হাব
          </h2>
          <p className="text-sm text-emerald-100 leading-relaxed">
            অনলাইনে টিকিট কাটা, কিউআর কোড পেমেন্ট বা মোবাইল ব্যাংকিং চালানো নিয়ে চিন্তিত? এখানে একদম সহজ বাংলায় ইন্টারেক্টিভ গাইড এবং কুইজের মাধ্যমে ডিজিটাল দক্ষতা অর্জন করুন।
          </p>
        </div>
        <div className="shrink-0 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm hidden md:block">
          <BookOpen className="w-16 h-16 text-white animate-pulse" />
        </div>
      </div>

      {/* Primary Section Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-0.5">
        <button
          onClick={() => {
            setActiveSection("skills");
            setSelectedGuideId("train-ticket");
            setActiveStepIndex(0);
          }}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeSection === "skills"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          📱 ডিজিটাল জীবন দক্ষতা (Step-by-Step)
        </button>
        <button
          onClick={() => setActiveSection("ai-tech")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeSection === "ai-tech"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🤖 এআই ও নিরাপদ ইন্টারনেট কোর্স
        </button>
        <button
          onClick={() => {
            setActiveSection("quiz");
            resetQuiz();
          }}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeSection === "quiz"
              ? "border-[#006A4E] text-[#006A4E]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🏆 স্মার্ট সিটিজেন কুইজ টেস্ট
        </button>
      </div>

      {/* SECTION 1: DIGITAL SKILLS STEP-BY-STEP */}
      {activeSection === "skills" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Guide Selection (Span 4) */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-5 shadow-3xs space-y-3">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100">ডিজিটাল দক্ষতা মডিউল সিলেক্ট করুন:</h4>
            <div className="space-y-2">
              {guides.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGuideId(g.id);
                    setActiveStepIndex(0);
                  }}
                  className={`w-full p-3.5 text-left rounded-2xl border transition-all cursor-pointer flex justify-between items-center group ${
                    selectedGuideId === g.id
                      ? "bg-emerald-50/50 border-emerald-200 text-[#006A4E] shadow-3xs"
                      : "border-slate-100 hover:border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <div className="space-y-1">
                    <p className="text-xs font-black">{g.title}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        g.difficulty === "সহজ" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100"
                      }`}>{g.difficulty}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{g.duration} কোর্স</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>

            {/* MFS Interactive Simulator Trigger */}
            <div className="pt-4 border-t border-slate-100 text-left space-y-3">
              <h4 className="text-xs font-black text-slate-800">🛠️ ইন্টারেক্টিভ সিমুলেটর প্র্যাকটিস</h4>
              <p className="text-[10px] text-slate-400">নিচে বিকাশ সেন্ড মানির নকল স্ক্রিনে ভুল করার ভয় ছাড়াই প্র্যাকটিস করুন:</p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5 relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <span className="text-[10px] font-black text-pink-700 bg-pink-50 px-2 py-0.5 rounded-md border border-pink-100">bKash Mock Simulator</span>
                  {simbKashStep > 1 && (
                    <button onClick={resetbKashSim} className="text-[9px] font-bold text-slate-400 hover:text-[#006A4E] cursor-pointer">রিসেট</button>
                  )}
                </div>

                {!simSuccess ? (
                  <form onSubmit={handleSimulatebKash} className="space-y-3">
                    {simbKashStep === 1 && (
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-700">১. প্রাপকের নম্বর দিন (Send Money)</label>
                        <input
                          type="text"
                          maxLength={11}
                          placeholder="যেমন: ০১xxxxxxxxx"
                          value={simbKashPhone}
                          onChange={(e) => setSimbKashPhone(e.target.value)}
                          className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden font-mono"
                          required
                        />
                        <button type="submit" className="w-full py-1.5 bg-pink-600 text-white text-[10px] font-bold rounded-lg cursor-pointer">পরবর্তী ধাপ →</button>
                      </div>
                    )}

                    {simbKashStep === 2 && (
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-700">২. টাকার পরিমাণ উল্লেখ করুন (Amount)</label>
                        <div className="text-[11px] font-bold text-slate-600 bg-white p-1.5 rounded border border-slate-100">প্রাপক: {simbKashPhone}</div>
                        <input
                          type="number"
                          placeholder="টাকা (যেমন: ৫০০)"
                          value={simbKashAmount}
                          onChange={(e) => setSimbKashAmount(e.target.value)}
                          className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden"
                          required
                        />
                        <button type="submit" className="w-full py-1.5 bg-pink-600 text-white text-[10px] font-bold rounded-lg cursor-pointer">পরবর্তী ধাপ →</button>
                      </div>
                    )}

                    {simbKashStep === 3 && (
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-700">৩. আপনার গোপন ৫ সংখ্যার পিন দিন (PIN)</label>
                        <div className="text-[10px] font-bold text-slate-600 bg-white p-1.5 rounded border border-slate-100 flex justify-between">
                          <span>প্রাপক: {simbKashPhone}</span>
                          <span>পরিমাণ: ৳{simbKashAmount}</span>
                        </div>
                        <input
                          type="password"
                          maxLength={5}
                          placeholder="পিন (যেমন: ১২৩৪৫)"
                          value={simbKashPin}
                          onChange={(e) => setSimbKashPin(e.target.value)}
                          className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden font-mono text-center tracking-widest"
                          required
                        />
                        <button type="submit" className="w-full py-1.5 bg-pink-600 text-white text-[10px] font-bold rounded-lg cursor-pointer">লেনদেন সম্পন্ন করুন</button>
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="text-center py-2 space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto animate-bounce" />
                    <p className="text-[11px] font-black text-emerald-700">অভিনন্দন! ডেমো ট্রানজেকশন সফল হয়েছে।</p>
                    <p className="text-[9px] text-slate-500">আপনি নিরাপদে ও সফলভাবে ইন্টারেক্টিভ সিমুলেশনে টাকা পাঠানো প্র্যাকটিস করেছেন।</p>
                    <button onClick={resetbKashSim} className="px-3 py-1 bg-white border border-slate-200 text-slate-700 text-[10px] font-bold rounded-md cursor-pointer">আবার চেষ্টা করুন</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Step Visualization & Walkthrough (Span 8) */}
          <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-6 shadow-3xs space-y-6">
            
            {/* Guide Title Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[9px] font-black tracking-widest text-[#006A4E] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase">
                  {selectedGuide.category}
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-800 pt-1">{selectedGuide.title}</h3>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold shrink-0">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>সময়: {selectedGuide.duration}</span>
              </div>
            </div>

            {/* Simulated interactive video player thumbnail */}
            <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-3 relative overflow-hidden min-h-[160px] group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-1"></div>
              
              {/* Fake video background accent */}
              <div className="absolute inset-0 bg-teal-900/10 opacity-30 group-hover:scale-105 transition-transform duration-500"></div>

              <div className="w-12 h-12 rounded-full bg-[#006A4E] text-white flex items-center justify-center relative z-10 shadow-lg cursor-pointer hover:scale-110 transition-transform">
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </div>
              <div className="space-y-1 relative z-10 max-w-md">
                <p className="text-xs font-black">{selectedGuide.title} (ভিডিও ডেমো)</p>
                <p className="text-[10px] text-slate-300 leading-normal">{selectedGuide.videoPlaceholder}</p>
              </div>
            </div>

            {/* Steps Walkthrough Progression Grid */}
            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-700">ধাপে ধাপে টেক্সট গাইডলাইন (Steps Walkthrough)</span>
                <span className="text-[10px] text-slate-400 font-black">ধাপ {activeStepIndex + 1} / {selectedGuide.steps.length}</span>
              </div>

              {/* Steps Progress bar indicators */}
              <div className="grid grid-cols-4 gap-1.5">
                {selectedGuide.steps.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveStepIndex(idx)}
                    className={`h-1.5 rounded-full cursor-pointer transition-all ${
                      idx <= activeStepIndex ? "bg-[#006A4E]" : "bg-slate-100"
                    }`}
                  ></button>
                ))}
              </div>

              {/* Active Step Content layout */}
              <div className="border border-slate-150 rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start bg-slate-50/20">
                
                {/* Visual Fake Mobile Screen Mockup */}
                <div className="w-full md:w-56 bg-slate-900 text-white rounded-xl p-3.5 border border-slate-800 text-left space-y-2 shrink-0">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-1 text-[8px] font-mono text-slate-500">
                    <span>SMART CIVIC</span>
                    <span>12:00 PM</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 min-h-[90px] flex items-center justify-center text-center">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold leading-tight">
                      {selectedGuide.steps[activeStepIndex].mockScreen}
                    </span>
                  </div>
                </div>

                {/* Step Text Explanation */}
                <div className="space-y-3 text-left flex-1">
                  <div className="inline-flex items-center gap-1 bg-[#006A4E]/10 text-[#006A4E] px-2.5 py-0.5 rounded-md text-[10px] font-bold border border-emerald-100">
                    অ্যাক্টিভ ধাপ {activeStepIndex + 1}
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-800">
                    {selectedGuide.steps[activeStepIndex].title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedGuide.steps[activeStepIndex].desc}
                  </p>
                </div>
              </div>

              {/* Navigation controls within steps */}
              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                  disabled={activeStepIndex === 0}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  পূর্ববর্তী ধাপ
                </button>

                {activeStepIndex < selectedGuide.steps.length - 1 ? (
                  <button
                    onClick={() => setActiveStepIndex(activeStepIndex + 1)}
                    className="px-5 py-2 bg-[#006A4E] hover:bg-[#00523C] text-white text-xs font-black rounded-xl transition-colors cursor-pointer"
                  >
                    পরবর্তী ধাপ
                  </button>
                ) : (
                  <div className="text-emerald-700 text-xs font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    মডিউল সম্পন্ন হয়েছে!
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SECTION 2: AI & TECH SECURITY COURSES */}
      {activeSection === "ai-tech" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {aiCourses.map((course, idx) => (
            <div key={idx} className="bg-white border border-slate-100 rounded-3xl p-5 shadow-3xs flex flex-col justify-between hover:border-[#006A4E]/30 transition-all group">
              <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 border-b border-slate-150 pb-2.5 group-hover:text-[#006A4E] transition-colors">{course.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{course.desc}</p>
                
                <div className="space-y-2 pt-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-wide">লার্নিং হাইলাইটস:</p>
                  {course.highlights.map((h, hidx) => (
                    <div key={hidx} className="flex items-start gap-1.5 text-xs text-slate-600 leading-normal">
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase">Self-Paced Course</span>
                <span className="text-xs font-bold text-slate-400">৪ মিনিট রিড</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: QUIZ TEST */}
      {activeSection === "quiz" && (
        <div className="bg-white border border-slate-150 rounded-3xl p-6 sm:p-8 shadow-3xs max-w-2xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-1.5 border-b border-slate-100 pb-4">
            <h3 className="text-base font-black text-slate-800 flex items-center justify-center gap-1.5">
              🏆 ডিজিটাল লিটারেসি ও নিরাপত্তা কুইজ টেস্ট
            </h3>
            <p className="text-xs text-slate-400">নিরাপদ ইন্টারনেট ও ডিজিটাল ব্যাংকিং বিষয়ে আপনার সচেতনতা যাচাই করুন</p>
          </div>

          {!quizFinished ? (
            <div className="space-y-6">
              {/* Question progress and question text */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-black text-slate-500">
                  <span>প্রশ্ন {currentQuizIndex + 1} / {quizQuestions.length}</span>
                  <span>স্কোর: {quizScore}</span>
                </div>
                <h4 className="text-xs sm:text-sm font-black text-slate-800 leading-relaxed">
                  {quizQuestions[currentQuizIndex].question}
                </h4>
              </div>

              {/* Options list */}
              <div className="grid grid-cols-1 gap-2.5">
                {quizQuestions[currentQuizIndex].options.map((opt, oIdx) => {
                  const isCorrect = oIdx === quizQuestions[currentQuizIndex].answerIndex;
                  const isSelected = oIdx === selectedOption;

                  let optStyle = "border-slate-200 hover:border-slate-300 hover:bg-slate-50";
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      optStyle = "bg-emerald-50 border-emerald-300 text-emerald-800";
                    } else if (isSelected) {
                      optStyle = "bg-rose-50 border-rose-300 text-rose-800";
                    } else {
                      optStyle = "opacity-60 border-slate-200";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      disabled={selectedOption !== null}
                      onClick={() => handleSelectOption(oIdx)}
                      className={`p-3.5 text-xs text-left rounded-2xl border font-bold cursor-pointer transition-all ${optStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Explanation section if answered */}
              {showExplanation && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 animate-fade-in text-left">
                  <div className="flex items-center gap-1.5 text-slate-800 font-black text-xs">
                    <Lightbulb className="w-4 h-4 text-emerald-600" />
                    <span>কেন এই নিয়মটি জরুরি?</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {quizQuestions[currentQuizIndex].explanation}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleNextQuestion}
                      className="px-5 py-2 bg-[#006A4E] hover:bg-[#00523C] text-white text-xs font-black rounded-xl cursor-pointer flex items-center gap-1"
                    >
                      {currentQuizIndex < quizQuestions.length - 1 ? "পরবর্তী প্রশ্ন" : "ফলাফল দেখুন"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Quiz Completed Outcome Card */
            <div className="text-center space-y-5 py-6">
              <div className="w-16 h-16 bg-emerald-50 text-[#006A4E] rounded-full flex items-center justify-center mx-auto border-2 border-emerald-200 shadow-xs">
                <Award className="w-8 h-8 animate-bounce" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-800">কুইজ টেস্ট সম্পন্ন হয়েছে!</h3>
                <p className="text-xs text-slate-500">
                  আপনার অর্জিত স্কোর: <span className="text-[#006A4E] font-black">{quizScore}</span> জনের মধ্যে <span className="font-bold">{quizQuestions.length}</span>
                </p>
              </div>

              {/* Progress summary banner */}
              <div className="p-4 bg-slate-50 border border-slate-250 rounded-2xl max-w-sm mx-auto">
                {quizScore === quizQuestions.length ? (
                  <p className="text-xs font-bold text-emerald-800">🎉 দুর্দান্ত! আপনি একজন সচেতন ও স্মার্ট নাগরিক। অনলাইনে আপনার নিরাপত্তা অনেক মজবুত।</p>
                ) : (
                  <p className="text-xs font-bold text-amber-800">💡 ভালো চেষ্টা! ডিজিটাল ট্রানজেকশনে নিজেকে শতভাগ নিরাপদ করতে গাইডলাইনগুলো আবার রিভিউ করুন।</p>
                )}
              </div>

              <button
                onClick={resetQuiz}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-black rounded-xl shadow-md cursor-pointer transition-colors"
              >
                আবার কুইজ দিন
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
