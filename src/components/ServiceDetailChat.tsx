import React, { useState, useRef, useEffect } from "react";
import { 
  Send, 
  Mic, 
  MicOff, 
  FileText, 
  Phone, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles, 
  HelpCircle,
  Clock,
  ArrowLeft,
  ChevronRight,
  RefreshCw,
  Info
} from "lucide-react";
import { Message, ChatHistoryItem } from "../types";
import { postApiJson } from "../lib/apiClient";

interface ServiceDetailChatProps {
  serviceId: string;
  onBack: () => void;
}

export default function ServiceDetailChat({ serviceId, onBack }: ServiceDetailChatProps) {
  // Translate serviceId into titles & content
  const getServiceMetadata = () => {
    switch (serviceId) {
      case "guides":
        return {
          title: "নাগরিক ও সরকারি সেবা",
          subtitle: "Civic & Govt Services AI Assistant",
          bgGradient: "from-emerald-700 to-[#006A4E]",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি আপনার **নাগরিক ও সরকারি সেবা এআই অ্যাসিস্ট্যান্ট**। এনআইডি সংশোধন, পাসপোর্ট আবেদন, ই-মিউটেশন বা উত্তরাধিকার সনদপত্র প্রাপ্তি সংক্রান্ত যেকোনো আইনি জটিলতার দ্রুত সমাধান ও দিকনির্দেশনা দিতে আমি প্রস্তুত। কোন সেবাটি নিয়ে জানতে চান?",
          chips: [
            { id: "docs", label: "📄 প্রয়োজনীয় কাগজপত্র", text: "পাসপোর্ট ও এনআইডি আবেদনের জন্য কী কী কাগজপত্র এবং প্রমাণপত্র লাগবে?" },
            { id: "apply", label: "🚀 অনলাইনে আবেদন করুন", text: "আমি কীভাবে সরকারি ই-সেবা পোর্টালে সরাসরি আবেদন করব? লিংকটি দিন।" },
            { id: "call", label: "📞 হেল্পলাইন কল করুন", text: "জাতীয় জরুরি তথ্য সেবা ৩৩৩ বা অন্যান্য জরুরি যোগাযোগের নম্বরগুলো কী?" },
            { id: "fees", label: "💰 সরকারি ফি ও চার্জ", text: "নতুন পাসপোর্ট ও জন্ম নিবন্ধনের সরকারি ফি ও ব্যাংক জমার নিয়ম কী?" },
            { id: "track", label: "⏱️ আবেদন ট্র্যাক করুন", text: "অনলাইন আবেদনের বর্তমান স্ট্যাটাস কীভাবে চেক বা ট্র্যাক করব?" }
          ]
        };
      case "tax":
        return {
          title: "ব্যবসা, ট্যাক্স ও ভ্যাট",
          subtitle: "Business & Tax AI Assistant",
          bgGradient: "from-[#006A4E] to-emerald-800",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি আপনার **বিজনেস ও ট্যাক্স এআই গাইড**। নতুন ব্যবসার ই-টিন (e-TIN), ট্রেড লাইসেন্স আবেদন, লিমিটেড কোম্পানির RJSC রেজিস্ট্রেশন পদ্ধতি অথবা আপনার বার্ষিক আয়ের উপর কর হিসাব করতে আমি সাহায্য করব। যেকোনো প্রশ্ন করুন!",
          chips: [
            { id: "docs", label: "📄 প্রয়োজনীয় কাগজপত্র", text: "ট্রেড লাইসেন্স এবং ই-টিআইএন করতে কী কী সঠিক ডকুমেন্টস প্রয়োজন?" },
            { id: "apply", label: "🚀 অনলাইনে আবেদন করুন", text: "RJSC লিমিটেড কোম্পানি এবং ভ্যাট (BIN) নিবন্ধনের সরাসরি লিংক ও পদ্ধতি কী?" },
            { id: "call", label: "📞 হেল্পলাইন কল করুন", text: "জাতীয় রাজস্ব বোর্ড (NBR) ট্যাক্স হেল্পডেস্কের হেল্পলাইন নম্বর কত?" },
            { id: "fees", label: "💰 সরকারি ফি ও চার্জ", text: "ট্রেড লাইসেন্স এবং কোম্পানি রেজিস্ট্রেশনের সরকারি ফি ও ফি জমার নিয়ম কী?" },
            { id: "track", label: "⏱️ ই-রিটার্ন ট্র্যাক", text: "অনলাইন আয়কর ই-রিটার্ন সাবমিট করার পর প্রাপ্তি স্বীকারপত্র কীভাবে ডাউনলোড করব?" }
          ]
        };
      case "health":
        return {
          title: "স্মার্ট হেলথ ও এসওএস",
          subtitle: "Smart Health & SOS Assistant",
          bgGradient: "from-rose-700 to-red-800",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি আপনার **স্মার্ট হেলথ ও এসওএস এআই সহায়ক**। সরকারি হাসপাতাল ডিরেক্টরি, সকালের ওপিডি আউটডোর টিকেট বুকিং এবং সরকারি ডিসপেনসারি থেকে সম্পূর্ণ বিনামূল্যে ওপিডি ও জরুরি লাইফ-সেভিং ওষুধ সংগ্রহের আইনি নিয়ম নিয়ে আমি কাজ করি।",
          chips: [
            { id: "docs", label: "📄 প্রয়োজনীয় কাগজপত্র", text: "বিনামূল্যে সরকারি ওষুধ পেতে কী কী প্রেসক্রিপশন বা প্রুফ দেখাতে হয়?" },
            { id: "apply", label: "🚀 ওপিডি টিকিট বুকিং", text: "সরকারি হাসপাতালের আউটডোরে অনলাইনে টিকিট বুকিং করার লিংক ও নিয়ম কী?" },
            { id: "call", label: "📞 ডাক্তার হেল্পলাইন", text: "সরকারি স্বাস্থ্য বাতায়ন ১৬২৬৩ ডিরেক্টরি এবং অন্যান্য হেল্পলাইন নম্বরগুলো কী?" },
            { id: "fees", label: "💰 সরকারি ফি ও চার্জ", text: "সরকারি হাসপাতালের ইনডোর সিট ভাড়া ও অপারেশন টেস্টের সরকারি ফি কত?" },
            { id: "track", label: "⏱️ মেডিকেল রিপোর্ট ট্র্যাকিং", text: "সরকারি ল্যাব টেস্টের মেডিকেল রিপোর্ট অনলাইন থেকে ডাউনলোডের লিংক দিন।" }
          ]
        };
      case "cyber":
        return {
          title: "সাইবার সিকিউরিটি শিল্ড",
          subtitle: "Cyber Security Shield AI",
          bgGradient: "from-slate-800 to-[#006A4E]",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি **সাইবার নিরাপত্তা শিল্ড এআই**। বিকাশ/নগদ ভুয়া কল, ফেসবুক আইডি হ্যাকিং, ব্ল্যাকমেইল বা সন্দেহজনক মেসেজ লিংক যাচাই করতে আমি কাজ করি। আপনাকে কোনো স্ক্যামার কল করেছে? এখনই রিপোর্ট জেনারেট করুন।",
          chips: [
            { id: "docs", label: "📄 সাইবার আইনের ধারা", text: "অনলাইনে হ্যাকিং বা ব্ল্যাকমেইলের শিকার হলে ডিজিটাল নিরাপত্তা আইনের কোন ধারায় মামলা করা যায়?" },
            { id: "apply", label: "🚀 সাইবার ডায়েরি করুন", text: "থানায় বা সাইবার সেলে জিডি (GD) করার জন্য একটি লিখিত ফর্ম্যাট বা দরখাস্ত তৈরি করে দিন।" },
            { id: "call", label: "📞 সাইবার হেল্পলাইন", text: "সাইবার ক্রাইম ইনভেস্টিগেশন ডিভিশন বা পুলিশের সাইবার হেল্পলাইন নম্বরগুলো দিন।" },
            { id: "fees", label: "💰 সাইবার সেবা ফি", text: "সরকারি সাইবার পুলিশ হেল্পডেস্কে অভিযোগ জানানোর সরকারি খরচ বা ফি কেমন?" },
            { id: "track", label: "⏱️ জিডি স্ট্যাটাস ট্র্যাকিং", text: "অনলাইনে করা সাধারণ ডায়েরি (GD) স্ট্যাটাস ট্র্যাক করার উপায় ও লিংক কী?" }
          ]
        };
      case "agri":
        return {
          title: "কৃষি ও এসএমই হাব",
          subtitle: "Agri & SME Hub AI Guide",
          bgGradient: "from-emerald-800 to-teal-800",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি **কৃষি ও ক্ষুদ্র উদ্যোক্তা এআই অ্যাসিস্ট্যান্ট**। ফসলের রোগ নিরাময়, সার প্রয়োগের সঠিক অনুপাত, ট্রেড লাইসেন্স গ্রহণ অথবা পাইকারি কৃষি বাজার দরের সর্বশেষ হিসাব পেতে যেকোনো প্রশ্ন জিজ্ঞেস করুন।",
          chips: [
            { id: "docs", label: "📄 প্রয়োজনীয় কাগজপত্র", text: "কৃষি ঋণ এবং ক্ষুদ্র উদ্যোক্তা ঋণের আবেদনের জন্য ব্যাংক কী কী কাগজপত্র চায়?" },
            { id: "apply", label: "🚀 অনলাইন বীজ ও সার লাইসেন্স", text: "কৃষি সম্প্রসারণ অধিদপ্তরের বীজ বা ডিলার লাইসেন্স আবেদনের সরকারি লিংক দিন।" },
            { id: "call", label: "📞 কৃষি হেল্পলাইন", text: "সরকারি কৃষি তথ্য সার্ভিস ১৬১২৩ বা অন্যান্য কৃষি কল সেন্টার নম্বর কী?" },
            { id: "fees", label: "💰 কৃষি লোন সুদের হার", text: "ক্ষুদ্র ও মাঝারি কুটির শিল্পের (SME) জন্য সরকারি প্রণোদনা ঋণের সুদের হার কত?" },
            { id: "track", label: "⏱️ সার ডিস্ট্রিবিউশন ট্র্যাকিং", text: "সরকারি ভর্তুকির সারের সঠিক দাম ও ডিলার তালিকা জানার উপায় দিন।" }
          ]
        };
      case "document":
        return {
          title: "চুক্তিপত্র ও দলিল অ্যানালাইজার",
          subtitle: "Document Analyzer AI Specialist",
          bgGradient: "from-violet-800 to-indigo-900",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি আপনার **স্মার্ট দলিল ও চুক্তিপত্র অ্যানালাইজার এআই**। বাসা ভাড়া চুক্তি, ফ্ল্যাট ক্রয়ের বায়নানামা, অথবা চাকরির জয়েনিং লেটারে কোনো হিডেন ফাঁদ বা ক্ষতিকর আইনি ধারা আছে কিনা তা বিশ্লেষণ করতে সাহায্য করব।",
          chips: [
            { id: "docs", label: "📄 স্ট্যান্ডার্ড দলিল ফর্ম্যাট", text: "একটি আদর্শ বাসা ভাড়া বা সাবলেট চুক্তিপত্রের স্ট্যান্ডার্ড খসড়া প্রস্তুত করে দিন।" },
            { id: "apply", label: "🚀 ই-রেজিস্ট্রেশন লিংক", text: "অনলাইনে দলিল রেজিস্ট্রেশন এবং সাব-রেজিস্ট্রার অফিসের ই-সেবা পোর্টাল লিংক দিন।" },
            { id: "call", label: "📞 ভূমি সেবা হেল্পলাইন", text: "সরকারি ভূমি তথ্য ও সেবা হেল্পলাইন ১৬১২২ নম্বর এবং ল্যান্ড জোনিং তথ্য দিন।" },
            { id: "fees", label: "💰 দলিল রেজিস্ট্রেশন ফি", text: "ফ্ল্যাট বা জমি হেবা (দানপত্র) দলিল রেজিস্ট্রেশনের মোট সরকারি খরচ ও স্ট্যাম্প শুল্ক কত?" },
            { id: "track", label: "⏱️ নামজারি ট্র্যাকিং", text: "ই-নামজারি (e-Mutation) আবেদনের বর্তমান স্ট্যাটাস অনলাইন থেকে ট্র্যাক করার লিংক কী?" }
          ]
        };
      default:
        return {
          title: "স্মার্ট নাগরিক এআই সহকারী",
          subtitle: "Smart Nagorik Core AI",
          bgGradient: "from-[#006A4E] to-emerald-900",
          initialMsg: "আসসালামু আলাইকুম ও নমস্কার! আমি আপনার সাধারণ স্মার্ট নাগরিক এআই সহকারী। যেকোনো প্রশ্ন করতে পারেন।",
          chips: [
            { id: "docs", label: "📄 প্রয়োজনীয় কাগজপত্র", text: "এই সেবার জন্য কী কী ডকুমেন্টস লাগবে?" },
            { id: "apply", label: "🚀 অনলাইন পোর্টাল", text: "সরাসরি আবেদন পোর্টাল লিংক কী?" },
            { id: "call", label: "📞 হেল্পলাইন", text: "সরকারি হেল্পলাইন নম্বর কত?" }
          ]
        };
    }
  };

  const metadata = getServiceMetadata();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-srv",
      role: "model",
      content: metadata.initialMsg,
      timestamp: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "bn-BD";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError("");
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      if (speechToText) {
        setInput((prev) => (prev ? prev + " " + speechToText : speechToText));
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event);
      if (event.error === "not-allowed") {
        setError("মাইক্রোফোন ব্যবহারের অনুমতি দেওয়া হয়নি। ব্রাউজার পারমিশন চেক করুন।");
      } else {
        setError("কণ্ঠস্বর সনাক্তকরণে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = () => {
    if (!speechSupported) {
      setError("আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট করে না। ক্রোম ব্রাউজার ব্যবহার করুন।");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.error(err);
        recognitionRef.current?.stop();
      }
    }
  };

  const handleSend = async (text: string) => {
    const cleanText = text.trim();
    if (!cleanText || loading) return;

    setError("");
    const userMessage: Message = {
      id: Math.random().toString(),
      role: "user",
      content: cleanText,
      timestamp: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const history: ChatHistoryItem[] = messages
        .filter((msg) => msg.id !== "welcome-srv")
        .slice(-12)
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      const { ok, data } = await postApiJson<{ text?: string }>("/api/chat", {
        message: `${metadata.title} মডিউল প্রসঙ্গে প্রশ্ন: ${cleanText}`,
        history,
      });

      if (ok && data?.text) {
        const assistantMessage: Message = {
          id: Math.random().toString(),
          role: "model",
          content: data.text,
          timestamp: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        setError(data?.error || "দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যায়নি। দয়া করে আবার চেষ্টা করুন।");
      }
    } catch (err: any) {
      console.error("ServiceDetailChat error:", err);
      setError(
        err?.message === "REQUEST_TIMEOUT"
          ? "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (chipText: string) => {
    handleSend(chipText);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome-srv",
        role: "model",
        content: metadata.initialMsg,
        timestamp: new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setError("");
  };

  // Robust Markdown Parser supporting Bullets, Bold, and Clickable links [text](url)
  const renderMarkdown = (text: string) => {
    return text.split("\n").map((line, lineIdx) => {
      let trimmed = line.trim();
      
      // Parse link [text](url)
      // Parse bold **text**
      // Render bullet point if line starts with * or - or •
      
      let parsedElements: React.ReactNode[] = [];
      let currentIdx = 0;
      
      // Combined regex for matching [text](url) and **bold**
      const regex = /(\[.*?\]\(.*?\))|(\*\*.*?\*\*)/g;
      let match;
      
      while ((match = regex.exec(line)) !== null) {
        const matchStr = match[0];
        const matchIndex = match.index;
        
        // Add preceding text
        if (matchIndex > currentIdx) {
          parsedElements.push(line.substring(currentIdx, matchIndex));
        }
        
        if (matchStr.startsWith("[")) {
          // It's a link
          const linkMatch = matchStr.match(/\[(.*?)\]\((.*?)\)/);
          if (linkMatch) {
            const linkText = linkMatch[1];
            let linkUrl = linkMatch[2];
            
            // Safe protocol prefixing
            if (!linkUrl.startsWith("http://") && !linkUrl.startsWith("https://")) {
              linkUrl = "https://" + linkUrl;
            }

            parsedElements.push(
              <a 
                key={matchIndex} 
                href={linkUrl} 
                target="_blank" 
                rel="noreferrer" 
                className="text-emerald-700 hover:text-emerald-900 transition-colors font-black inline-flex items-center gap-0.5"
              >
                {linkText}
                <ExternalLink className="w-3 h-3 shrink-0 inline-block ml-0.5" />
              </a>
            );
          }
        } else {
          // It's bold
          const boldText = matchStr.substring(2, matchStr.length - 2);
          parsedElements.push(
            <strong key={matchIndex} className="font-black text-slate-900 bg-emerald-100/40 px-1 rounded">
              {boldText}
            </strong>
          );
        }
        
        currentIdx = regex.lastIndex;
      }
      
      // Add any remaining text
      if (currentIdx < line.length) {
        parsedElements.push(line.substring(currentIdx));
      }

      // Check if it's a bullet point
      const isBullet = trimmed.startsWith("* ") || trimmed.startsWith("- ") || trimmed.startsWith("• ");
      if (isBullet) {
        const bulletText = trimmed.replace(/^([\*\-•])\s*/, "");
        return (
          <div key={lineIdx} className="flex gap-2 pl-4 py-1 text-sm leading-relaxed text-slate-700">
            <span className="text-[#006A4E] font-black shrink-0">•</span>
            <span className="flex-1">
              {parsedElements.length > 0 ? parsedElements : bulletText}
            </span>
          </div>
        );
      }

      // Check if ordered list
      const numMatch = trimmed.match(/^(\d+[\.\)])\s*(.*)/);
      if (numMatch) {
        return (
          <div key={lineIdx} className="flex gap-2.5 pl-4 py-1 text-sm leading-relaxed text-slate-700">
            <span className="text-[#006A4E] font-bold shrink-0">{numMatch[1]}</span>
            <span className="flex-1">
              {parsedElements.length > 0 ? parsedElements : numMatch[2]}
            </span>
          </div>
        );
      }

      return (
        <p key={lineIdx} className="text-sm leading-relaxed text-slate-700 min-h-[1.25rem]">
          {parsedElements.length > 0 ? parsedElements : line}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[750px] bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-lg animate-fade-in relative">
      
      {/* Dynamic Header */}
      <div className={`p-4 bg-gradient-to-r ${metadata.bgGradient} text-white flex items-center justify-between shrink-0 shadow-md relative z-10`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all cursor-pointer"
            title="ড্যাশবোর্ডে ফিরে যান"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black tracking-tight">{metadata.title}</h3>
              <span className="text-[9px] font-bold uppercase tracking-widest bg-white/20 border border-white/20 px-2 py-0.5 rounded-full">এআই সহকারী</span>
            </div>
            <p className="text-[10px] text-emerald-100 opacity-90 font-medium">{metadata.subtitle}</p>
          </div>
        </div>
        
        <button
          onClick={handleClearChat}
          title="নতুন চ্যাট শুরু করুন"
          className="p-2 bg-white/15 hover:bg-white/25 rounded-xl text-white transition-all cursor-pointer border border-white/10"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* 
        SPLIT SCREEN DETAIL PAGE DESIGN:
        - Top 30% section contains quick action shortcut chips
        - Bottom 70% features a clean, messenger-style AI chat interface
      */}
      
      {/* TOP 30% - Quick action shortcut chips & helper section */}
      <div className="h-[30%] min-h-[160px] bg-white border-b border-slate-200 p-5 flex flex-col justify-center space-y-3.5 relative overflow-hidden">
        {/* Subtle decorative layout */}
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none" />
        
        <div className="text-left">
          <span className="text-[10px] font-black text-[#006A4E] bg-[#E6F4EA] px-2.5 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
            ⚡ কুইক অ্যাকশন শর্টকাট (Quick Action Shortcut Chips)
          </span>
          <h4 className="text-xs font-black text-slate-800 mt-1.5">
            নিচের যেকোনো একটি শর্টকাট চিপে ক্লিক করে তাৎক্ষণিক এআই সমাধান বা আবেদন সহায়িকা জানুন:
          </h4>
        </div>

        {/* Quick action chips grid */}
        <div className="flex flex-wrap gap-2 overflow-y-auto max-h-[85px] pr-1 scrollbar-thin">
          {metadata.chips.map((chip) => (
            <button
              key={chip.id}
              onClick={() => handleChipClick(chip.text)}
              className="px-3.5 py-2 bg-slate-50 hover:bg-[#E6F4EA] border border-slate-200 hover:border-[#006A4E] text-slate-700 hover:text-[#006A4E] text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs hover:scale-102"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{chip.label}</span>
            </button>
          ))}
          
          <a
            href="tel:999"
            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-400 text-rose-700 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs hover:scale-102"
          >
            <Phone className="w-3.5 h-3.5 text-rose-600 animate-pulse shrink-0" />
            <span>৯৯৯ কল করুন</span>
          </a>
        </div>
      </div>

      {/* BOTTOM 70% - Messenger-style AI Chat Interface */}
      <div className="h-[70%] flex flex-col bg-slate-50 relative min-h-0">
        
        {/* Messages Log Panel */}
        <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 min-h-0">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 max-w-[85%] ${
                msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              {/* Avatar indicator */}
              {msg.role === "user" ? (
                <div className="w-8.5 h-8.5 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center shrink-0 shadow-3xs text-slate-700 text-[10px] font-black">
                  ইউজার
                </div>
              ) : (
                <div className="w-8.5 h-8.5 rounded-full bg-[#006A4E] flex items-center justify-center shrink-0 shadow-3xs text-white text-xs font-black">
                  এআই
                </div>
              )}

              {/* Message bubble */}
              <div className="space-y-1 text-left">
                <div
                  className={`p-4 rounded-2xl shadow-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-white border border-slate-200 text-slate-800 rounded-tr-none" // User bubble: White background as requested
                      : "bg-[#E6F4EA] border border-emerald-100 text-slate-800 rounded-tl-none" // AI bubble: Light green background as requested
                  }`}
                >
                  {msg.role === "user" ? (
                    <p className="text-sm font-semibold text-slate-800">{msg.content}</p>
                  ) : (
                    <div className="space-y-2.5">
                      {renderMarkdown(msg.content)}
                    </div>
                  )}
                </div>
                <p
                  className={`text-[9px] text-slate-400 font-mono ${
                    msg.role === "user" ? "text-right" : "text-left"
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3 max-w-[80%] mr-auto">
              <div className="w-8.5 h-8.5 rounded-full bg-[#006A4E] flex items-center justify-center shrink-0 shadow-3xs text-white text-xs font-black">
                এআই
              </div>
              <div className="p-4 bg-[#E6F4EA] border border-emerald-100 rounded-2xl rounded-tl-none shadow-3xs flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-[#006A4E] animate-spin" />
                <span className="text-xs text-slate-600 font-bold">স্মার্ট সহায়ক টাইপ করছে...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 flex gap-2 max-w-[85%] mx-auto shadow-4xs">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* BOTTOM FLOATING TEXT INPUT BAR with integrated voice-to-text recording button */}
        <div className="p-3 bg-white border-t border-slate-200 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 bg-slate-50 border border-slate-200 focus-within:border-[#006A4E] focus-within:ring-2 focus-within:ring-[#006A4E]/10 rounded-xl p-1.5 transition-all shadow-3xs"
          >
            {/* Voice-to-Text Recording Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={`p-2.5 rounded-lg transition-all cursor-pointer shrink-0 border ${
                isListening
                  ? "bg-rose-500 hover:bg-rose-600 text-white border-transparent animate-pulse"
                  : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
              }`}
              title={isListening ? "রেকর্ডিং বন্ধ করুন" : "মুখে বলুন (ভয়েস ইনপুট)"}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#006A4E]" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder={
                isListening 
                  ? "আমি শুনছি... বাংলায় কথা বলুন..." 
                  : `প্রশ্নটি লিখুন অথবা বাম পাশের মাইক্রোফোন আইকনে চাপুন...`
              }
              className={`flex-1 text-sm pl-1.5 py-1.5 outline-hidden disabled:bg-slate-100 disabled:text-slate-400 font-semibold text-slate-800 ${
                isListening ? "placeholder-rose-500 font-medium text-rose-700 animate-pulse" : ""
              }`}
            />
            
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 bg-[#006A4E] hover:bg-[#00523C] disabled:bg-slate-300 text-white rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center justify-between mt-2 px-1 text-[9px] text-slate-400">
            <span>🎤 কণ্ঠস্বর সনাক্তকরণ (Speech-to-Text) সক্রিয় আছে</span>
            <span className="font-semibold">বাংলাদেশ নাগরিক এআই পোর্টাল</span>
          </div>
        </div>

      </div>

    </div>
  );
}
