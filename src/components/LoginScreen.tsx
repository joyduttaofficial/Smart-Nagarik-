import React, { useState, useEffect } from "react";
import {
  auth,
  db,
  signInWithEmailAndPassword
} from "../lib/firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { ShieldCheck, LogIn, AlertCircle, Lock, ArrowLeft } from "lucide-react";
import AppLogo from "./AppLogo";

interface LoginScreenProps {
  onLoginSuccess: (user: any, isAdmin: boolean) => void;
  branding?: any;
  onGoBackToLanding?: () => void;
}

const SUPER_ADMIN_EMAILS = ["joydutta398878@gmail.com", "moderninnovix@gmail.com"];

export default function LoginScreen({ onLoginSuccess, branding, onGoBackToLanding }: LoginScreenProps) {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const currentBranding = branding || (() => {
    const local = localStorage.getItem("platform_branding");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        console.warn("Failed to parse local branding in LoginScreen:", e);
      }
    }
    return {
      appName: "Smart Nagorik",
      appSubtitle: "Super Admin Control Portal",
      logoIcon: "Building2",
      primaryColor: "#006A4E",
      logoUrl: "",
      logoSource: "permanent"
    };
  })();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const verifySuperAdminAccess = async (signedInUser: any): Promise<boolean> => {
    const userEmail = (signedInUser?.email || "").toLowerCase();
    if (SUPER_ADMIN_EMAILS.includes(userEmail)) {
      return true;
    }
    if (userEmail) {
      try {
        const docId = signedInUser.email.replace(/[\.\#\$\[\]]/g, "_");
        const userDocSnap = await getDoc(doc(db, "users", docId));
        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          if (["Super Admin", "Admin", "Manager", "Moderator"].includes(data.role)) {
            return true;
          }
        }
      } catch (err) {
        console.warn("Admin role check error:", err);
      }
    }
    return false;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const allowed = await verifySuperAdminAccess(userCredential.user);
      if (!allowed) {
        await signOut(auth);
        setError(
          "দুঃখিত, এই লগইন প্যানেলটি শুধুমাত্র সুপার এডমিনের জন্য। সাধারণ ব্যবহারকারীদের কোনো লগইন বা সাইন-আপ ছাড়াই ওয়েবসাইটের সকল সুবিধা উন্মুক্ত রয়েছে।"
        );
        return;
      }
      onLoginSuccess(userCredential.user, true);
    } catch (err: any) {
      let errorMsg = "অনাকাঙ্ক্ষিত ত্রুটি ঘটেছে। আবার চেষ্টা করুন।";
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errorMsg = "সুপার এডমিন ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।";
      } else if (err.code === "auth/too-many-requests") {
        errorMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
        {/* Bangladesh Flag Green Header */}
        <div className="p-6 bg-[#006A4E] text-white text-center border-b-2 border-[#F42A41]">
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/25 p-0.5 overflow-hidden">
              <AppLogo
                iconName={currentBranding.logoIcon}
                logoUrl={currentBranding.logoUrl}
                usePermanent={currentBranding.logoSource !== "custom"}
                className="w-full h-full rounded-xl"
              />
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200 mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>Super Admin Access Only · সুপার এডমিন লগইন</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">Smart Nagorik</h1>
          <p className="text-xs text-emerald-100 mt-1">
            Only authorized Super Admin can sign in to manage analytics & CMS
          </p>
        </div>

        {/* Form Area */}
        <div className="p-6 md:p-7 space-y-5">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-left">
            <ShieldCheck className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
            <p className="text-xs text-emerald-950 leading-relaxed">
              <span className="font-bold block">সাধারণ ব্যবহারকারীদের লগইন প্রয়োজন নেই:</span>
              যেকোনো নাগরিক কোনো অ্যাকাউন্ট বা সাইন-আপ ছাড়াই ওয়েবসাইটের সকল টুল সরাসরি ব্যবহার করতে পারবেন। এই লগইন শুধুমাত্র সুপার এডমিনের জন্য।
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">
                Super Admin Email (সুপার এডমিন ইমেইল)
              </label>
              <input
                type="email"
                required
                placeholder="admin@moderninnovix.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#006A4E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">
                Password (পাসওয়ার্ড)
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-[#006A4E]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#006A4E] hover:bg-[#00523C] disabled:bg-slate-300 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? "যাচাই করা হচ্ছে..." : "সুপার এডমিন লগইন করুন (Sign In)"}</span>
            </button>
          </form>

          {onGoBackToLanding && (
            <button
              type="button"
              onClick={onGoBackToLanding}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>হোমপেজে ফিরে যান (লগইন ছাড়াই ব্যবহার করুন)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
