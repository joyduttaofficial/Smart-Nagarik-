import React, { useState, useRef } from "react";
import { 
  ShieldAlert, 
  Upload, 
  Phone, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Loader2, 
  Copy, 
  Download, 
  Send, 
  RefreshCw,
  Clock,
  User,
  Link,
  HelpCircle,
  Smartphone,
  Check
} from "lucide-react";
import { postApiJson } from "../lib/apiClient";

interface CyberShieldProps {
  lang?: "bn" | "en";
}

export default function CyberShield({ lang = "bn" }: CyberShieldProps) {
  // Scam Scanner State
  const [scanText, setScanText] = useState("");
  const [scanImage, setScanImage] = useState<string | null>(null);
  const [scanImageName, setScanImageName] = useState<string>("");
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Complaint Generator State
  const [complaintType, setComplaintType] = useState("facebook-hacking");
  const [incidentDate, setIncidentDate] = useState("");
  const [incidentPlatform, setIncidentPlatform] = useState("");
  const [incidentDetails, setIncidentDetails] = useState("");
  
  const [generatorLoading, setGeneratorLoading] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState<string | null>(null);
  const [generatorError, setGeneratorError] = useState("");
  const [copied, setCopied] = useState(false);

  // Image upload handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setScanError(lang === "bn" ? "ফাইলের সাইজ ৫ মেগাবাইটের কম হতে হবে।" : "File size must be less than 5MB.");
        return;
      }
      setScanImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScanImage(reader.result as string);
        setScanError("");
      };
      reader.onerror = () => {
        setScanError(lang === "bn" ? "ছবি ফাইলটি পড়তে সমস্যা হয়েছে।" : "Failed to read the image file.");
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      if (file.size > 5 * 1024 * 1024) {
        setScanError(lang === "bn" ? "ফাইলের সাইজ ৫ মেগাবাইটের কম হতে হবে।" : "File size must be less than 5MB.");
        return;
      }
      setScanImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScanImage(reader.result as string);
        setScanError("");
      };
      reader.readAsDataURL(file);
    } else {
      setScanError(lang === "bn" ? "দয়া করে শুধুমাত্র ছবি আপলোড করুন।" : "Please upload image files only.");
    }
  };

  // Trigger Scam Scan
  const triggerScanText = async (overrideText?: string) => {
    const targetText = (overrideText ?? scanText).trim();
    if (!targetText && !scanImage) {
      setScanError(lang === "bn" ? "দয়া করে স্ক্যান করার জন্য কিছু টেক্সট লিখুন অথবা স্ক্রিনশট আপলোড করুন।" : "Please enter some text or upload a screenshot to scan.");
      return;
    }
    if (overrideText !== undefined) setScanText(overrideText);

    setScanLoading(true);
    setScanResult(null);
    setScanError("");

    try {
      const { ok, data } = await postApiJson<{ analysis?: string }>("/api/scan", {
        text: targetText,
        image: overrideText !== undefined ? null : scanImage
      });

      if (ok && data?.analysis) {
        setScanResult(data.analysis);
      } else {
        setScanError(data?.error || (lang === "bn" ? "স্ক্যান সম্পন্ন করা যায়নি। পুনরায় চেষ্টা করুন।" : "Could not complete scan. Please try again."));
      }
    } catch (err) {
      console.error(err);
      setScanError(lang === "bn" ? "সার্ভার সংযোগে ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।" : "Server connection failed. Please try again.");
    } finally {
      setScanLoading(false);
    }
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    await triggerScanText();
  };

  // Reset Scam Scanner
  const handleResetScan = () => {
    setScanText("");
    setScanImage(null);
    setScanImageName("");
    setScanResult(null);
    setScanError("");
  };

  // Generate Police Complaint
  const handleGenerateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDate || !incidentPlatform || !incidentDetails) {
      setGeneratorError(lang === "bn" ? "দয়া করে ফর্মের সবকটি তথ্য সঠিকভাবে পূরণ করুন।" : "Please fill in all form inputs correctly.");
      return;
    }

    setGeneratorLoading(true);
    setGeneratedLetter(null);
    setGeneratorError("");

    const displayComplaintLabel = complaintType === "facebook-hacking" 
      ? (lang === "bn" ? "ফেসবুক আইডি হ্যাকিং ও অনধিকার প্রবেশ" : "Facebook profile hijacking & unauthorized login")
      : complaintType === "blackmail" 
      ? (lang === "bn" ? "সাইবার ব্ল্যাকমেইল ও ব্যক্তিগত ছবি ফাঁসের হুমকি" : "Cyber blackmailing & threat of leak")
      : complaintType === "fake-id" 
      ? (lang === "bn" ? "ভুয়া ফেসবুক প্রোফাইল তৈরি ও অপপ্রচার" : "Fake profile impersonation & defamation")
      : complaintType === "financial-fraud" 
      ? (lang === "bn" ? "মোবাইল ব্যাংকিং/অনলাইন আর্থিক প্রতারণা" : "bKash / Nagad mobile banking fraud")
      : (lang === "bn" ? "সাইবার বুলিং ও হয়রানি" : "Cyberbullying and online harassment");

    const documentTypeParam = lang === "bn"
      ? "সাইবার অপরাধ সংক্রান্ত পুলিশ অভিযোগপত্র (PCSW / CID এর জন্য)"
      : "Cyber Crime Police Complaint Letter (for CID / Police Station in English)";

    const detailsParam = lang === "bn" ? {
      "অভিযোগের ধরণ": displayComplaintLabel,
      "ঘটনার তারিখ ও আনুমানিক সময়": incidentDate,
      "যে প্ল্যাটফর্মে ঘটেছে (অ্যাকাউন্ট লিংক/নম্বর)": incidentPlatform,
      "ঘটনার বিস্তারিত বিবরণ": incidentDetails
    } : {
      "Type of Complaint": displayComplaintLabel,
      "Date & Time of Incident": incidentDate,
      "Platform or Account Username": incidentPlatform,
      "Details of Incident": incidentDetails
    };

    try {
      const { ok, data } = await postApiJson<{ draft?: string }>("/api/draft", {
        documentType: documentTypeParam,
        details: detailsParam,
        language: lang === "bn" ? "Bangla" : "English"
      });

      if (ok && data?.draft) {
        setGeneratedLetter(data.draft);
      } else {
        setGeneratorError(data?.error || (lang === "bn" ? "অভিযোগপত্র তৈরি করা যায়নি। পুনরায় চেষ্টা করুন।" : "Could not generate complaint letter. Please try again."));
      }
    } catch (err) {
      console.error(err);
      setGeneratorError(lang === "bn" ? "সার্ভার সংযোগে ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।" : "Server connection error. Please try again.");
    } finally {
      setGeneratorLoading(false);
    }
  };

  // Copy Complaint to Clipboard
  const handleCopyComplaint = () => {
    if (generatedLetter) {
      navigator.clipboard.writeText(generatedLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Download Complaint as Text File
  const handleDownloadComplaint = () => {
    if (generatedLetter) {
      const element = document.createElement("a");
      const file = new Blob([generatedLetter], { type: "text/plain;charset=utf-8" });
      element.href = URL.createObjectURL(file);
      element.download = "cyber_police_complaint_bangladesh.txt";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="space-y-8 py-2 animate-fade-in text-left">
      {/* Upper Banner Section */}
      <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md border border-rose-500/20">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/20 text-xs font-semibold backdrop-blur-xs">
            <ShieldAlert className="w-4 h-4 text-red-100" />
            <span>{lang === "bn" ? "আসসালামু আলাইকুম ও নমস্কার! · ডিজিটাল বাংলাদেশ নিরাপত্তা কভার" : "Assalamu Alaikum & Nomoshkar! · Digital Bangladesh Security Shield"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            {lang === "bn" ? "🛡️ সাইবার নিরাপত্তা ও স্ক্যাম শিল্ড" : "🛡️ Cyber Security & Scam Shield"}
          </h2>
          <p className="text-sm text-red-100 leading-relaxed">
            {lang === "bn"
              ? "কোনো সন্দেহজনক লিংক বা ব্যাংক কলের দাবি স্ক্যান করতে চান? অথবা হ্যাকিং ও ব্ল্যাকমেইল এর বিরুদ্ধে আইনি আবেদনপত্র তৈরি করতে চান? আমাদের কৃত্রিম বুদ্ধিমত্তা আপনাকে সেকেন্ডে সঠিক আইনি সমাধান দিতে প্রস্তুত।"
              : "Want to scan a suspicious link, bank OTP claim, or WhatsApp message? Or draft an official police complaint letter for extortion/hacking? Our AI protects your security instantly."
            }
          </p>
        </div>
        <div className="shrink-0 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm hidden md:block">
          <ShieldAlert className="w-16 h-16 text-white animate-pulse" />
        </div>
      </div>

      {/* Main Grid: Scam Scanner vs Emergency Directories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Scam Scanner (Span 8) */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl p-6 shadow-3xs space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-800">
                {lang === "bn" ? "১. ফিশিং ও স্ক্যাম চেকার (Risk Analysis)" : "1. Phishing & Scam Scanner (Risk Analysis)"}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === "bn"
                  ? "মেসেজ, ওয়েবসাইট লিংক, কল বা স্ক্রিনশট আপলোড করে স্ক্যাম শনাক্ত করুন"
                  : "Detect phishing links, malicious SMS, mobile banking fraud, or screen grabs"
                }
              </p>
            </div>
          </div>

          <form onSubmit={handleScan} className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500">
                {lang === "bn" ? "এক ক্লিকে নমুনা স্ক্যাম টেস্ট করুন:" : "1-Click Sample Security Checks:"}
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: lang === "bn" ? "নকল বিকাশ লটারি SMS পরীক্ষা" : "Test Fake bKash Prize SMS",
                    text: lang === "bn"
                      ? "অভিনন্দন! আপনি ৫০,০০০ টাকা বিকাশ বোনাস জিতেছেন। টাকা পেতে এখনই আপনার পিন ও ওটিপি দিন: http://bkash-bonus-claim.xyz/otp"
                      : "URGENT: Your bKash wallet will be blocked in 24 hours! Verify PIN & OTP immediately at http://bkash-verify-bd.xyz"
                  },
                  {
                    label: lang === "bn" ? "চাকরির ভুয়া অফার লিংক যাচাই" : "Test Suspicious Job Offer Link",
                    text: lang === "bn"
                      ? "ঘরে বসে দিনে ৩০০০ টাকা আয়! রেজিস্ট্রেশনের জন্য ৫০০ টাকা পাঠান ও নিচের শর্ট লিংকে লগইন করুন: bit.ly/free-job-bd"
                      : "Congratulations! You won a part-time remote job paying $300/day. Pay 500 BDT registration fee at bit.ly/bd-job-offer"
                  },
                  {
                    label: lang === "bn" ? "আসল সরকারি পোর্টাল (eporcha.gov.bd)" : "Check Official Govt Portal (eporcha.gov.bd)",
                    text: "https://eporcha.gov.bd — Official Ministry of Land portal for Bangladesh Khatian & Mouza Map."
                  }
                ].map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    disabled={scanLoading}
                    onClick={() => triggerScanText(sample.text)}
                    className="px-2.5 py-1.5 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5">
                {lang === "bn" ? "সন্দেহজনক মেসেজ বা লিংক পেস্ট করুন" : "Paste Suspicious Message, SMS, or Link"}
              </label>
              <textarea
                value={scanText}
                onChange={(e) => setScanText(e.target.value)}
                rows={4}
                placeholder={lang === "bn" 
                  ? "যেমন: 'অভিনন্দন! আপনি ৫০,০০০ টাকা লটারি জিতেছেন। টাকা দাবি করতে এখনই এই লিংকে ক্লিক করুন: http://bkash-prize-bng.com/otp' অথবা কোনো ব্যাংক বা বিকাশ কলের দাবি এখানে লিখে দিন।"
                  : "e.g., 'Congratulations! You won 50,000 BDT lottery prize. Click to claim now: http://bkash-prize-bng.com/otp' or type bank details."
                }
                className="w-full text-xs p-3.5 border border-slate-200 rounded-2xl focus:outline-hidden focus:ring-1 focus:ring-rose-500 bg-slate-50/50 resize-y leading-relaxed text-slate-800"
              />
            </div>

            {/* Drag & Drop File Upload Area */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700">
                {lang === "bn" ? "অথবা স্ক্রিনশট ইমেজ আপলোড করুন (Optional)" : "Or Upload Screenshot Image (Optional)"}
              </label>
              <div 
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-rose-400 bg-slate-50/50 hover:bg-rose-50/10 rounded-2xl p-5 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 group"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  accept="image/*" 
                  className="hidden" 
                />
                
                {scanImage ? (
                  <div className="space-y-2">
                    <img src={scanImage} alt="Preview" className="max-h-24 mx-auto rounded-lg shadow-2xs object-contain" />
                    <p className="text-xs font-black text-emerald-600 flex items-center justify-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> {scanImageName} {lang === "bn" ? "(সংযুক্ত হয়েছে)" : "(Attached)"}
                    </p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-rose-500 transition-colors" />
                    <p className="text-xs text-slate-600 font-bold">
                      {lang === "bn" 
                        ? "এখানে স্ক্রিনশট ফাইল ড্র্যাগ করুন অথবা ব্রাউজ করুন" 
                        : "Drag & drop a screenshot here or browse files"
                      }
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {lang === "bn" ? "PNG, JPG বা JPEG (অনূর্ধ্ব ৫ মেগাবাইট)" : "PNG, JPG or JPEG (Up to 5MB)"}
                    </p>
                  </>
                )}
              </div>
            </div>

            {scanError && (
              <p className="text-xs text-red-600 font-bold bg-red-50 p-3 rounded-xl border border-red-100">
                ⚠️ {scanError}
              </p>
            )}

            <div className="flex gap-3 justify-end pt-1">
              {(scanText || scanImage || scanResult) && (
                <button
                  type="button"
                  onClick={handleResetScan}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-xl transition-colors cursor-pointer"
                >
                  {lang === "bn" ? "পুনরায় শুরু করুন" : "Start Over"}
                </button>
              )}
              <button
                type="submit"
                disabled={scanLoading}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed hover:scale-103 active:scale-97"
              >
                {scanLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {lang === "bn" ? "স্ক্যান করা হচ্ছে..." : "Scanning risks..."}
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    {lang === "bn" ? "এআই স্ক্যাম স্ক্যান করুন" : "AI Scan Scam"}
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Analysis Results Display */}
          {scanResult && (
            <div className="mt-6 border border-slate-100 rounded-2xl bg-slate-50/50 p-5 space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-rose-800 font-black text-sm pb-2 border-b border-slate-200/60">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <span>{lang === "bn" ? "🛡️ জেমিনি সাইবার ক্রাইম শিল্ড এনালাইসিস" : "🛡️ Gemini Cyber Crime Shield Analysis"}</span>
              </div>
              <div className="text-xs text-slate-700 leading-relaxed space-y-3 prose max-w-none">
                {scanResult.split("\n").map((line, index) => {
                  if (line.includes("Safe") || line.includes("নিরাপদ")) {
                    return <p key={index} className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl inline-block">✅ {line}</p>;
                  }
                  if (line.includes("Suspicious") || line.includes("সন্দেহজনক")) {
                    return <p key={index} className="text-xs font-black text-amber-700 bg-amber-50 border border-amber-100 px-3 py-2 rounded-xl inline-block">⚠️ {line}</p>;
                  }
                  if (line.includes("Dangerous") || line.includes("Scam") || line.includes("বিপজ্জনক") || line.includes("প্রতারণা")) {
                    return <p key={index} className="text-xs font-black text-rose-700 bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl inline-block">🚨 {line}</p>;
                  }
                  return <p key={index} className="my-1.5">{line}</p>;
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Emergency Helpline Numbers Directory (Span 4) */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-6 shadow-3xs space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-sm font-black text-slate-800">
              {lang === "bn" ? "📞 জরুরি সাইবার অপরাধ হেল্পলাইন" : "📞 Cyber Crime Helplines"}
            </h3>
            <p className="text-[10px] text-slate-400">
              {lang === "bn" ? "এক ক্লিকে সরাসরি সরকারি সাইবার ইউনিটে যোগাযোগ করুন" : "Direct access to emergency cyber support desks"}
            </p>
          </div>

          <div className="space-y-4">
            {/* PCSW */}
            <div className="border border-slate-100 rounded-2xl p-4 hover:bg-slate-50 transition-colors space-y-2 text-left relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 rounded-bl-full pointer-events-none group-hover:bg-rose-500/10 transition-colors"></div>
              <span className="text-[9px] font-black tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                {lang === "bn" ? "মহিলাদের জন্য ডেডিকেটেড" : "Dedicated for Women"}
              </span>
              <h4 className="text-xs font-black text-slate-800 pt-1">
                {lang === "bn" ? "পুলিশ সাইবার সাপোর্ট ফর উইমেন (PCSW)" : "Police Cyber Support for Women (PCSW)"}
              </h4>
              <p className="text-[10px] text-slate-500">
                {lang === "bn" 
                  ? "ফেক আইডি, হয়রানি, ছবি ফাঁসের বিরুদ্ধে সম্পূর্ণ গোপনীয়তা রক্ষা করে সেবা দেওয়া হয়।"
                  : "Provides strict privacy support against fake profiles, harassment, or online threats."
                }
              </p>
              <a 
                href="tel:01766678888" 
                className="mt-2 inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-transform hover:scale-103"
              >
                <Phone className="w-3.5 h-3.5" />
                {lang === "bn" ? "০১৭৬৬৬৭৮৮৮৮ এ কল করুন" : "Call 01766678888"}
              </a>
            </div>

            {/* CID Cyber Crime Hotline */}
            <div className="border border-slate-100 rounded-2xl p-4 hover:bg-slate-50 transition-colors space-y-2 text-left relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full pointer-events-none group-hover:bg-blue-500/10 transition-colors"></div>
              <span className="text-[9px] font-black tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                {lang === "bn" ? "সিআইডি বাংলাদেশ" : "CID Bangladesh"}
              </span>
              <h4 className="text-xs font-black text-slate-800 pt-1">
                {lang === "bn" ? "সিআইডি সাইবার পুলিশ সেন্টার (CPC)" : "CID Cyber Police Center (CPC)"}
              </h4>
              <p className="text-[10px] text-slate-500">
                {lang === "bn"
                  ? "যেকোনো বড় ধরণের আইডি হ্যাকিং, ডিজিটাল জালিয়াতি বা ব্ল্যাকমেইল সংক্রান্ত অভিযোগের জন্য।"
                  : "For account hijackings, severe extortion, cyber fraud, or systemic blackmail threats."
                }
              </p>
              <a 
                href="tel:01769691522" 
                className="mt-2 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-transform hover:scale-103"
              >
                <Phone className="w-3.5 h-3.5" />
                {lang === "bn" ? "০১৭৬৯৬৯১৫২২ এ কল করুন" : "Call 01769691522"}
              </a>
            </div>

            {/* BTRC */}
            <div className="border border-slate-100 rounded-2xl p-4 hover:bg-slate-50 transition-colors space-y-2 text-left relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full pointer-events-none group-hover:bg-emerald-500/10 transition-colors"></div>
              <span className="text-[9px] font-black tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                {lang === "bn" ? "বিটিআরসি (BTRC)" : "BTRC Desk"}
              </span>
              <h4 className="text-xs font-black text-slate-800 pt-1">
                {lang === "bn" ? "বিটিআরসি অভিযোগ বা আপত্তি সেল" : "BTRC Objections & Takedown Cell"}
              </h4>
              <p className="text-[10px] text-slate-500">
                {lang === "bn"
                  ? "অনলাইন পোর্টাল থেকে আপত্তিকর কন্টেন্ট বা লিংক মুছে ফেলা সংক্রান্ত সাহায্য পেতে কল করুন।"
                  : "Assistance with removing offensive materials or blocked profiles from online portals."
                }
              </p>
              <a 
                href="tel:100" 
                className="mt-2 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-transform hover:scale-103"
              >
                <Phone className="w-3.5 h-3.5" />
                {lang === "bn" ? "১০০ (টোল-ফ্রি) ডায়াল করুন" : "Dial 100 (Toll-Free)"}
              </a>
            </div>

            {/* 999 */}
            <div className="border border-red-100 rounded-2xl p-4 bg-red-50/30 text-left relative overflow-hidden group">
              <span className="text-[9px] font-black tracking-wider text-red-700 bg-red-100 px-2 py-0.5 rounded-md border border-red-200">
                {lang === "bn" ? "জরুরি সেবা" : "Emergency"}
              </span>
              <h4 className="text-xs font-black text-slate-800 pt-1">
                {lang === "bn" ? "জাতীয় জরুরি সেবা নম্বর" : "National Emergency Helpdesk"}
              </h4>
              <p className="text-[10px] text-slate-500">
                {lang === "bn"
                  ? "যেকোনো শারীরিক ঝুঁকি, তাত্ক্ষণিক হেনস্থা বা পুলিশি সাহায্যের জন্য সরাসরি ডায়াল করুন।"
                  : "For immediate safety threats, active harassment, or direct police dispatch support."
                }
              </p>
              <a 
                href="tel:999" 
                className="mt-2 inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-2xs transition-transform hover:scale-103"
              >
                <Phone className="w-3.5 h-3.5 text-white animate-pulse" />
                {lang === "bn" ? "৯৯৯ এ কল করুন" : "Dial 999"}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Police Complaint Generator Section */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-3xs space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800">
              {lang === "bn" ? "২. অটোমেটিক সাইবার অভিযোগপত্র জেনারেটর (Police Complaint Letter)" : "2. Automated Cyber Police Complaint Generator"}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === "bn"
                ? "৪টি সাধারণ প্রশ্নের উত্তর দিন, এআই তাত্ক্ষণিকভাবে পুলিশ বা সিআইডি-তে জমা দেওয়ার আবেদনপত্র লিখে দেবে"
                : "Answer 4 quick questions. AI will instantly draft a formal police complaint for local GD or CID."
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Form Side (Span 5) */}
          <form onSubmit={handleGenerateComplaint} className="md:col-span-5 space-y-4">
            <div className="flex flex-wrap gap-1.5 pb-1">
              <button
                type="button"
                onClick={() => {
                  setComplaintType("facebook-hacking");
                  setIncidentDate(lang === "bn" ? "আজ, দুপুর ১২:৩০" : "Today, 12:30 PM");
                  setIncidentPlatform("facebook.com/user.example");
                  setIncidentDetails(
                    lang === "bn"
                      ? "আমার ব্যক্তিগত ফেসবুক অ্যাকাউন্টটি অজ্ঞাত হ্যাকার হ্যাক করে পাসওয়ার্ড পরিবর্তন করেছে এবং পরিচিতদের কাছে টাকা দাবি করছে।"
                      : "My personal Facebook account was hijacked, password changed, and the attacker is messaging my contacts asking for money via bKash."
                  );
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                {lang === "bn" ? "নমুনা: ফেসবুক হ্যাকিং অভিযোগ" : "Auto-fill: Facebook Hacking Case"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setComplaintType("financial-fraud");
                  setIncidentDate(lang === "bn" ? "গতকাল, বিকাল ৪:১৫" : "Yesterday, 4:15 PM");
                  setIncidentPlatform("017XXXXXXXX (Fraud Call)");
                  setIncidentDetails(
                    lang === "bn"
                      ? "ভুয়া কাস্টমার কেয়ার পরিচয়ে ফোন করে কৌশলে পিন/ওটিপি নিয়ে মোবাইল ব্যাংকিং অ্যাকাউন্ট থেকে টাকা হাতিয়ে নেওয়া হয়েছে।"
                      : "Fraudster impersonated mobile banking agent, tricked into sharing OTP, and stole funds."
                  );
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-700 rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                {lang === "bn" ? "নমুনা: বিকাশ/নগদ প্রতারণা" : "Auto-fill: bKash/Nagad Fraud"}
              </button>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                {lang === "bn" ? "১. কিসের মাধ্যমে অপরাধ বা হয়রানি হচ্ছে?" : "1. What is the category of cyber crime?"}
              </label>
              <select
                value={complaintType}
                onChange={(e) => setComplaintType(e.target.value)}
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-rose-500 text-slate-800 font-bold"
              >
                <option value="facebook-hacking">
                  {lang === "bn" ? "ফেসবুক / ইনস্টাগ্রাম আইডি হ্যাকিং" : "Facebook / Instagram Hijacking"}
                </option>
                <option value="blackmail">
                  {lang === "bn" ? "ছবি বা ব্ল্যাকমেইল / ব্যক্তিগত হুমকি" : "Photo-Blackmail / Personal Threat"}
                </option>
                <option value="fake-id">
                  {lang === "bn" ? "ফেক বা নকল ফেসবুক অ্যাকাউন্ট তৈরি ও অপপ্রচার" : "Fake Profile / Impersonation & Slander"}
                </option>
                <option value="financial-fraud">
                  {lang === "bn" ? "বিকার / নগদ / আর্থিক জালিয়াতি" : "bKash / Nagad / Credit Card Fraud"}
                </option>
                <option value="bullying">
                  {lang === "bn" ? "সাইবার বুলিং বা গ্রুপ মেসেজে কুৎসা রটানো" : "Cyberbullying / Public Group Harassment"}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                {lang === "bn" ? "২. ঘটনার তারিখ ও আনুমানিক সময়" : "2. Date and Approximate Time of Incident"}
              </label>
              <input
                type="text"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                placeholder={lang === "bn" ? "যেমন: ২২ আগস্ট, ২০২৬ বিকাল ৩:০০ টায়" : "e.g., August 22, 2026 at 3:00 PM"}
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-rose-500 text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                {lang === "bn" ? "৩. অভিযুক্তের প্রোফাইল লিংক, গ্রুপ বা মোবাইল নম্বর" : "3. Accused Profile Link, Group, or Mobile Number"}
              </label>
              <input
                type="text"
                value={incidentPlatform}
                onChange={(e) => setIncidentPlatform(e.target.value)}
                placeholder={lang === "bn" 
                  ? "যেমন: ফেসবুক ইউজারনেম, হোয়াটসঅ্যাপ নম্বর বা অপরাধের প্ল্যাটফর্ম লিংক" 
                  : "e.g., profile username link, whatsapp number, or suspicious phone claim"
                }
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-rose-500 text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                {lang === "bn" ? "৪. ঘটনার সংক্ষিপ্ত বিবরণ (হুমকি, দাবি বা প্রতারণার বর্ণনা)" : "4. Brief Description of Incident (threat, demand or damage description)"}
              </label>
              <textarea
                value={incidentDetails}
                onChange={(e) => setIncidentDetails(e.target.value)}
                rows={4}
                placeholder={lang === "bn"
                  ? "অভিযুক্ত ব্যক্তি কীভাবে আপনাকে ব্ল্যাকমেইল করছে বা অ্যাকাউন্ট হ্যাক করে কী ক্ষতি করছে তা সংক্ষেপে উল্লেখ করুন।"
                  : "Briefly explain how the culprit hacked your profile, what ransom they demand, or details of blackmail."
                }
                className="w-full text-xs p-3 border border-slate-200 rounded-xl bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-rose-500 resize-y text-slate-800"
                required
              />
            </div>

            {generatorError && (
              <p className="text-xs text-red-600 font-bold bg-red-50 p-2.5 rounded-xl border border-red-100">
                ⚠️ {generatorError}
              </p>
            )}

            <button
              type="submit"
              disabled={generatorLoading}
              className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed hover:scale-101 active:scale-99"
            >
              {generatorLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {lang === "bn" ? "আবেদনপত্র খসড়া হচ্ছে..." : "Drafting Complaint..."}
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  {lang === "bn" ? "অভিযোগপত্র জেনারেট করুন" : "Generate Complaint Letter"}
                </>
              )}
            </button>
          </form>

          {/* Letter Output Side (Span 7) */}
          <div className="md:col-span-7 bg-slate-50 border border-slate-100 rounded-2xl p-5 min-h-[380px] flex flex-col justify-between relative">
            {generatedLetter ? (
              <div className="space-y-4 flex flex-col justify-between h-full animate-fade-in">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                  <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    {lang === "bn" ? "আইনি খসড়া প্রস্তুত" : "Legal Draft Prepared"}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopyComplaint}
                      className="p-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg shadow-3xs transition-transform cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1 text-[10px] font-bold"
                      title={lang === "bn" ? "অনুলিপি করুন" : "Copy to Clipboard"}
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? (lang === "bn" ? "কপি হয়েছে!" : "Copied!") : (lang === "bn" ? "কপি" : "Copy")}
                    </button>
                    <button
                      onClick={handleDownloadComplaint}
                      className="p-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg shadow-3xs transition-transform cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1 text-[10px] font-bold"
                      title={lang === "bn" ? "ডাউনলোড করুন" : "Download Text File"}
                    >
                      <Download className="w-3.5 h-3.5" />
                      {lang === "bn" ? "ডাউনলোড" : "Download"}
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-4 text-slate-800 text-xs font-mono leading-relaxed whitespace-pre-wrap max-h-[350px] overflow-y-auto">
                  {generatedLetter}
                </div>

                <div className="text-[10px] text-slate-500 bg-amber-50 border border-amber-100/50 p-2.5 rounded-xl leading-relaxed">
                  💡 {lang === "bn" 
                    ? "পরবর্তী নির্দেশাবলী: এই আবেদনপত্রের প্রিন্ট কপি নিয়ে আপনার নিকটস্থ থানায়, অথবা পুলিশের PCSW বিভাগ (০১৭৬৬৬৭৮৮৮৮) বা CID সাইবার ক্রাইম ইউনিট (০১৭৬৯৬৯১৫২২) এ সরাসরি যোগাযোগ করে অভিযোগ নথিবদ্ধ করুন। স্ক্রিনশট ও চ্যাট হিস্ট্রি প্রিন্ট করে সাথে রাখুন।"
                    : "Next Steps: Print this drafted application. Visit your nearest Local Police Station or contact CID Cyber Support Cell (01769691522) or PCSW department (01766678888) to officially register the case. Print all screen proofs and chat logs."
                  }
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-16 space-y-3 h-full">
                <div className="w-12 h-12 bg-slate-200/50 text-slate-500 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h4 className="text-xs font-black text-slate-700">
                    {lang === "bn" ? "কোনো খসড়া তৈরি করা হয়নি" : "No Draft Prepared Yet"}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    {lang === "bn"
                      ? "বামে ৪টি প্রশ্নের উত্তর দিয়ে ফর্মটি পূরণ করুন এবং \"অভিযোগপত্র জেনারেট করুন\" বাটনে চাপ দিলে এখানে অফিসিয়াল ফরম্যাটে পুলিশ আবেদনপত্র জেনারেট হবে।"
                      : "Fill out the 4 fields on the left pane and click \"Generate Complaint Letter\" to draft your official format here."
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
