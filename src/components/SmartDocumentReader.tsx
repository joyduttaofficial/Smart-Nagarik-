import React, { useState, useEffect } from "react";
import { 
  FileSearch, 
  ShieldAlert, 
  FileCheck, 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  Sparkles, 
  Camera, 
  BookOpen, 
  PenTool, 
  BadgeAlert,
  ClipboardCheck,
  Check,
  HelpCircle,
  TrendingDown
} from "lucide-react";
import { db } from "../lib/firebase";
import { postApiJson } from "../lib/apiClient";
import { collection, addDoc, query, orderBy, onSnapshot, limit } from "firebase/firestore";

interface ScanLog {
  id?: string;
  type: "agreement" | "verification";
  title: string;
  date: string;
  result: string;
}

export default function SmartDocumentReader() {
  const [activeTab, setActiveTab] = useState<"agreement" | "verification">("agreement");

  // Agreement Risk States
  const [image, setImage] = useState<string | null>(null);
  const [docText, setDocText] = useState("");
  const [agreementType, setAgreementType] = useState("rent");
  const [riskResult, setRiskResult] = useState<string | null>(null);
  const [riskLoading, setRiskLoading] = useState(false);

  // Form Cross-check verification States
  const [formImage, setFormImage] = useState<string | null>(null);
  const [formText, setFormText] = useState("");
  const [originalDocText, setOriginalDocText] = useState("");
  const [verificationResult, setVerificationResult] = useState<string | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  // Cloud Persistence scanning logs
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, "contract_scans"), orderBy("date", "desc"), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs: ScanLog[] = [];
      snapshot.forEach((doc) => {
        logs.push({ id: doc.id, ...doc.data() } as ScanLog);
      });
      setScanLogs(logs);
    });
    return () => unsubscribe();
  }, []);

  // Handle general file change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isVerification: boolean) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (isVerification) {
          setFormImage(reader.result as string);
        } else {
          setImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAgreementRiskScan = async () => {
    if (!image && !docText) {
      setErrorMsg("দয়া করে দস্তাবেজের ছবি অথবা চুক্তির টেক্সট কপি করে প্রদান করুন।");
      return;
    }

    setErrorMsg(null);
    setRiskLoading(true);
    setRiskResult(null);

    try {
      const { ok, data } = await postApiJson<{ result?: string }>("/api/doc-reader/risk-scan", {
        image,
        docText,
        agreementType
      });

      if (!ok || !data?.result) {
        throw new Error(data?.error || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।");
      }

      setRiskResult(data.result);

      // Save to Firebase durably
      await addDoc(collection(db, "contract_scans"), {
        type: "agreement",
        title: agreementType === "rent" ? "বাসা ভাড়া চুক্তিপত্র স্ক্যান" : agreementType === "employment" ? "চাকরির নিয়োগপত্র স্ক্যান" : "দোকান চুক্তিপত্র স্ক্যান",
        date: new Date().toLocaleDateString("bn-BD"),
        result: data.result
      });

      setSuccessMsg("আইনি চুক্তিপত্রের ঝুঁকি বিশ্লেষণ সফলভাবে সম্পন্ন ও ফায়ারবেসে রেকর্ড করা হয়েছে!");
      setTimeout(() => setSuccessMsg(null), 3500);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "চুক্তিপত্র ঝুঁকি স্ক্যান করতে সমস্যা হয়েছে।");
    } finally {
      setRiskLoading(false);
    }
  };

  const handleFormVerification = async () => {
    if (!formText) {
      setErrorMsg("দয়া করে আবেদনপত্রের ফর্ম টেক্সট প্রদান করুন।");
      return;
    }

    setErrorMsg(null);
    setVerifyLoading(true);
    setVerificationResult(null);

    try {
      const { ok, data } = await postApiJson<{ result?: string }>("/api/doc-reader/verify-form", {
        image: formImage,
        formText,
        originalDocText
      });

      if (!ok || !data?.result) {
        throw new Error(data?.error || "সার্ভার ত্রুটি হয়েছে, আবার চেষ্টা করুন।");
      }

      setVerificationResult(data.result);

      // Save to Firebase durably
      await addDoc(collection(db, "contract_scans"), {
        type: "verification",
        title: "সরকারি ফর্ম ক্রস-চেক ও যাচাই",
        date: new Date().toLocaleDateString("bn-BD"),
        result: data.result
      });

      setSuccessMsg("আবেদন ফর্মের বানান ও তথ্য যাচাই রিপোর্ট সফলভাবে সম্পন্ন হয়েছে!");
      setTimeout(() => setSuccessMsg(null), 3500);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "তথ্য যাচাই করতে সমস্যা হয়েছে।");
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <div className="space-y-8 py-2 text-left animate-fade-in">

      {/* Visual Hub Banner */}
      <div className="bg-gradient-to-r from-violet-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-violet-500/15">
        <div className="space-y-3 max-w-xl text-left">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20 text-xs font-semibold backdrop-blur-xs">
            <FileSearch className="w-4 h-4 text-violet-300" />
            <span>আসসালামু আলাইকুম ও নমস্কার! · স্মার্ট ডকুমেন্ট রিডার ও রিস্ক অ্যাসিস্ট্যান্ট</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            🛡️ স্মার্ট চুক্তি ও ডকুমেন্ট অ্যানালাইজার
          </h2>
          <p className="text-sm text-violet-100 leading-relaxed">
            বাসা ভাড়া, দোকান চুক্তি বা চাকরির নিয়োগপত্র স্ক্যান করে অযৌক্তিক শর্ত ও ফাঁকি চিহ্নিত করুন। এছাড়াও সরকারি আবেদনের পূর্বে নামের বানান ও সংখ্যার ত্রুটি যাচাই করে লাল কালিতে মার্ক করুন।
          </p>
        </div>
        <div className="shrink-0 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm hidden md:block">
          <ClipboardCheck className="w-16 h-16 text-violet-300 animate-pulse" />
        </div>
      </div>

      {/* Section Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-0.5">
        <button
          onClick={() => setActiveTab("agreement")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "agreement"
              ? "border-violet-600 text-violet-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          📄 আইনি চুক্তিপত্র ঝুঁকি স্ক্যানার (Risk Scanner)
        </button>
        <button
          onClick={() => setActiveTab("verification")}
          className={`pb-3 px-5 text-xs font-black border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "verification"
              ? "border-violet-600 text-violet-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🔍 আবেদনপত্র বানান ও তথ্য ক্রস-চেকার (NID Verify)
        </button>
      </div>

      {/* SUBSECTION 1: LEGAL AGREEMENT RISK SCANNER */}
      {activeTab === "agreement" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          
          {/* Left panel: Inputs */}
          <div className="lg:col-span-5 bg-white border border-slate-150 rounded-3xl p-5 shadow-3xs space-y-4 text-left">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-violet-600" />
              <span>১. চুক্তিপত্রের ধরণ ও ফাইল</span>
            </h4>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">চুক্তির ধরণ নির্বাচন করুন</label>
                <select
                  value={agreementType}
                  onChange={(e) => setAgreementType(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden font-bold cursor-pointer"
                >
                  <option value="rent">বাসা ভাড়া চুক্তিপত্র (Lease/Rent Agreement)</option>
                  <option value="employment">চাকরির নিয়োগপত্র (Employment Contract)</option>
                  <option value="shop_sale">দোকান বা ব্যবসা হস্তান্তর চুক্তিপত্র</option>
                </select>
              </div>

              {/* Picture upload of contract */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">চুক্তিপত্রের ছবি তুলুন/আপলোড করুন (ঐচ্ছিক)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-5 text-center relative hover:border-violet-500 transition-colors cursor-pointer">
                  {!image ? (
                    <div className="space-y-1.5 py-2">
                      <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 block">ক্যামেরা বা গ্যালারি থেকে চুক্তিপত্রের স্পষ্ট ছবি দিন</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, false)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="relative group">
                      <img src={image} alt="Agreement preview" className="w-full max-h-40 object-cover rounded-xl" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-xl">
                        <button 
                          onClick={() => setImage(null)}
                          className="p-1.5 bg-red-600 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                        >
                          মুছে ফেলুন
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-500">এক ক্লিকে নমুনা চুক্তি পরীক্ষা করুন:</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAgreementType("rent");
                      setDocText("১. ভাড়াটিয়া যেকোনো সময় বাসা ছাড়লে ৫০,০০০ টাকা জামানত সম্পূর্ণ বাজেয়াপ্ত করা হইবে এবং কোনো নোটিশ ছাড়াই মালিক তাৎক্ষণিক বাসা খালি করার নির্দেশ দিতে পারিবেন। প্রতি ৬ মাস পর ২০% ভাড়া বৃদ্ধি পাইবে।");
                    }}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer"
                  >
                    নমুনা: ঝুঁকিপূর্ণ বাসা ভাড়া চুক্তি
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAgreementType("employment");
                      setDocText("৩. কোম্পানি যেকোনো কর্মীকে কোনো পূর্ব নোটিশ ছাড়াই চাকরিচ্যুত করিতে পারিবে এবং বকেয়া বেতন বা সার্ভিস বেনিফিট দাবি করা যাইবে না। চাকরি ছাড়িলে ২ লক্ষ টাকা জরিমানা দিতে হইবে।");
                    }}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer"
                  >
                    নমুনা: চাকরির নিয়োগপত্র শর্ত
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">চুক্তিপত্রের মূল লেখা (টাইপ বা কপি-পেস্ট করুন)</label>
                <textarea
                  rows={4}
                  placeholder="যেমন: ৩. চাকরিচ্যুত করার পূর্বে কোনো নোটিশ দেওয়া হইবে না এবং কোনো জামানত ফেরতযোগ্য হইবে না..."
                  value={docText}
                  onChange={(e) => setDocText(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden leading-normal font-mono"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-700 font-semibold bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                {errorMsg}
              </p>
            )}

            <button
              onClick={handleAgreementRiskScan}
              disabled={riskLoading || (!image && !docText)}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {riskLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>আইনি ধারা ও ঝুঁকি বিশ্লেষণ করা হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>চুক্তিপত্রের ধারা ও ঝুঁকি স্ক্যান করুন</span>
                </>
              )}
            </button>
          </div>

          {/* Right panel: Outputs */}
          <div className="lg:col-span-7 space-y-6">
            
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 flex items-center gap-3 shadow-3xs animate-bounce text-left">
                <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                <span className="text-xs font-black">{successMsg}</span>
              </div>
            )}

            {riskResult ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-3xs space-y-4 text-left animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span>🛡️ স্ক্যানার রিপোর্ট ও ঝুঁকি বিশ্লেষণ</span>
                  </span>
                  <span className="text-[10px] font-black text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full border border-violet-100">সম্পন্ন</span>
                </div>

                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs font-mono text-slate-800 leading-relaxed max-h-[350px] overflow-y-auto whitespace-pre-wrap">
                  {riskResult}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center space-y-2 min-h-[160px] flex flex-col justify-center items-center">
                <FileSearch className="w-10 h-10 text-violet-200" />
                <p className="text-xs font-black text-slate-700">কোনো চুক্তিপত্র স্ক্যান করা হয়নি</p>
                <p className="text-[10px] text-slate-400 max-w-sm">বামে বাড়ি ভাড়া বা নিয়োগপত্রের ছবি বা চুক্তিপত্র কপি-পেস্ট করে "স্ক্যান করুন" বাটনে ক্লিক করুন। এটি গোপন বা ক্ষতিকর আইনি শর্ত সহজে ব্যাখ্যা করবে।</p>
              </div>
            )}

            {/* Firebase cloud storage records */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-3xs space-y-4 text-left">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-1.5 border-b border-slate-100 flex justify-between">
                <span>📋 পূর্ববর্তী চুক্তিপত্র ও ফর্ম নিরীক্ষা হিস্ট্রি</span>
                <span className="text-[10px] text-slate-400 font-bold">{scanLogs.length}টি ফাইল স্ক্যানড</span>
              </h4>

              {scanLogs.length > 0 ? (
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {scanLogs.map((log) => (
                    <div key={log.id} className="border border-slate-150 rounded-2xl p-3 bg-slate-50/40 text-xs flex justify-between items-center gap-4">
                      <div className="space-y-1">
                        <p className="font-black text-slate-800">{log.title}</p>
                        <p className="text-[10px] text-slate-400">নিরীক্ষার তারিখ: {log.date}</p>
                      </div>
                      <span className="text-[9px] font-black bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full border border-violet-100 uppercase shrink-0">
                        সুরক্ষিত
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

      {/* SUBSECTION 2: FORM CROSS-CHECK VERIFICATION */}
      {activeTab === "verification" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          
          {/* Left inputs */}
          <div className="lg:col-span-5 bg-white border border-slate-150 rounded-3xl p-5 shadow-3xs space-y-4 text-left">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center gap-1.5">
              <PenTool className="w-4 h-4 text-violet-600" />
              <span>১. আবেদন ফর্ম ও মূল ডকুমেন্ট</span>
            </h4>

            <div className="space-y-3">
              
              {/* Optional verification NID scanner image */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">মূল এনআইডি/পাসপোর্ট/সনদের ছবি (ঐচ্ছিক)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center relative hover:border-violet-500 transition-colors cursor-pointer">
                  {!formImage ? (
                    <div className="space-y-1 py-1">
                      <Camera className="w-5 h-5 text-violet-600 mx-auto mb-1" />
                      <span className="text-[10px] font-bold text-slate-700 block">জাতীয় পরিচয়পত্রের ছবি দিন</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, true)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  ) : (
                    <div className="relative group">
                      <img src={formImage} alt="NID/Doc preview" className="w-full max-h-32 object-cover rounded-xl" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-xl">
                        <button 
                          onClick={() => setFormImage(null)}
                          className="p-1 bg-red-600 text-white text-[9px] rounded-md cursor-pointer"
                        >
                          মুছুন
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFormText("Applicant Name: Md. Abul Kashem, Father's Name: Md. Abdul Karim, DOB: 15/07/1990, NID: 1990261234567");
                    setOriginalDocText("Name: Mohammad Abul Quashem, Father: Md. Abdul Korim, DOB: 15/08/1990, NID: 1990261234567");
                  }}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-violet-50 border border-slate-200 hover:border-violet-300 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer"
                >
                  নমুনা: পাসপোর্ট ও এনআইডি বানান অমিল পরীক্ষা
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">অনলাইন ফর্মে পূরণ করা তথ্য (Paste Application Form Details) *</label>
                <textarea
                  rows={3}
                  placeholder="যেমন: আবেদনকারীর নাম: মোঃ আবুল কাশেম, পিতার নাম: মোঃ আব্দুল করিম, জন্ম তারিখ: ১৫/০৭/১৯৯০..."
                  value={formText}
                  onChange={(e) => setFormText(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden leading-normal font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">মূল এনআইডি/জন্ম সনদের টাইপকৃত তথ্য (NID/Birth Certificate Text)</label>
                <textarea
                  rows={3}
                  placeholder="যেমন: নাম: মোহাম্মদ আবুল কাসেম, পিতার নাম: মোহাম্মদ আব্দুল করিম, জন্ম তারিখ: ১৫/০৮/১৯৯০..."
                  value={originalDocText}
                  onChange={(e) => setOriginalDocText(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden leading-normal font-mono"
                />
              </div>

            </div>

            <button
              onClick={handleFormVerification}
              disabled={verifyLoading || !formText}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1.5"
            >
              {verifyLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>বানান ও তথ্য ক্রস-চেক হচ্ছে...</span>
                </>
              ) : (
                <>
                  <ClipboardCheck className="w-4 h-4" />
                  <span>তথ্য ক্রস-চেক ও যাচাই করুন</span>
                </>
              )}
            </button>
          </div>

          {/* Right outputs */}
          <div className="lg:col-span-7 space-y-6">
            
            {verificationResult ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-3xs space-y-4 text-left animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1">
                    <BadgeAlert className="w-4 h-4 text-red-600" />
                    <span>🔍 বানান ও তথ্য অমিল রির্পোট</span>
                  </span>
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 uppercase">যাচাইকৃত</span>
                </div>

                <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs font-mono text-slate-800 leading-relaxed max-h-[350px] overflow-y-auto whitespace-pre-wrap">
                  {verificationResult}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center space-y-2 min-h-[160px] flex flex-col justify-center items-center">
                <PenTool className="w-10 h-10 text-violet-200" />
                <p className="text-xs font-black text-slate-700">কোনো ফর্ম ক্রস-চেক করা হয়নি</p>
                <p className="text-[10px] text-slate-400 max-w-sm">বামে পাসপোর্ট বা ই-পর্চা আবেদন ফর্মে পূরণ করা লেখা এবং মূল এনআইডি/জন্ম সনদের লেখা যুক্ত করে "যাচাই করুন" বাটনে ক্লিক করুন। এটি বানান ও জন্ম তারিখের ত্রুটি সহজে ধরিয়ে দেবে।</p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
