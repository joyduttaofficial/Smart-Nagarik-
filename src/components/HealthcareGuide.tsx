import React, { useState } from "react";
import { 
  Heart, 
  Search, 
  MapPin, 
  FileText, 
  AlertCircle, 
  PhoneCall, 
  CheckCircle2, 
  Clock, 
  Stethoscope, 
  Clipboard, 
  UserCheck, 
  PlusCircle, 
  HelpCircle,
  Building2,
  BookmarkCheck
} from "lucide-react";

interface Hospital {
  id: string;
  nameBangla: string;
  nameEnglish: string;
  location: string;
  type: string;
  ticketFee: string;
  helpline: string;
  services: string[];
}

export default function HealthcareGuide() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"directory" | "free-medicine" | "emergency">("directory");
  
  // Government Subsidized Medicine Access Steps
  const [nidSubmitted, setNidSubmitted] = useState(false);
  const [prescriptionVerified, setPrescriptionVerified] = useState(false);
  const [dispensaryVisited, setDispensaryVisited] = useState(false);

  // Sample database of Bangladesh Government Hospitals
  const governmentHospitals: Hospital[] = [
    {
      id: "dmch",
      nameBangla: "ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)",
      nameEnglish: "Dhaka Medical College Hospital",
      location: "ঢাকা, বাংলাদেশ",
      type: "টারশিয়ারি লেভেল রেফারেল হাসপাতাল",
      ticketFee: "১০ টাকা (১০ BDT)",
      helpline: "০২-৫৫১৬৭১৭১",
      services: [
        "২৪ ঘণ্টা জরুরি চিকিৎসা সেবা",
        "আউটডোর ও ইনডোর চিকিৎসা সেবা",
        "বিনামূল্যে বা স্বল্পমূল্যে সরকারি জরুরি ওষুধ সরবরাহ",
        "উন্নত কার্ডিওলজি, বার্ন ইউনিট ও নিউরোসার্জারি সেবা"
      ]
    },
    {
      id: "ssmc",
      nameBangla: "স্যার সলিমুল্লাহ মেডিকেল কলেজ ও মিটফোর্ড হাসপাতাল",
      nameEnglish: "Sir Salimullah Medical College & Mitford Hospital",
      location: "মিটফোর্ড রোড, ঢাকা",
      type: "মেডিকেল কলেজ হাসপাতাল",
      ticketFee: "১০ টাকা (১০ BDT)",
      helpline: "০২-৭৩১৯১৮১",
      services: [
        "২৪ ঘণ্টা জরুরি ও আইসিইউ সেবা",
        "আউটডোর টিকিট কাউন্টার (সকাল ৮:০০ - দুপুর ২:৩০)",
        "সরকারি ওষুধ বিতরণ কাউন্টার",
        "শিশু রোগ ও হৃদরোগ সংক্রান্ত বিভাগ"
      ]
    },
    {
      id: "shnibh",
      nameBangla: "শেখ হাসিনা জাতীয় বার্ন ও প্লাস্টিক সার্জারি ইনস্টিটিউট",
      nameEnglish: "Sheikh Hasina National Institute of Burn & Plastic Surgery",
      location: "চানখাঁরপুল, ঢাকা",
      type: "বিশেষায়িত বার্ন কেয়ার ইনস্টিটিউট",
      ticketFee: "১৫ টাকা (১৫ BDT)",
      helpline: "০২-২২৩৩৬৩১৯১",
      services: [
        "বিশ্বের বৃহত্তম বার্ন কেয়ার ও প্লাস্টিক সার্জারি হাসপাতাল",
        "জরুরি ক্ষত ও পুড়ে যাওয়ার চিকিৎসা",
        "বিনামূল্যে সরকারি ড্রেসিং ও স্যালাইন সহায়তা"
      ]
    },
    {
      id: "sadar-hospital",
      nameBangla: "জেলা সদর হাসপাতাল (District Sadar Hospitals)",
      nameEnglish: "District General Sadar Hospitals",
      location: "বাংলাদেশের ৬৪টি জেলা শহর",
      type: "সেকেন্ডারি কেয়ার হাসপাতাল",
      ticketFee: "১০ টাকা (১০ BDT)",
      helpline: "১৬২৬৩ (স্বাস্থ্য বাতায়ন)",
      services: [
        "মহিলা ও শিশু সাধারণ চিকিৎসা",
        "আউটডোর টিকিট কাউন্টারে ১০ টাকায় ডাক্তার সেবা",
        "বিনামূল্যে বা সাবসিডাইজড ওষুধ বিতরণ (সীমিত স্টক)"
      ]
    },
    {
      id: "upazila-health",
      nameBangla: "উপজেলা স্বাস্থ্য কমপ্লেক্স (Upazila Health Complexes)",
      nameEnglish: "Upazila Health Complex",
      location: "বাংলাদেশের সকল উপজেলা পর্যায়ে",
      type: "প্রাইমারি হেলথ কেয়ার সেন্টার",
      ticketFee: "৫ টাকা - ১০ টাকা",
      helpline: "১৬২৬৩ (২৪/৭ ফ্রি কল)",
      services: [
        "মাতৃত্বকালীন ও শিশু স্বাস্থ্য সেবা (EPI)",
        "বিনামূল্যে প্রাথমিক জরুরি ওষুধ বিতরণ",
        "জ্বর, সর্দি, পেটের পীড়া বা সাধারণ জখমের জন্য টিকিট কেটে তাৎক্ষণিক চিকিৎসা"
      ]
    }
  ];

  const filteredHospitals = governmentHospitals.filter(hospital => 
    hospital.nameBangla.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hospital.nameEnglish.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hospital.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetMedicineChecker = () => {
    setNidSubmitted(false);
    setPrescriptionVerified(false);
    setDispensaryVisited(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs text-left space-y-6">
      
      {/* Header section with Government style branding */}
      <div className="border-b border-slate-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600 shrink-0">
            <Heart className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-bold text-rose-600 mb-0.5">আসসালামু আলাইকুম ও নমস্কার!</p>
            <h2 className="text-base sm:text-lg font-bold text-slate-800 font-serif flex items-center gap-2">
              🏥 সরকারি স্বাস্থ্য ও ফ্রি ওষুধ গাইড
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              বাংলাদেশ সরকারি হাসপাতাল ডিরেক্টরি, আউটডোর টিকিট কাউন্টার এবং সরকারি ফ্রি ওষুধ সংগ্রহের আইনি ও পদ্ধতিগত গাইড।
            </p>
          </div>
        </div>

        {/* Hot Quick Links */}
        <div className="flex gap-2">
          <a 
            href="tel:16263"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            স্বাস্থ্য বাতায়ন: ১৬২৬৩
          </a>
          <a 
            href="tel:999"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            জরুরি সেবা: ৯৯৯
          </a>
        </div>
      </div>

      {/* Internal Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-0.5">
        <button
          onClick={() => setActiveTab("directory")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "directory"
              ? "border-rose-600 text-rose-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🏥 সরকারি হাসপাতাল ডিরেক্টরি
        </button>
        <button
          onClick={() => setActiveTab("free-medicine")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "free-medicine"
              ? "border-rose-600 text-rose-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          💊 ফ্রি ওষুধ পাওয়ার সরকারি নিয়ম
        </button>
        <button
          onClick={() => setActiveTab("emergency")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === "emergency"
              ? "border-rose-600 text-rose-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🚨 জরুরি পরিস্থিতি প্রোটোকল
        </button>
      </div>

      {/* Directory Tab Content */}
      {activeTab === "directory" && (
        <div className="space-y-4 animate-fade-in">
          
          {/* Guidebox explaining how Outdoors (OPD) ticket counters work */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex gap-3 text-left">
            <Clipboard className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-800">আউটডোর ও ওপিডি টিকিট কাউন্টার গাইড (OPD Counter Guide):</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                বাংলাদেশের সব সরকারি হাসপাতালে আউটডোর বা বহির্বিভাগে ডাক্তার দেখাতে মাত্র <span className="font-bold text-rose-600">১০-২০ টাকা</span> মূল্যের টিকিট কাটতে হয়। সকাল ৮:০০ টা থেকে দুপুর ২:৩০ টা পর্যন্ত এই টিকিট কাউন্টারগুলো খোলা থাকে। টিকিট সংগ্রহের পর নির্ধারিত রুমে গেলেই সরকারি মেডিকেল অ্যাসিস্ট্যান্ট বা কনসালট্যান্ট আপনাকে বিনামূল্যে পরামর্শ প্রদান করবেন।
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input 
              type="text"
              placeholder="সরকারি হাসপাতাল বা উপজেলা স্বাস্থ্য কমপ্লেক্স খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-semibold"
            />
          </div>

          {/* Hospital List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHospitals.map((hospital) => (
              <div key={hospital.id} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between hover:border-slate-300 transition-all bg-white shadow-3xs">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {hospital.type}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      টিকিট ফি: {hospital.ticketFee}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-800">{hospital.nameBangla}</h3>
                  <p className="text-[10px] text-slate-400 font-mono">{hospital.nameEnglish}</p>
                  
                  <div className="flex items-center gap-1 text-[11px] text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{hospital.location}</span>
                  </div>

                  {/* Services List */}
                  <div className="pt-2 space-y-1 border-t border-slate-50">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">সেবা ও সুবিধাসমূহ:</p>
                    {hospital.services.map((service, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span>{service}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">হেল্পলাইন: {hospital.helpline}</span>
                  <a 
                    href={`tel:${hospital.helpline.replace("-", "")}`}
                    className="px-3 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    কল করুন
                  </a>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Free Medicine Tab Content */}
      {activeTab === "free-medicine" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Detailed process grid */}
          <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4 sm:p-5 space-y-4">
            <h3 className="text-xs font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wide">
              💊 সরকারি সাবসিডাইজড ও ফ্রি ওষুধ পাওয়ার ধাপে ধাপে গাইড (Subsidized Medicine Rules)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              বাংলাদেশ স্বাস্থ্য অধিদপ্তরের (DGHS) আইন অনুযায়ী, সরকারি হাসপাতালে ভর্তি বা বহির্বিভাগের (Outdoors) প্রতিটি নাগরিক টিকিট কেটে নির্ধারিত ক্যাটাগরির বেশ কিছু নিত্যপ্রয়োজনীয় ওষুধ সম্পূর্ণ বিনামূল্যে পাওয়ার অধিকারী। নিচে এর সঠিক আইনি প্রক্রিয়া দেওয়া হলো:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-white border border-slate-150 p-3.5 rounded-xl space-y-1.5 relative">
                <div className="w-6 h-6 bg-rose-100 rounded-full flex items-center justify-center text-rose-700 text-xs font-black">
                  ১
                </div>
                <h4 className="text-xs font-bold text-slate-800">জাতীয় পরিচয়পত্র (NID)</h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  হাসপাতাল ডিসপেনসারি কাউন্টারে আপনার জাতীয় পরিচয়পত্র (NID Card) উপস্থাপন করুন। এটি দিয়ে আপনার সরকারি প্রোফাইল ও রেজিস্ট্রি ম্যাচ করা হয়।
                </p>
              </div>

              <div className="bg-white border border-slate-150 p-3.5 rounded-xl space-y-1.5 relative">
                <div className="w-6 h-6 bg-rose-100 rounded-full flex items-center justify-center text-rose-700 text-xs font-black">
                  ২
                </div>
                <h4 className="text-xs font-bold text-slate-800">প্রেসক্রিপশন ভেরিফিকেশন</h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  সরকারি হাসপাতালের রেজিস্টার্ড ডাক্তারের সিল ও স্বাক্ষর সম্বলিত প্রেসক্রিপশন ভেরিফাই করতে হবে। বাইরে কোনো প্রাইভেট প্রেসক্রিপশন গ্রহণযোগ্য নয়।
                </p>
              </div>

              <div className="bg-white border border-slate-150 p-3.5 rounded-xl space-y-1.5 relative">
                <div className="w-6 h-6 bg-rose-100 rounded-full flex items-center justify-center text-rose-700 text-xs font-black">
                  ৩
                </div>
                <h4 className="text-xs font-bold text-slate-800">ডিসপেনসারি কাউন্টার</h4>
                <p className="text-[11px] text-slate-500 leading-normal">
                  প্রেসক্রিপশনটি ওপিডি ডিসপেনসারি উইন্ডোতে জমা দিন। সেখানে থাকা ফার্মাসিস্ট সরকারি স্টক থাকা সাপেক্ষে তাত্ক্ষণিকভাবে ওষুধ বুঝিয়ে দেবেন।
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Medicine Simulator */}
          <div className="border border-slate-200 rounded-xl p-4 sm:p-5 bg-white space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-slate-800">ফ্রি ওষুধ সংগ্রহের রিকোয়ারমেন্টস চেকার (Interactive Helper)</h4>
                <p className="text-[10px] text-slate-400">আপনার প্রয়োজনীয় ধাপগুলো চিহ্নিত করে ওষুধ কাউন্টারের জন্য প্রস্তুত হন</p>
              </div>
              <button 
                onClick={resetMedicineChecker}
                className="text-[10px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
              >
                রিসেট করুন
              </button>
            </div>

            <div className="space-y-3.5">
              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input 
                  type="checkbox"
                  checked={nidSubmitted}
                  onChange={(e) => setNidSubmitted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-rose-600 rounded-sm focus:ring-rose-500"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                    আমি আমার এনআইডি (NID) কার্ড সাথে নিয়েছি
                  </p>
                  <p className="text-[10px] text-slate-400">সরকারি রেজিস্ট্রি ও সাবসিডি হিসেব করার জন্য এনআইডি প্রয়োজন।</p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input 
                  type="checkbox"
                  checked={prescriptionVerified}
                  onChange={(e) => setPrescriptionVerified(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-rose-600 rounded-sm focus:ring-rose-500"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    আমার কাছে সরকারি ডাক্তারের সিল ও স্বাক্ষর সম্বলিত ভ্যালিড প্রেসক্রিপশন আছে
                  </p>
                  <p className="text-[10px] text-slate-400">হাসপাতালের বহির্বিভাগ থেকে টিকিট কেটে নেওয়া ব্যবস্থাপত্র ভেরিফাই হতে হবে।</p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input 
                  type="checkbox"
                  checked={dispensaryVisited}
                  onChange={(e) => setDispensaryVisited(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-rose-600 rounded-sm focus:ring-rose-500"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    আমি সরকারি ডিসপেনসারি (ঔষধাগার) টিকিট কাউন্টারে লাইনে দাঁড়িয়েছি
                  </p>
                  <p className="text-[10px] text-slate-400">প্রতিটি হাসপাতালে সকাল ৮টা থেকে দুপুর ২টা পর্যন্ত বিনামূল্যে ওষুধ দেওয়ার নির্ধারিত স্টক কাউন্টার থাকে।</p>
                </div>
              </label>
            </div>

            {/* Check Outcome Banner */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              {nidSubmitted && prescriptionVerified && dispensaryVisited ? (
                <div className="text-emerald-700 text-xs font-bold flex items-center gap-2">
                  <BookmarkCheck className="w-5 h-5 text-emerald-600 shrink-0 animate-bounce" />
                  অভিনন্দন! আপনার সব শর্তাবলী পূর্ণ হয়েছে। এখন ১০ টাকার টিকিটের বিনিময়ে ডিসপেনসারি থেকে সরকারি সাবসিডাইজড বা ফ্রি লাইফ সেভিং ড্রাগস সংগ্রহ করতে পারবেন।
                </div>
              ) : (
                <div className="text-slate-500 text-[11px] leading-normal">
                  👉 সরকারি ফ্রি ওষুধ সংগ্রহের প্রস্তুতি নিশ্চিত করতে উপরের তিনটি বক্সে টিক চিহ্ন দিয়ে চেক করুন।
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Emergency Protocol Tab Content */}
      {activeTab === "emergency" && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-left flex gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-red-800">জরুরি জীবনরক্ষাকারী হেল্পলাইন প্রোটোকল:</h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                যদি আপনার বা আপনার নিকটস্থ কারও কোনো জরুরি মেডিকেল সিচুয়েশন (যেমন: স্ট্রোক, হার্ট অ্যাটাক, মারাত্মক দুর্ঘটনা, প্রসবকালীন জটিলতা) তৈরি হয়, তবে এক সেকেন্ডও দ্বিধা না করে নিচে দেওয়া যেকোনো সরকারি হটলাইনে সরাসরি কল দিন। এগুলো বাংলাদেশে ২৪ ঘণ্টা সম্পূর্ণ টোল-ফ্রি (ফ্রি কল) চালু থাকে।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-3xs">
              <div className="text-left space-y-1">
                <span className="text-[9px] font-black tracking-widest text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-100 uppercase">জাতীয় জরুরি সেবা</span>
                <h4 className="text-xs font-bold text-slate-800">৯৯৯ (999 Emergency Services)</h4>
                <p className="text-[11px] text-slate-500">তাৎক্ষণিক সরকারি পুলিশ, ফায়ার সার্ভিস বা অ্যাম্বুলেন্স ডাকাতি ও সহায়তার জন্য।</p>
              </div>
              <a 
                href="tel:999"
                className="w-12 h-12 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-md hover:scale-105 transition-all shrink-0 cursor-pointer"
                title="Dial 999"
              >
                <PhoneCall className="w-5 h-5 animate-bounce" />
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-3xs">
              <div className="text-left space-y-1">
                <span className="text-[9px] font-black tracking-widest text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase">স্বাস্থ্য বাতায়ন</span>
                <h4 className="text-xs font-bold text-slate-800">১৬২৬৩ (Shasthyo Batayon)</h4>
                <p className="text-[11px] text-slate-500">এমবিবিএস ডাক্তারের মাধ্যমে বিনামূল্যে ২৪ ঘণ্টা তাৎক্ষণিক চিকিৎসা পরামর্শ পাওয়ার হটলাইন।</p>
              </div>
              <a 
                href="tel:16263"
                className="w-12 h-12 bg-[#006A4E] hover:bg-[#00523C] rounded-full flex items-center justify-center text-white shadow-md hover:scale-105 transition-all shrink-0 cursor-pointer"
                title="Dial 16263"
              >
                <PhoneCall className="w-5 h-5 animate-bounce" />
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
