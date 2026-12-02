import React, { useState } from "react";
import { GOVT_PORTAL_SERVICES, GovtPortalService } from "../data/govtServices";
import { ExternalLink, Search, ShieldCheck, Car, Building2, Receipt, Award, Heart, BookOpen, Star } from "lucide-react";

interface GovtDirectoryGridProps {
  onBookmarkToggle?: (serviceId: string) => void;
  bookmarkedIds?: string[];
  lang?: "bn" | "en";
}

export default function GovtDirectoryGrid({ onBookmarkToggle, bookmarkedIds = [], lang = "bn" }: GovtDirectoryGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = lang === "en" ? [
    { id: "all", label: "All Govt Services", icon: <Building2 className="w-4 h-4" /> },
    { id: "driving", label: "🚗 Driving License & BRTA", icon: <Car className="w-4 h-4" /> },
    { id: "land", label: "🌾 Land & e-Porchia Mutation", icon: <Building2 className="w-4 h-4" /> },
    { id: "vat", label: "💰 e-VAT & Income Tax", icon: <Receipt className="w-4 h-4" /> },
    { id: "nid_passport", label: "🆔 NID & e-Passport", icon: <Award className="w-4 h-4" /> },
    { id: "health", label: "🏥 Health & Hospitals", icon: <Heart className="w-4 h-4" /> },
    { id: "education", label: "🏫 Education & Exam Results", icon: <BookOpen className="w-4 h-4" /> }
  ] : [
    { id: "all", label: "সকল সরকারি সেবা", icon: <Building2 className="w-4 h-4" /> },
    { id: "driving", label: "🚗 ড্রাইভিং লাইসেন্স ও বিআরটিএ", icon: <Car className="w-4 h-4" /> },
    { id: "land", label: "🌾 ভূমি ও ই-পর্চা নামজারি", icon: <Building2 className="w-4 h-4" /> },
    { id: "vat", label: "💰 ই-ভ্যাট ও আয়কর রিটার্ন", icon: <Receipt className="w-4 h-4" /> },
    { id: "nid_passport", label: "🆔 এনআইডি ও ই-পাসপোর্ট", icon: <Award className="w-4 h-4" /> },
    { id: "health", label: "🏥 স্বাস্থ্য ও চিকিৎসা", icon: <Heart className="w-4 h-4" /> },
    { id: "education", label: "🏫 শিক্ষা ও বোর্ড রেজাল্ট", icon: <BookOpen className="w-4 h-4" /> }
  ];

  const filteredServices = GOVT_PORTAL_SERVICES.filter((service) => {
    const matchesCategory = activeCategory === "all" || service.category === activeCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      service.nameBangla.toLowerCase().includes(query) ||
      service.nameEnglish.toLowerCase().includes(query) ||
      service.descriptionBangla.toLowerCase().includes(query) ||
      service.descriptionEnglish.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 text-left animate-fade-in max-w-5xl mx-auto pb-12">
      {/* HEADER TITLE */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#006A4E] block mb-1">
              {lang === "en" ? "Assalamu Alaikum & Nomoshkar! · 🇧🇩 OFFICIAL DIRECTORY OF THE GOVERNMENT OF BANGLADESH" : "আসসালামু আলাইকুম ও নমস্কার! · 🇧🇩 গণপ্রজাতন্ত্রী বাংলাদেশ সরকার অফিশিয়াল ডিরেক্টরি"}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
              {lang === "en" ? "Smart Bangladesh National Citizen Services Portal & Official Directory" : "স্মার্ট বাংলাদেশ জাতীয় গণসেবা পোর্টাল ও অফিশিয়াল লিংক হাব"}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-50 text-[#006A4E] border border-emerald-200/80 px-3 py-1.5 rounded-xl text-xs font-black shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
            <span>{lang === "en" ? "Verified Govt URLs" : "ভেরিফাইড সরকারি ইউআরএল"}</span>
          </div>
        </div>

        {/* SEARCH INPUT */}
        <div className="relative">
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "en" ? "Search Driving License, e-Porchia, e-VAT, NID, or Govt Portals..." : "ড্রাইভিং লাইসেন্স, ই-পর্চা, ই-ভ্যাট, এনআইডি বা সরকারি পোর্টাল খুঁজুন..."}
            className="w-full bg-slate-50 border border-slate-200 focus:border-[#006A4E] focus:bg-white rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-900 outline-none transition-all placeholder-slate-400"
          />
        </div>
      </div>

      {/* CATEGORY FILTER TABS */}
      <div className="flex overflow-x-auto whitespace-nowrap gap-2 pb-2 scrollbar-thin snap-x">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer snap-start shrink-0 flex items-center gap-2 ${
              activeCategory === cat.id
                ? "bg-[#006A4E] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-950"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* SERVICE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServices.map((service) => {
          const isBookmarked = bookmarkedIds.includes(service.id);
          return (
            <div
              key={service.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 hover:border-[#006A4E] hover:shadow-[0_8px_30px_rgb(0,106,78,0.08)] transition-all duration-300 flex flex-col justify-between group relative"
            >
              <div className="space-y-3">
                {/* TOP SEAL BADGE & BOOKMARK STAR */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Official Bangladesh Govt Emblem Badge */}
                    <div className="w-8 h-8 rounded-full bg-red-600 text-amber-300 border-2 border-emerald-600 flex items-center justify-center font-black text-[10px] shadow-3xs shrink-0">
                      🇧🇩
                    </div>
                    <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-md shadow-3xs ${service.sealColor}`}>
                      {service.sealBadge}
                    </span>
                  </div>

                  {onBookmarkToggle && (
                    <button
                      onClick={() => onBookmarkToggle(service.id)}
                      title={isBookmarked ? (lang === "en" ? "Remove Bookmark" : "বুকমার্ক সরান") : (lang === "en" ? "Add Bookmark" : "বুকমার্ক যোগ করুন")}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isBookmarked ? "text-amber-500 bg-amber-50" : "text-slate-300 hover:text-amber-500"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isBookmarked ? "fill-amber-400 text-amber-500" : ""}`} />
                    </button>
                  )}
                </div>

                {/* TITLE & DESCRIPTION */}
                <div className="space-y-1 text-left">
                  <h3 className="text-sm font-black text-slate-950 group-hover:text-[#006A4E] transition-colors leading-snug">
                    {lang === "en" ? service.nameEnglish : service.nameBangla}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-bold block">
                    {lang === "en" ? service.nameBangla : service.nameEnglish}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold pt-1">
                    {lang === "en" ? service.descriptionEnglish : service.descriptionBangla}
                  </p>
                </div>
              </div>

              {/* LAUNCH PORTAL BUTTON */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-emerald-800 font-extrabold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" />
                  {lang === "en" ? "Official Portal" : "অফিশিয়াল পোর্টাল"}
                </span>
                <a
                  href={service.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-[#006A4E] hover:bg-emerald-700 text-white font-black rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs active:scale-98"
                >
                  <span>{lang === "en" ? "Visit Website" : "ওয়েবসাইটে যান"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filteredServices.length === 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-extrabold text-slate-700">
            কোনো অফিশিয়াল সরকারি পোর্টাল খুঁজে পাওয়া যায়নি।
          </p>
          <p className="text-xs text-slate-500 font-medium">
            অনুগ্রহ করে অন্য কি-ওয়ার্ড লিখে পুনরায় চেষ্টা করুন।
          </p>
        </div>
      )}
    </div>
  );
}
