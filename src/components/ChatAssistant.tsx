import React, { useState, useRef, useEffect } from "react";
import { Message, ChatHistoryItem } from "../types";
import { postApiJson } from "../lib/apiClient";
import { 
  Send, 
  Sparkles, 
  RefreshCw, 
  Volume2, 
  ShieldAlert, 
  Mic, 
  MicOff, 
  HelpCircle, 
  X, 
  CheckCircle2,
  ChevronRight,
  Info,
  Copy,
  Check,
  Square,
  Bot
} from "lucide-react";
import { TypingIndicator } from "./ui/Motion";
import AgentActions, { AgentAction, AgentNavigate } from "./AgentActions";

interface ChatAssistantProps {
  lang?: "bn" | "en";
  /** Lets the AI Agent open tools after the citizen confirms. */
  onNavigate?: AgentNavigate;
}

const AGENT_MODE_KEY = "sn-agent-mode";

export default function ChatAssistant({ lang = "bn", onNavigate }: ChatAssistantProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  // Agent mode (opt-in): the AI may propose actions, each needing confirmation.
  const [agentMode, setAgentMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AGENT_MODE_KEY) === "on";
    } catch {
      return false;
    }
  });
  const toggleAgentMode = () => {
    setAgentMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(AGENT_MODE_KEY, next ? "on" : "off");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  // Copy and read-aloud actions on assistant answers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const plainText = (md: string) => md.replace(/[*#_`>]/g, "").replace(/\n{3,}/g, "\n\n").trim();

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(plainText(content));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      /* clipboard can be blocked; nothing else to do */
    }
  };

  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const handleSpeak = (id: string, content: string) => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(plainText(content));
    utterance.lang = /[\u0980-\u09FF]/.test(content) ? "bn-BD" : "en-US";
    utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
    utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const getWelcomeContent = (targetLang: "bn" | "en") =>
    targetLang === "en"
      ? "Assalamu Alaikum & Nomoshkar! I am **Smart Nagorik & Business Assistant**. Ask any question about Bangladesh laws, land mutation & Faraid, NBR Income Tax / e-Return, VAT, trade licenses, passports, or legal drafting—no login needed.\n\nClick any automatic question category below or type your own question!"
      : "আসসালামু আলাইকুম ও নমস্কার! আমি **স্মার্ট নাগরিক ও বিজনেস সহায়ক (Smart Nagorik & Business Assistant)**। বাংলাদেশের যেকোনো নাগরিক সেবা, আইন, জমি ও নামজারি, কর (Tax), ভ্যাট (VAT), ট্রেড লাইসেন্স বা সরকারি সেবা সম্পর্কে সরাসরি জানতে পারেন।\n\nটাইপ না করেই নিচের ক্যাটাগরি থেকে যেকোনো অটো-প্রশ্নে ক্লিক করে উত্তর জানুন অথবা নিজে প্রশ্ন লিখুন।";

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content: getWelcomeContent(lang),
      timestamp: new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ ...prev[0], content: getWelcomeContent(lang) }];
      }
      return prev;
    });
  }, [lang]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Categorized suggestions / Quick queries
  const [selectedCategory, setSelectedCategory] = useState("law");
  const [showSuggestionsAlways, setShowSuggestionsAlways] = useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatMessagesContainerRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const questionCategories = [
    {
      id: "law",
      label: t("⚖️ Bangladesh Laws", "⚖️ বাংলাদেশ আইন ও অধিকার"),
      questions: isEn
        ? [
            "What is Land Crime Prevention Act 2023 and how to recover grabbed land?",
            "What are tenant rights under House Rent Control Act 1991?",
            "How to get 25% fine reward under Consumer Rights Act 2009 (16121)?",
            "How does Bangladesh Labour Law protect unpaid salary & maternity leave?"
          ]
        : [
            "ভূমি অপরাধ প্রতিরোধ আইন ২০২৩ অনুযায়ী দখল হওয়া জমি কীভাবে ফেরত পাব?",
            "বাড়ি ভাড়া নিয়ন্ত্রণ আইন ১৯৯১ অনুযায়ী ভাড়াটিয়ার অধিকার কী কী?",
            "ভোক্তা অধিকার আইনে ১৬১২১-এ অভিযোগ করলে ২৫% পুরস্কার পাওয়ার নিয়ম কী?",
            "চাকরির বকেয়া বেতন ও ১৬ সপ্তাহের মাতৃত্বকালীন ছুটি নিয়ে শ্রম আইন কী বলে?"
          ]
    },
    {
      id: "land",
      label: t("📍 Land & Faraid", "📍 জমি ও উত্তরাধিকার"),
      questions: isEn
        ? [
            "What is the official e-Mutation (Namjari) cost & required documents in BD?",
            "How to get certified RS/BS Khatian online via eporcha.gov.bd?",
            "How much is Heba gift deed registration fee vs Saf Kobla deed?",
            "How is Muslim inheritance (Faraid) divided among wife, sons, and daughters?"
          ]
        : [
            "জমি ক্রয়ের পর নামজারি (Mutation) করার নিয়ম ও সরকারি খরচ কত?",
            "অনলাইনে জমির পর্চা বা আরএস/বিএস খতিয়ান তোলার নিয়ম কী?",
            "হেবা দলিল বা জমি দানপত্র করার রেজিস্ট্রেশন খরচ কত?",
            "মুসলিম ফরায়েজ আইনে স্ত্রী, পুত্র ও কন্যার জমির অংশ কীভাবে বণ্টন হয়?"
          ]
    },
    {
      id: "tax",
      label: t("💰 Tax & VAT", "💰 ট্যাক্স ও ভ্যাট"),
      questions: isEn
        ? [
            "How to file NBR e-Return and get Zero Return PSR certificate?",
            "How much tax applies on BDT 5,50,000 annual income with DPS rebate?",
            "How do IT freelancers get tax exemption and 2.5% remittance incentive?",
            "How to register for VAT BIN certificate online at vat.gov.bd?"
          ]
        : [
            "অনলাইনে জিরো-রিটার্ন দিয়ে কীভাবে তাৎক্ষণিক PSR সনদ পাওয়া যায়?",
            "বার্ষিক আয় ৫.৫ লাখ টাকা হলে কত কর দিতে হবে ও রেয়াত কত?",
            "ফ্রিল্যান্সারদের আয়কর ছাড় ও ২.৫% সরকারি প্রণোদনার নিয়ম কী?",
            "অনলাইনে ভ্যাট বা BIN সার্টিফিকেট কীভাবে পাওয়া যায়?"
          ]
    },
    {
      id: "business",
      label: t("🏢 Business & RJSC", "🏢 ব্যবসা ও আরজেএসসি"),
      questions: isEn
        ? [
            "What documents and fees are needed for a Trade License in Bangladesh?",
            "How to register a Limited Company or OPC with RJSC?",
            "How to get a free 12-digit e-TIN certificate in 2 minutes?",
            "How to open a corporate business bank account in Bangladesh?"
          ]
        : [
            "ট্রেড লাইসেন্স করতে কী কী লাগে এবং সরকারি ফি কত?",
            "নতুন ব্যবসার জন্য RJSC লিমিটেড কোম্পানি বা OPC করার নিয়ম কী?",
            "অনলাইনে বিনামূল্যে ই-টিআইএন (e-TIN) খোলার সঠিক নিয়ম কী?",
            "বিজনেস ব্যাংক অ্যাকাউন্ট খুলতে কী কী কাগজপত্র প্রয়োজন?"
          ]
    },
    {
      id: "identity",
      label: t("📄 Passport & NID", "📄 পাসপোর্ট ও এনআইডি"),
      questions: isEn
        ? [
            "What documents are required for NID name/DOB correction?",
            "What are the 5-year and 10-year e-Passport government fees?",
            "How to apply for online Birth Registration (BDRIS) correction?",
            "How to file an online Police General Diary (e-GD) for lost items?"
          ]
        : [
            "এনআইডি (NID) কার্ডের ভুল সংশোধন করতে কী কী প্রমাণপত্র লাগে?",
            "নতুন ই-পাসপোর্ট আবেদনের সঠিক নিয়ম ও সরকারি ফি কত?",
            "অনলাইনে জন্ম নিবন্ধন সংশোধন বা নতুন আবেদন কীভাবে করব?",
            "হারিয়ে যাওয়া কাগজ বা ফোনের জন্য অনলাইনে পুলিশ জিডি (e-GD) করব কীভাবে?"
          ]
    }
  ];

  useEffect(() => {
    // Only scroll inner container when there are messages beyond the initial greeting
    if (messages.length > 1 && chatMessagesContainerRef.current) {
      chatMessagesContainerRef.current.scrollTo({
        top: chatMessagesContainerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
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
    recognition.lang = lang === "en" ? "en-US" : "bn-BD";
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
  }, [lang]);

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

  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);

  const handleSend = async (text: string, isRetry = false) => {
    const cleanText = text.trim();
    if (!cleanText || loading) return;

    setError("");
    setLastFailedQuery(null);

    if (!isRetry) {
      const userMessage: Message = {
        id: Math.random().toString(),
        role: "user",
        content: cleanText,
        timestamp: new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInput("");
    }
    setLoading(true);

    try {
      const history: ChatHistoryItem[] = messages
        .filter(
          (msg, idx) =>
            msg.id !== "welcome" &&
            !(isRetry && idx === messages.length - 1 && msg.role === "user" && msg.content === cleanText)
        )
        .slice(-12)
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      const { ok, data } = await postApiJson<{ text?: string; actions?: AgentAction[] }>(
        agentMode ? "/api/agent" : "/api/chat",
        {
          message: cleanText,
          history,
          lang,
        }
      );

      if (ok && data?.text) {
        const assistantMessage: Message = {
          id: Math.random().toString(),
          role: "model",
          content: data.text,
          actions: agentMode && Array.isArray(data.actions) ? data.actions : undefined,
          timestamp: new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        setLastFailedQuery(cleanText);
        setError(
          data?.error ||
            t(
              "Could not process your question right now. Please try again.",
              "দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
            )
        );
      }
    } catch (err: any) {
      console.error("ChatAssistant error:", err);
      setLastFailedQuery(cleanText);
      if (err?.message === "REQUEST_TIMEOUT") {
        setError(
          t(
            "AI response timed out. Please click Retry to ask again.",
            "উত্তর আসতে বেশি সময় লাগছে। অনুগ্রহ করে 'আবার চেষ্টা করুন' বাটনে ক্লিক করুন।"
          )
        );
      } else {
        setError(
          t(
            "Unable to reach the AI server right now. Please check your connection and retry.",
            "এআই সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "model",
        content: isEn
          ? "Assalamu Alaikum & Nomoshkar! I am **Smart Nagorik & Business Assistant**. Ask any question about Bangladesh laws, land mutation & Faraid, NBR Income Tax / e-Return, VAT, trade licenses, or legal drafting.\n\nClick any automatic question below or type your own question!"
          : "আসসালামু আলাইকুম ও নমস্কার! আমি **স্মার্ট নাগরিক ও বিজনেস সহায়ক (Smart Nagorik & Business Assistant)**। বাংলাদেশের যেকোনো নাগরিক সেবা, কর (Tax), ভ্যাট (VAT), ট্রেড লাইসেন্স বা কোম্পানি রেজিস্ট্রেশন পদ্ধতি জানতে অথবা প্রয়োজনীয় আইনি দলিলের খসড়া তৈরিতে আমি আপনাকে সাহায্য করব।\n\nনিচের অটো-প্রশ্নগুলোতে ক্লিক করুন অথবা সহজ বাংলায় প্রশ্ন লিখুন।",
        timestamp: new Date().toLocaleTimeString(isEn ? "en-US" : "bn-BD", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setError("");
  };

  // Safe split text to render lists, bullet points, and newlines beautifully
  const formatResponse = (text: string) => {
    return text.split("\n").map((line, idx) => {
      let trimmed = line.trim();
      
      // Handle Bold text **bold**
      let parts: React.ReactNode[] = [];
      let currentIdx = 0;
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > currentIdx) {
          parts.push(line.substring(currentIdx, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-extrabold text-slate-900 bg-slate-100/50 px-1 rounded-sm">
            {match[1]}
          </strong>
        );
        currentIdx = boldRegex.lastIndex;
      }
      if (currentIdx < line.length) {
        parts.push(line.substring(currentIdx));
      }

      // Handle bullets
      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        return (
          <div key={idx} className="flex gap-2 pl-4 py-1 text-sm leading-relaxed text-slate-700">
            <span className="text-emerald-600 font-bold">•</span>
            <span className="flex-1">{parts.length > 0 ? parts : trimmed.substring(2)}</span>
          </div>
        );
      }

      // Handle numbers lists
      if (/^\d+[\.\)]/.test(trimmed)) {
        const numMatch = trimmed.match(/^(\d+[\.\)])\s*(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex gap-2.5 pl-4 py-1 text-sm leading-relaxed text-slate-700">
              <span className="text-[#006A4E] font-bold shrink-0">{numMatch[1]}</span>
              <span className="flex-1">{parts.length > 0 ? parts : numMatch[2]}</span>
            </div>
          );
        }
      }

      return (
        <p key={idx} className="text-sm leading-relaxed text-slate-700 min-h-[1.25rem]">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col h-[650px] bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs relative">
      
      {/* Header bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between max-sm:flex-wrap max-sm:gap-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#006A4E] rounded-lg flex items-center justify-center text-white text-base font-bold shadow-xs">
            🇧🇩
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t("BD Legal, Land, Tax & Citizen AI", "আইনি, জমি, ট্যাক্স ও নাগরিক এআই সহকারী")}</h3>
            <p className="text-[11px] text-slate-500 font-medium">
              {t("Direct open access · Instant answers", "লগইন ছাড়াই সরাসরি সচল")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 max-sm:gap-1.5 max-sm:w-full max-sm:justify-end">
          <button
            type="button"
            onClick={toggleAgentMode}
            aria-pressed={agentMode}
            title={t(
              "Agent mode: the AI can suggest actions (open a tool, file a grievance, add a reminder). Nothing happens without your confirmation.",
              "এজেন্ট মোড: এআই কাজ প্রস্তাব করতে পারবে (টুল খোলা, অভিযোগ দাখিল, রিমাইন্ডার যোগ)। আপনার অনুমতি ছাড়া কিছুই হবে না।"
            )}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
              agentMode
                ? "bg-[#006A4E] text-white border-[#006A4E]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>{t("Agent", "এজেন্ট")}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSuggestionsAlways((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer border transition-colors ${
              showSuggestionsAlways
                ? "bg-emerald-50 text-[#006A4E] border-emerald-200"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {t("Auto Questions", "অটো প্রশ্ন")}
          </button>

          {/* Tutorial Info Button */}
          <button
            onClick={() => setShowTutorial(true)}
            title={t("Voice input guide", "ভয়েস ইনপুট টিউটোরিয়াল গাইড")}
            className="p-2 hover:bg-emerald-50 text-slate-500 hover:text-[#006A4E] rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold border border-transparent hover:border-emerald-200"
          >
            <Mic className="w-3.5 h-3.5 text-emerald-600" />
            {t("Voice Guide", "ভয়েস গাইড")}
          </button>
          
          <button
            onClick={handleClearChat}
            title={t("Start fresh chat", "নতুন চ্যাট শুরু করুন")}
            className="p-2 hover:bg-slate-200/60 rounded-lg text-slate-500 hover:text-slate-700 transition-colors cursor-pointer border border-slate-200"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message Log */}
      <div ref={chatMessagesContainerRef} className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 bg-[#F8FAFC]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`sn-msg-in flex items-start gap-3 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar */}
            {msg.role === "user" ? (
              <div className="w-8 h-8 rounded-full bg-[#f27d26] flex items-center justify-center shrink-0 shadow-sm text-white text-[10px] font-bold">
                {t("YOU", "আপনি")}
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#006A4E] flex items-center justify-center shrink-0 shadow-sm">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
            )}

            {/* Bubble */}
            <div className="space-y-1">
              <div
                className={`p-4 rounded-2xl text-slate-800 space-y-2.5 shadow-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#006A4E] text-white rounded-tr-none border-none"
                    : "bg-white border border-slate-200 rounded-tl-none text-[#1E293B]"
                }`}
              >
                {msg.role === "user" ? (
                  <p className="text-sm text-white leading-relaxed font-semibold">{msg.content}</p>
                ) : (
                  <>
                    {formatResponse(msg.content)}
                    {msg.actions && msg.actions.length > 0 && (
                      <AgentActions actions={msg.actions} lang={lang} onNavigate={onNavigate} />
                    )}
                  </>
                )}
              </div>
              <div
                className={`flex items-center gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <p className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</p>
                {msg.role !== "user" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-[#006A4E] cursor-pointer"
                      aria-label={t("Copy answer", "উত্তর কপি করুন")}
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3 text-[#006A4E]" /> : <Copy className="w-3 h-3" />}
                      <span aria-live="polite">{copiedId === msg.id ? t("Copied", "কপি হয়েছে") : t("Copy", "কপি")}</span>
                    </button>
                    {canSpeak && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.id, msg.content)}
                        aria-pressed={speakingId === msg.id}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-[#006A4E] cursor-pointer"
                        aria-label={speakingId === msg.id ? t("Stop reading", "পড়া বন্ধ করুন") : t("Read answer aloud", "উত্তর শুনুন")}
                      >
                        {speakingId === msg.id ? <Square className="w-3 h-3 text-[#006A4E]" /> : <Volume2 className="w-3 h-3" />}
                        <span>{speakingId === msg.id ? t("Stop", "থামান") : t("Listen", "শুনুন")}</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="sn-msg-in flex items-start gap-3 max-w-[80%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-[#006A4E] flex items-center justify-center shrink-0 shadow-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <TypingIndicator />
              <span className="text-xs text-slate-500 font-medium">{t("Preparing Smart Nagorik answer...", "স্মার্ট নাগরিক উত্তর প্রস্তুত করছে...")}</span>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="sn-msg-in p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center justify-between gap-3 max-w-[85%] mx-auto">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
            {lastFailedQuery && (
              <button
                type="button"
                onClick={() => handleSend(lastFailedQuery, true)}
                disabled={loading}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[11px] shrink-0 cursor-pointer transition-colors"
              >
                {t("Retry", "আবার চেষ্টা")}
              </button>
            )}
          </div>
        )}

        {/* Always-accessible or toggleable 1-Click Automatic Question Panel */}
        {showSuggestionsAlways && (
          <div className="pt-2 space-y-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-3xs">
            <p className="text-xs font-bold text-slate-500 pl-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#006A4E]" />
              {t(
                "Pick a category and click any question to ask instantly (no typing needed):",
                "কোনো টাইপ ছাড়াই নিচে ক্যাটাগরি সিলেক্ট করে যেকোনো প্রশ্ন এক ক্লিকে জিজ্ঞেস করুন:"
              )}
            </p>
            
            {/* Category selection buttons */}
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
              {questionCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all border ${
                    selectedCategory === cat.id
                      ? "bg-[#006A4E] text-white border-transparent"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Questions list based on selected category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {questionCategories
                .find((cat) => cat.id === selectedCategory)
                ?.questions.map((q, idx) => (
                  <button
                    key={idx}
                    disabled={loading}
                    onClick={() => handleSend(q)}
                    className="p-3 bg-slate-50 border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-left text-xs font-semibold text-slate-700 hover:text-[#006A4E] rounded-xl transition-all cursor-pointer flex justify-between items-center group disabled:opacity-50"
                  >
                    <span className="flex-1">{q}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#006A4E] shrink-0 ml-1 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input controller with integrated Speech To Text mic button */}
      <div className="p-3 md:p-4 bg-slate-50 border-t border-slate-200 flex flex-col gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex items-center gap-2 bg-white border border-slate-200 focus-within:border-[#006A4E] focus-within:ring-2 focus-within:ring-[#006A4E]/10 rounded-xl p-1.5 transition-all shadow-3xs"
        >
          {/* Web Speech API Microphone Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-lg transition-all cursor-pointer shrink-0 border ${
              isListening
                ? "bg-rose-500 hover:bg-rose-600 text-white border-transparent animate-pulse"
                : "bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-250"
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
                : "আপনার প্রশ্নটি লিখুন বা বায়ের মাইক্রোফোনে ক্লিক করে মুখে বলুন..."
            }
            className={`flex-1 text-sm pl-1.5 py-1.5 outline-hidden disabled:bg-slate-50 disabled:text-slate-400 ${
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
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1.5">
          <p className="text-[10px] text-slate-400 leading-normal flex items-center gap-1.5">
            <span className="inline-flex w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
            <span>ভয়েস ইনপুট সফল করতে বাংলা ভাষা সিলেক্ট করা আছে।</span>
          </p>
          <span className="text-[10px] text-slate-400 font-medium">নাগরিক সহায়ক v1.2 • Speech AI</span>
        </div>
      </div>

      {/* Tutorial / Help Guide Modal */}
      {showTutorial && (
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowTutorial(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-[#006A4E]">
                <Mic className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">কণ্ঠস্বর সহায়ক গাইড (Voice Helper Tutorial)</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                টাইপিং ছাড়াই এখন আপনি বাংলায় আপনার সমস্যাটি মুখে বললেই তা স্বয়ংক্রিয়ভাবে টাইপ হয়ে যাবে।
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2.5 items-start">
                <span className="w-5 h-5 bg-emerald-50 rounded-full flex items-center justify-center text-[10px] font-bold text-[#006A4E] shrink-0 mt-0.5">১</span>
                <p className="text-xs text-slate-600 leading-normal">
                  ইনপুট বক্সের বাম পাশে থাকা **সবুজ মাইক্রোফোন আইকনটিতে (Mic)** ক্লিক করুন।
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="w-5 h-5 bg-emerald-50 rounded-full flex items-center justify-center text-[10px] font-bold text-[#006A4E] shrink-0 mt-0.5">২</span>
                <p className="text-xs text-slate-600 leading-normal">
                  ব্রাউজার থেকে মাইক্রোফোন ব্যবহারের অনুমতি চাইলে অবশ্যই **"Allow"** বা অনুমতি দিন।
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="w-5 h-5 bg-emerald-50 rounded-full flex items-center justify-center text-[10px] font-bold text-[#006A4E] shrink-0 mt-0.5">৩</span>
                <p className="text-xs text-slate-600 leading-normal">
                  মাইক্রোফোনটি লাল হয়ে পালস করা শুরু করলে আপনার প্রশ্নটি মুখে স্পষ্ট করে বাংলায় বলুন।
                </p>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="w-5 h-5 bg-emerald-50 rounded-full flex items-center justify-center text-[10px] font-bold text-[#006A4E] shrink-0 mt-0.5">৪</span>
                <p className="text-xs text-slate-600 leading-normal">
                  বলা শেষ হলে আইকনটি আবার সবুজ হয়ে যাবে এবং টেক্সট বক্সে আপনার কথাটি লেখা হয়ে যাবে। তারপর সেন্ড বাটনে ক্লিক করুন!
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowTutorial(false)}
              className="w-full py-2 bg-[#006A4E] hover:bg-[#00523C] text-white font-bold rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              আমি বুঝতে পেরেছি
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
