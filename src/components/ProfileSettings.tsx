import React, { useState, useEffect } from "react";
import { 
  User, 
  Settings, 
  Languages, 
  Moon, 
  Sun, 
  ShieldCheck, 
  Activity, 
  LogOut, 
  Check, 
  HelpCircle,
  FileCheck,
  CreditCard,
  Mail,
  UserCheck
} from "lucide-react";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";

interface ProfileSettingsProps {
  user: any;
  onLogout: () => void;
}

export default function ProfileSettings({ user, onLogout }: ProfileSettingsProps) {
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [name, setName] = useState(user?.displayName || user?.email?.split("@")[0] || "সম্মানিত নাগরিক");
  const [phone, setPhone] = useState("+৮৮০ ১৭১২-৩৪৫৬৭৮");
  const [nidNumber, setNidNumber] = useState("১৯৯৬-২৬১৫-৭৮৪০-৫৪৩২");
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load language and dark mode from local storage if exists
  useEffect(() => {
    const savedLang = localStorage.getItem("app_lang");
    if (savedLang === "en" || savedLang === "bn") {
      setLang(savedLang as "bn" | "en");
    }
    
    const savedDark = localStorage.getItem("app_dark_mode");
    if (savedDark === "true") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleLanguage = (selectedLang: "bn" | "en") => {
    setLang(selectedLang);
    localStorage.setItem("app_lang", selectedLang);
  };

  const toggleDarkMode = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    localStorage.setItem("app_dark_mode", String(newVal));
    if (newVal) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in text-left max-w-5xl mx-auto pb-12">
      
      {/* 1. Profile Top Overview Panel */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-3xs">
        <div className="flex gap-4 items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#006A4E] text-2xl font-black shrink-0 shadow-3xs">
            {name.substring(0, 2).toUpperCase()}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#006A4E]">
              {lang === "bn" ? "আসসালামু আলাইকুম ও নমস্কার!" : "Assalamu Alaikum & Nomoshkar!"}
            </p>
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              {name}
              <span className="text-[9px] font-black tracking-wider uppercase bg-emerald-50 text-[#006A4E] border border-emerald-100 px-2 py-0.5 rounded-full">
                {lang === "bn" ? "ভেরিফাইড নাগরিক" : "Verified Citizen"}
              </span>
            </h3>
            <p className="text-xs text-slate-400 flex items-center gap-1 font-bold">
              <Mail className="w-3.5 h-3.5 shrink-0" /> {user?.email || "user@smartnagorik.gov"}
            </p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 font-bold">
              <CreditCard className="w-3.5 h-3.5 shrink-0" /> NID: {nidNumber}
            </p>
          </div>
        </div>
        
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer self-start md:self-center"
        >
          <LogOut className="w-4 h-4" />
          <span>{lang === "bn" ? "লগআউট করুন" : "Logout Account"}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-[#006A4E] px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{lang === "bn" ? "প্রোফাইল তথ্য সফলভাবে আপডেট করা হয়েছে!" : "Profile details updated successfully!"}</span>
        </div>
      )}

      {/* Profile forms & settings widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Account Details Forms */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-50 pb-3">
            <h4 className="text-xs font-black text-[#006A4E] uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-4.5 h-4.5" />
              {lang === "bn" ? "১. নাগরিক অ্যাকাউন্ট ডিটেইলস" : "1. Citizen Account Details"}
            </h4>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-xs font-black text-[#006A4E] hover:text-[#004D38] transition-colors cursor-pointer"
            >
              {isEditing ? (lang === "bn" ? "বাতিল" : "Cancel") : (lang === "bn" ? "সম্পাদনা" : "Edit")}
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs font-bold">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-500">{lang === "bn" ? "পূর্ণ নাম (Full Name)" : "Full Name"}</label>
                <input
                  type="text"
                  value={name}
                  disabled={!isEditing}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 disabled:opacity-75 focus:outline-hidden focus:border-[#006A4E]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">{lang === "bn" ? "মোবাইল নম্বর (Mobile)" : "Mobile Number"}</label>
                <input
                  type="text"
                  value={phone}
                  disabled={!isEditing}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 disabled:opacity-75 focus:outline-hidden focus:border-[#006A4E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-500">{lang === "bn" ? "স্মার্ট এনআইডি নম্বর (Smart NID)" : "Smart NID Number"}</label>
                <input
                  type="text"
                  value={nidNumber}
                  disabled={!isEditing}
                  onChange={(e) => setNidNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 disabled:opacity-75 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-500">{lang === "bn" ? "অ্যাকাউন্ট ক্যাটাগরি (Citizen Type)" : "Account Type"}</label>
                <input
                  type="text"
                  value={lang === "bn" ? "সাধারণ করদাতা ও উদ্যোক্তা" : "General Taxpayer & Entrepreneur"}
                  disabled
                  className="w-full bg-slate-100/80 border border-slate-100 rounded-xl p-3 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            {isEditing && (
              <button
                type="submit"
                className="w-full py-3 bg-[#006A4E] hover:bg-emerald-800 text-white rounded-xl text-xs font-black shadow-xs transition-colors cursor-pointer"
              >
                {lang === "bn" ? "তথ্য সেভ করুন" : "Save Changes"}
              </button>
            )}
          </form>
        </div>

        {/* Right column: Configurations Language/Dark Mode */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Settings widgets */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-5">
            <h4 className="text-xs font-black text-[#006A4E] uppercase tracking-wider flex items-center gap-1.5">
              <Settings className="w-4.5 h-4.5" />
              {lang === "bn" ? "২. ভাষা ও থিম সেটিংস" : "2. Language & Theme Settings"}
            </h4>

            {/* Language Switcher */}
            <div className="flex justify-between items-center py-2.5 border-b border-slate-50">
              <div className="flex gap-2 items-center text-xs font-bold text-slate-700">
                <Languages className="w-4.5 h-4.5 text-slate-400" />
                <div>
                  <p>{lang === "bn" ? "অ্যাপের ভাষা পরিবর্তন" : "Change Language"}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{lang === "bn" ? "বাংলা অথবা ইংরেজি নির্বাচন করুন" : "Select Bangla or English"}</p>
                </div>
              </div>

              <div className="bg-slate-100 p-1 rounded-xl flex gap-1">
                <button
                  onClick={() => toggleLanguage("bn")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                    lang === "bn" 
                      ? "bg-white text-[#006A4E] shadow-3xs" 
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  বাংলা
                </button>
                <button
                  onClick={() => toggleLanguage("en")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                    lang === "en" 
                      ? "bg-white text-[#006A4E] shadow-3xs" 
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Dark Mode Switcher */}
            <div className="flex justify-between items-center py-2.5">
              <div className="flex gap-2 items-center text-xs font-bold text-slate-700">
                {darkMode ? <Moon className="w-4.5 h-4.5 text-amber-500" /> : <Sun className="w-4.5 h-4.5 text-amber-600 animate-spin" />}
                <div>
                  <p>{lang === "bn" ? "নাইট মোড (ডার্ক মোড)" : "Night Mode (Dark Mode)"}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{lang === "bn" ? "কম আলোতে চোখ ভালো রাখতে" : "Better readability in dim light"}</p>
                </div>
              </div>

              <button
                onClick={toggleDarkMode}
                className={`w-14 h-7 rounded-full p-1 transition-colors duration-300 relative cursor-pointer flex items-center ${
                  darkMode ? "bg-emerald-600 justify-end" : "bg-slate-200 justify-start"
                }`}
              >
                <div className="w-5.5 h-5.5 rounded-full bg-white shadow-md flex items-center justify-center">
                  {darkMode ? <Moon className="w-3.5 h-3.5 text-emerald-600" /> : <Sun className="w-3.5 h-3.5 text-amber-600" />}
                </div>
              </button>
            </div>
          </div>

          {/* Quick Analytics & Activity info */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-[#006A4E]" />
              {lang === "bn" ? "নাগরিক ড্যাশবোর্ড পরিসংখ্যান" : "Dashboard Usage Statistics"}
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-xl text-left space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{lang === "bn" ? "সংরক্ষিত দলিল" : "Documents Saved"}</p>
                <p className="text-lg font-black text-slate-800">৪ টি</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-left space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{lang === "bn" ? "নিরাপত্তা স্কোর" : "Security Score"}</p>
                <p className="text-lg font-black text-emerald-700">১০০%</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-left space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {lang === "bn" ? "ডিজিটাল আইডি কার্ড লিঙ্কিং" : "Digital ID Linked"}
              </p>
              <p className="text-xs font-extrabold text-[#006A4E]">{lang === "bn" ? "স্মার্ট এনআইডি ও ই-টিন ভেরিফাইড" : "Smart NID & e-TIN Verified"}</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
