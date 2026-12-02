import React, { useEffect, useState } from "react";
import { Megaphone, ExternalLink, Sparkles, ShieldCheck } from "lucide-react";
import { db } from "../lib/firebase";
import { collection, getDocs, doc, updateDoc, increment } from "firebase/firestore";

export interface AdCampaign {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  targetUrl: string;
  active: boolean;
  sponsorBadge: string;
  impressions: number;
  clicks: number;
}

const DEFAULT_BANNER: AdCampaign = {
  id: "default-ad-1",
  title: "ডিজিটাল ড্রাইভিং লাইসেন্স ও ই-পর্চা সেবা এখন আরও সহজ!",
  subtitle: "ঘরে বসেই ই-পর্চা নামজারি ও বিআরটিএ ড্রাইভিং লাইসেন্স স্ট্যাটাস যাচাই করুন অফিশিয়াল সরকারি পোর্টালে।",
  imageUrl: "https://images.unsplash.com/photo-1577495508048-b635879837f1?w=800&auto=format&fit=crop&q=80",
  targetUrl: "https://eporchia.gov.bd",
  active: true,
  sponsorBadge: "সরকারী গণবিজ্ঞপ্তি",
  impressions: 1250,
  clicks: 340
};

export default function AdBanner() {
  const [activeAd, setActiveAd] = useState<AdCampaign>(DEFAULT_BANNER);

  useEffect(() => {
    async function fetchAdCampaigns() {
      try {
        const querySnapshot = await getDocs(collection(db, "ad_campaigns"));
        const ads: AdCampaign[] = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.active) {
            ads.push({ id: docSnap.id, ...data } as AdCampaign);
          }
        });
        if (ads.length > 0) {
          const selected = ads[Math.floor(Math.random() * ads.length)];
          setActiveAd(selected);

          // Increment impression count silently
          try {
            const adRef = doc(db, "ad_campaigns", selected.id);
            await updateDoc(adRef, { impressions: increment(1) });
          } catch (e) {
            // Ignore if doc permissions restrict
          }
        }
      } catch (e) {
        // Fallback to default banner
      }
    }
    fetchAdCampaigns();
  }, []);

  const handleBannerClick = async () => {
    if (activeAd.id !== "default-ad-1") {
      try {
        const adRef = doc(db, "ad_campaigns", activeAd.id);
        await updateDoc(adRef, { clicks: increment(1) });
      } catch (e) {
        // Ignore
      }
    }
    window.open(activeAd.targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="my-6 bg-gradient-to-r from-emerald-900 via-[#006A4E] to-slate-900 rounded-2xl p-4 sm:p-5 text-white shadow-lg relative overflow-hidden group">
      {/* Decorative background glow */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
      
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-extrabold uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Megaphone className="w-3 h-3 text-amber-400" />
              {activeAd.sponsorBadge || "বিজ্ঞাপন / স্পন্সরড"}
            </span>
            <span className="text-[9px] font-bold text-slate-300 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              ভেরিফাইড নাগরিক ক্যাম্পেইন
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-black text-white leading-snug">
            {activeAd.title}
          </h3>

          <p className="text-xs text-slate-200 leading-relaxed font-medium line-clamp-2">
            {activeAd.subtitle}
          </p>
        </div>

        <button
          onClick={handleBannerClick}
          className="w-full sm:w-auto px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shrink-0 active:scale-98"
        >
          <span>বিস্তারিত দেখুন / ভিজিট করুন</span>
          <ExternalLink className="w-4 h-4 text-slate-950" />
        </button>
      </div>
    </div>
  );
}
