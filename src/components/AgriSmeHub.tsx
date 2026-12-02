import React, { useState, useEffect } from "react";
import { 
  Sprout, 
  Leaf, 
  FileCheck, 
  TrendingUp, 
  BookOpen, 
  AlertCircle, 
  Camera, 
  Search, 
  HelpCircle, 
  CheckCircle, 
  Loader2, 
  Globe, 
  MapPin, 
  Calculator,
  ChevronRight,
  Sparkles,
  Phone,
  ArrowRight
} from "lucide-react";
import { db } from "../lib/firebase";
import { postApiJson } from "../lib/apiClient";
import { collection, addDoc, query, orderBy, onSnapshot, limit } from "firebase/firestore";

interface CropRecord {
  id?: string;
  cropName: string;
  date: string;
  result: string;
  severity: string;
}

export default function AgriSmeHub() {
  const [activeTab, setActiveTab] = useState<"crop" | "trade" | "prices">("crop");

  // Crop Disease States
  const [image, setImage] = useState<string | null>(null);
  const [cropName, setCropName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [diseaseResult, setDiseaseResult] = useState<string | null>(null);
  const [cropHistory, setCropHistory] = useState<CropRecord[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Commodity Price States
  const [calculatorInput, setCalculatorInput] = useState<number>(50); // standard quantity
  const [selectedCommodity, setSelectedCommodity] = useState("rice");

  // Daily wholesale commodity prices comprehensive static dataset (BD markets)
  const commodities = {
    rice: { name: "নাজিরশাইল চাল (Nazirishail Rice)", wholesale: 68, retail: 75, unit: "কেজি" },
    onion: { name: "দেশি পেঁয়াজ (Local Onion)", wholesale: 85, retail: 98, unit: "কেজি" },
    potato: { name: "ডায়মন্ড আলু (Diamond Potato)", wholesale: 38, retail: 45, unit: "কেজি" },
    lentil: { name: "মসুর ডাল (Lentils)", wholesale: 112, retail: 125, unit: "কেজি" },
    oil: { name: "সয়াবিন তেল (Soyabean Oil)", wholesale: 154, retail: 165, unit: "লিটার" },
    green_chili: { name: "কাঁচা মরিচ (Green Chili)", wholesale: 120, retail: 150, unit: "কেজি" }
  };

  // Load Crop Scanning History from Firestore
  useEffect(() => {
    const q = query(collection(db, "crop_records"), orderBy("date", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records: CropRecord[] = [];
      snapshot.forEach((doc) => {
        records.push({ id: doc.id, ...doc.data() } as CropRecord);
      });
      setCropHistory(records);
    });
    return () => unsubscribe();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDiseaseDetection = async (presetCrop?: string, presetNotes?: string) => {
    const targetCrop = presetCrop ?? cropName;
    const targetNotes = presetNotes ?? notes;

    if (!image && !targetCrop.trim() && !targetNotes.trim()) {
      setErrorMsg("দয়া করে আক্রান্ত পাতার ছবি দিন অথবা নিচের ফসলের নাম/সমস্যা লিখে দিন।");
      return;
    }

    if (presetCrop !== undefined) setCropName(presetCrop);
    if (presetNotes !== undefined) setNotes(presetNotes);

    setErrorMsg(null);
    setLoading(true);
    setDiseaseResult(null);

    try {
      const { ok, data } = await postApiJson<{ result?: string }>("/api/agri/crop-disease", {
        image: presetCrop !== undefined ? null : image,
        cropName: targetCrop,
        notes: targetNotes
      });

      if (!ok || !data?.result) {
        throw new Error(data?.error || "সার্ভারে ত্রুটি হয়েছে, আবার চেষ্টা করুন।");
      }

      setDiseaseResult(data.result);

      // Save to Firebase Cloud Storage durably
      await addDoc(collection(db, "crop_records"), {
        cropName: targetCrop || "শনাক্তকৃত ফসল",
        date: new Date().toLocaleDateString("bn-BD"),
        result: data.result,
        severity: "মাঝারি"
      });

      setSuccessMsg("ফসল রোগ নিরীক্ষা সফলভাবে রেকর্ড করা হয়েছে!");
      setTimeout(() => setSuccessMsg(null), 3000);

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "রোগ নির্ণয়ে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 py-2 text-left animate-fade-in">

      {/* Visual Hub Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-emerald-500/15">
        <div className="space-y-3 max-w-xl text-left">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20 text-xs font-semibold backdrop-blur-xs">
            <Sprout className="w-4 h-4 text-emerald-300" />
            <span>আসসালামু আলাইকুম ও নমস্কার! · স্মার্ট কৃষি ও উদ্যোক্তা সহায়ক পোর্টাল</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            🌾 কৃষি ও ক্ষুদ্র উদ্যোক্তা অ্যাসিস্ট্যান্ট (Agri & SME)
          </h2>
          <p className="text-sm text-emerald-100 leading-relaxed">
            একই জায়গায় গাছের রোগ নির্ণয় করুন, ট্রেড লাইসেন্স ও ই-টিনের ধাপে ধাপে গাইড জানুন এবং পাইকারি বাজারের সঠিক দাম তুলনা করে ব্যবসাকে লাভবান করুন।
          </p>
        </div>
        <div className="shrink-0 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm hidden md:block">
          <Leaf className="w-16 h-16 text-emerald-300 animate-pulse" />
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-0.5">
        <button
          onClick={() => setActiveTab("crop")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "crop"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🍃 গাছের পাতার রোগ নির্ণয় (এআই)
        </button>
        <button
          onClick={() => setActiveTab("trade")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "trade"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🏢 ট্রেড লাইসেন্স ও ই-টিন গাইড
        </button>
        <button
          onClick={() => setActiveTab("prices")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "prices"
              ? "border-emerald-600 text-emerald-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          📊 নিত্যপণ্যের পাইকারি দাম ও ক্যালকুলেটর
        </button>
      </div>

      {/* SUBSECTION 1: CROP DISEASE DETECTION */}
      {activeTab === "crop" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          
          {/* Left panel inputs */}
          <div className="lg:col-span-5 bg-white border border-slate-150 rounded-3xl p-5 shadow-3xs space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>১. পাতা/কাণ্ডের ছবি ও বর্ণনা</span>
            </h4>

            {/* Drag and Drop Leaf Upload */}
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-emerald-500 transition-colors relative cursor-pointer">
              {!image ? (
                <div className="space-y-2.5 py-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-800 block">আক্রান্ত অংশের ছবি আপলোড করুন</label>
                    <span className="text-[10px] text-slate-400 block mt-0.5">পাতা, কাণ্ড বা শিকড়ের পরিষ্কার ছবি দিন</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              ) : (
                <div className="relative group">
                  <img src={image} alt="Crop issue preview" className="w-full max-h-52 object-cover rounded-xl" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-xl">
                    <button 
                      onClick={() => setImage(null)}
                      className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors cursor-pointer"
                    >
                      মুছে দিন
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500">ছবি ছাড়াই এক ক্লিকে ফসলের সাধারণ রোগ জিজ্ঞাসা করুন:</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "ধানের পাতা পোড়া ও মাজরা পোকা", crop: "বোরো/আমন ধান", desc: "ধানের পাতা লালচে হয়ে শুকিয়ে যাচ্ছে এবং শীষ মরে সাদা হয়ে যাচ্ছে।" },
                  { label: "টমেটোর পাতা কুঁকড়ানো রোগ", crop: "টমেটো", desc: "টমেটোর পাতা কুঁকড়ে হলুদ হয়ে যাচ্ছে ও ফলন কমে যাচ্ছে।" },
                  { label: "আলুর লেট ব্লাইট ও কালো দাগ", crop: "আলু গাছ", desc: "কুয়াশার পর আলুর পাতায় কালচে ভেজা দাগ ও দ্রুত পচন দেখা যাচ্ছে।" }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDiseaseDetection(preset.crop, preset.desc)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ফসলের নাম (যেমন: ধান, আলু, টমেটো)</label>
                <input
                  type="text"
                  placeholder="যেমন: আলু গাছ"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">লক্ষণ বা অতিরিক্ত সমস্যা (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  placeholder="যেমন: পাতায় কালো কালো গোল দাগ দেখা যাচ্ছে এবং পাতা কুঁকড়ে যাচ্ছে।"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden leading-normal"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-700 font-semibold bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                {errorMsg}
              </p>
            )}

            <button
              onClick={() => handleDiseaseDetection()}
              disabled={loading || (!image && !cropName.trim() && !notes.trim())}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>এআই দ্বারা রোগ নির্ণয় করা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>রোগ ও কীট সনাক্ত করুন (AI Scan)</span>
                </>
              )}
            </button>
          </div>

          {/* Right panel outcomes */}
          <div className="lg:col-span-7 space-y-6">
            
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 flex items-center gap-3 shadow-3xs animate-bounce">
                <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                <span className="text-xs font-black">{successMsg}</span>
              </div>
            )}

            {diseaseResult ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-3xs space-y-4 text-left">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-black text-slate-800">📋 এআই উদ্ভিদ পরীক্ষা রিপোর্ট</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">সচল</span>
                </div>
                
                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs font-mono text-slate-800 leading-relaxed max-h-[350px] overflow-y-auto whitespace-pre-wrap">
                  {diseaseResult}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center space-y-2 min-h-[160px] flex flex-col justify-center items-center">
                <Leaf className="w-10 h-10 text-emerald-200" />
                <p className="text-xs font-black text-slate-700">রোগ সনাক্তকরণ শুরু হয়নি</p>
                <p className="text-[10px] text-slate-400 max-w-sm">বামে আপনার ফসলের ছবি আপলোড করে "রোগ সনাক্ত করুন" বাটনে ক্লিক করুন। আমাদের এআই তাৎক্ষণিকভাবে আপনাকে জৈব ও রাসায়নিক প্রতিকার প্রদান করবে।</p>
              </div>
            )}

            {/* Cloud records scan list */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-3xs space-y-4">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-1.5 border-b border-slate-100 flex justify-between">
                <span>📋 পূর্ববর্তী উদ্ভিদ পরীক্ষার রেকর্ড (Scan History)</span>
                <span className="text-[10px] text-slate-400 font-bold">{cropHistory.length}টি সফল টেস্ট</span>
              </h4>

              {cropHistory.length > 0 ? (
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {cropHistory.map((rec) => (
                    <div key={rec.id} className="border border-slate-150 rounded-2xl p-3 bg-slate-50/40 text-xs flex justify-between items-center gap-4">
                      <div className="space-y-1">
                        <p className="font-black text-slate-800">{rec.cropName}</p>
                        <p className="text-[10px] text-slate-400">পরীক্ষার তারিখ: {rec.date}</p>
                      </div>
                      <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-100 uppercase shrink-0">
                        সফল (Processed)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-slate-400 text-center py-3">কোনো পূর্ববর্তী পরীক্ষার রেকর্ড ডাটাবেজে পাওয়া যায়নি।</p>
              )}
            </div>

          </div>
        </div>
      )}

      {/* SUBSECTION 2: SME TRADE & e-TIN GUIDE */}
      {activeTab === "trade" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          
          {/* Trade license Guide Card */}
          <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-3xs space-y-5 text-left">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-700 rounded-2xl flex items-center justify-center">
              <FileCheck className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-800">🏢 ট্রেড লাইসেন্স তোলার ধাপে ধাপে নির্দেশিকা</h3>
              <p className="text-xs text-slate-400">বাংলাদেশে যেকোনো ব্যবসা শুরু করতে প্রথম এবং আবশ্যিক শর্ত হলো ট্রেড লাইসেন্স।</p>
            </div>

            <div className="space-y-4 pt-1">
              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">📋 আবেদনের ধরণ (কোথায় আবেদন করবেন?):</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>সিটি কর্পোরেশন এলাকার জন্য: সিটি কর্পোরেশন জোনাল অফিস বা e-Trade License অনলাইন পোর্টাল।</li>
                  <li>পৌরসভা বা ইউনিয়ন পরিষদ এলাকার জন্য: সরাসরি ইউনিয়ন পরিষদ ডিজিটাল সেন্টার বা পৌরসভা মেয়র কার্যালয়।</li>
                </ul>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">📄 প্রয়োজনীয় কাগজপত্রের তালিকা:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>উদ্যোক্তার ৩ কপি পাসপোর্ট সাইজ ছবি ও এনআইডি কার্ডের ফটোকপি।</li>
                  <li>ব্যবসা প্রতিষ্ঠানের ঠিকানা/দোকান ভাড়া চুক্তিপত্র এবং বিদ্যুৎ বিলের কপি।</li>
                  <li>লিমিটেড কোম্পানির ক্ষেত্রে মেমোরেন্ডাম অব অ্যাসোসিয়েশন ও ইনকর্পোরেশন সার্টিফিকেট।</li>
                </ul>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">💰 সরকারি ফি ও সময়সীমা:</p>
                <p className="leading-relaxed">
                  ব্যবসার ধরণ ও মূলধনের ওপর ভিত্তি করে সাধারণ ফি **৫০০/- থেকে ৫,০০০/- টাকা** হয়ে থাকে। এছাড়া ১৫% ভ্যাট প্রযোজ্য। আবেদন করার পর সাধারণত **৩ থেকে ৭ কর্মদিবস** সময় লাগে।
                </p>
              </div>

              <a
                href="https://etradelicense.gov.bd/"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
              >
                <Globe className="w-4 h-4" />
                <span>অনলাইন ট্রেড লাইসেন্স পোর্টালে যান</span>
              </a>
            </div>
          </div>

          {/* e-TIN NBR Registration Guide Card */}
          <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-3xs space-y-5 text-left">
            <div className="w-12 h-12 bg-rose-50 text-rose-700 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-800">🧾 ই-টিআইএন (e-TIN) খোলার নির্দেশিকা</h3>
              <p className="text-xs text-slate-400">জাতীয় রাজস্ব বোর্ড (NBR) থেকে করদাতা সনাক্তকরণ নম্বর বা e-TIN খোলার সহজ ধাপসমূহ।</p>
            </div>

            <div className="space-y-4 pt-1">
              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">💡 e-TIN কেন প্রয়োজন?</p>
                <p className="leading-relaxed">
                  ট্রেড লাইসেন্স আবেদন ও নবায়ন করতে, সরকারি টেন্ডারে অংশ নিতে, ৫ লাখ টাকার বেশি লোন পেতে এবং কোনো কোম্পানির ডিরেক্টর হতে বাধ্যতামূলকভাবে e-TIN প্রয়োজন।
                </p>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">🛠️ খোলার পদ্ধতি (১০০% বিনামূল্যে):</p>
                <ol className="list-decimal pl-4 space-y-1.5">
                  <li>প্রথমে এনবিআর এর অফিশিয়াল লিঙ্কে প্রবেশ করে **Register** বাটনে ক্লিক করুন।</li>
                  <li>আপনার ইউজার আইডি, পাসওয়ার্ড ও সিকিউরিটি প্রশ্ন সেট করে অ্যাকাউন্ট খুলুন।</li>
                  <li>লগইন করে **TIN Registration** এ ক্লিক করে আপনার জাতীয় পরিচয়পত্র (NID) অনুযায়ী সঠিক নাম ও জন্ম তারিখ দিন।</li>
                  <li>তথ্য সাবমিট করলে নির্বাচন কমিশনের ডেটাবেজ থেকে স্বয়ংক্রিয়ভাবে মিলিয়ে আপনার জন্য ১২ ডিজিটের e-TIN সার্টিফিকেট প্রস্তুত হবে।</li>
                </ol>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-black text-slate-800">💰 ফি এবং সময়:</p>
                <p className="leading-relaxed">
                  ই-টিন সার্টিফিকেট রেজিস্ট্রেশনের জন্য সরকারি কোনো ফি নেই, এটি **সম্পূর্ণ ফ্রি**। আবেদন সাবমিটের সাথে সাথেই **২ মিনিটের মধ্যে** ডাউনলোড করা যায়।
                </p>
              </div>

              <a
                href="https://secure.incometax.gov.bd/registration"
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
              >
                <Globe className="w-4 h-4" />
                <span>এনবিআর ই-টিন পোর্টালে যান</span>
              </a>
            </div>
          </div>

        </div>
      )}

      {/* SUBSECTION 3: DAILY WHOLESALE PRICES & CALCULATOR */}
      {activeTab === "prices" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          
          {/* Wholesale Prices Dashboard List (Span 7) */}
          <div className="lg:col-span-7 bg-white border border-slate-150 rounded-3xl p-5 shadow-3xs space-y-4 text-left">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">📊 নিত্যপ্রয়োজনীয় পাইকারি বাজারমূল্য (কারওয়ান বাজার, ঢাকা)</h3>
              <span className="text-[9px] font-bold bg-amber-50 border border-amber-100 text-amber-800 px-2 py-0.5 rounded-full uppercase">আজকের বাজার</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(commodities).map(([key, data]) => (
                <div 
                  key={key}
                  onClick={() => setSelectedCommodity(key)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                    selectedCommodity === key 
                      ? "border-emerald-500 bg-emerald-50/30 shadow-3xs" 
                      : "border-slate-100 bg-slate-50 hover:border-slate-200"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <p className="text-xs font-black text-slate-800">{data.name}</p>
                    <span className="text-[9px] text-slate-400 font-bold">প্রতি {data.unit}</span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">পাইকারি গড় মূল্য</p>
                      <p className="text-base font-black text-slate-800">৳ {data.wholesale}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">খুচরা বাজার দর</p>
                      <p className="text-xs font-bold text-slate-600">৳ {data.retail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] leading-relaxed text-slate-600">
              <p className="font-bold mb-1">💡 উদ্যোক্তা টিপস:</p>
              পাইকারি বাজার থেকে কেনার সময় সর্বদা ভ্যাট চালান ও মালের গুণগত মান চেক করুন। প্রতিদিনের সরকারি দরপত্র ও কৃষি বিপণন অধিদপ্তরের দাম অনলাইনে মেলাতে <a href="http://www.dam.gov.bd/" target="_blank" referrerPolicy="no-referrer" className="text-emerald-700 hover:text-emerald-800 transition-colors font-black">dam.gov.bd</a> লিংকটি ব্যবহার করতে পারেন।
            </div>
          </div>

          {/* Interactive SME Wholesale Calculator Card (Span 5) */}
          <div className="lg:col-span-5 bg-white border border-slate-150 rounded-3xl p-5 shadow-3xs space-y-5 text-left">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-black text-slate-800">🧮 পাইকারি ও খুচরা লাভ হিসাবকারী</h3>
              <p className="text-[10px] text-slate-400">আপনার ক্রয়কৃত পরিমাণের ওপর লাভ ও অনুমিত রেভিনিউ প্রক্ষেপণ করুন।</p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">সিলেক্টেড পণ্য</label>
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-700 uppercase">
                  {commodities[selectedCommodity as keyof typeof commodities].name}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  পরিমাণ ({commodities[selectedCommodity as keyof typeof commodities].unit})
                </label>
                <input
                  type="number"
                  min="1"
                  value={calculatorInput}
                  onChange={(e) => setCalculatorInput(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-hidden"
                />
              </div>

              {/* Real calculations output */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span>অনুমিত পাইকারি ক্রয় মূল্য:</span>
                  <span className="font-bold">৳ {commodities[selectedCommodity as keyof typeof commodities].wholesale * calculatorInput}</span>
                </div>
                <div className="flex justify-between">
                  <span>অনুমিত খুচরা বিক্রয় মূল্য:</span>
                  <span className="font-bold text-slate-700">৳ {commodities[selectedCommodity as keyof typeof commodities].retail * calculatorInput}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-emerald-800 font-bold">
                  <span>সর্বোচ্চ সম্ভাব্য মোট লাভ:</span>
                  <span>৳ {(commodities[selectedCommodity as keyof typeof commodities].retail - commodities[selectedCommodity as keyof typeof commodities].wholesale) * calculatorInput}</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
