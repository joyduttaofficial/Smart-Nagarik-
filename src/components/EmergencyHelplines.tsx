import React from "react";
import { Phone, ShieldAlert, HeartHandshake, UserX, Landmark } from "lucide-react";

interface Helpline {
  number: string;
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
}

export default function EmergencyHelplines() {
  const helplines: Helpline[] = [
    {
      number: "৯৯৯",
      title: "জাতীয় জরুরি সেবা",
      description: "পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স সেবার জন্য যেকোনো সময় কল করুন।",
      color: "bg-rose-50 border-rose-200 text-rose-700",
      icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
    },
    {
      number: "১০৯",
      title: "নারী ও শিশু নির্যাতন প্রতিরোধ",
      description: "পারিবারিক সহিংসতা, বাল্যবিয়ে বা নির্যাতনের শিকার নারী ও শিশুদের সহায়তায় ২৪/৭ চালু।",
      color: "bg-amber-50 border-amber-200 text-amber-700",
      icon: <HeartHandshake className="w-5 h-5 text-amber-600" />,
    },
    {
      number: "১০৯৮",
      title: "শিশু সহায়তা (Child Helpline)",
      description: "বিপদাপন্ন শিশুর নিরাপত্তা ও যেকোনো প্রয়োজনে অবিলম্বে সাহায্য পাওয়ার নম্বর।",
      color: "bg-blue-50 border-blue-200 text-blue-700",
      icon: <UserX className="w-5 h-5 text-blue-600" />,
    },
    {
      number: "৩৩৩",
      title: "জাতীয় তথ্য ও নাগরিক সেবা",
      description: "সরকারি যেকোনো সেবার তথ্য, সামাজিক সমস্যার সমাধান এবং ত্রাণ সহায়তার জন্য।",
      color: "bg-emerald-50 border-emerald-200 text-emerald-700",
      icon: <Phone className="w-5 h-5 text-emerald-600" />,
    },
    {
      number: "১৬১২২",
      title: "ডিজিটাল ভূমি সেবা",
      description: "জমি জমা সংক্রান্ত যেকোনো তথ্য বা সেবা সংক্রান্ত অনুসন্ধানের জন্য কল সেন্টার।",
      color: "bg-sky-50 border-sky-200 text-sky-700",
      icon: <Landmark className="w-5 h-5 text-sky-600" />,
    },
    {
      number: "১০৬",
      title: "দুর্নীতি দমন কমিশন (দুদক)",
      description: "দুর্নীতির বিরুদ্ধে সোচ্চার হতে ও যেকোনো অভিযোগ জানাতে দুদকের হটলাইন।",
      color: "bg-violet-50 border-violet-200 text-violet-700",
      icon: <ShieldAlert className="w-5 h-5 text-violet-600" />,
    },
  ];

  return (
    <div id="emergency-section" className="space-y-6">
      <div className="border-l-4 border-rose-500 pl-4 py-1">
        <p className="text-xs font-bold text-rose-600 mb-0.5">আসসালামু আলাইকুম ও নমস্কার!</p>
        <h2 className="text-xl font-bold text-slate-800">জরুরি যোগাযোগ ও হেল্পলাইন</h2>
        <p className="text-sm text-slate-500 mt-1">
          যেকোনো বিপদ, পারিবারিক সহিংসতা, সাইবার অপরাধ বা তাৎক্ষণিক হুমকির মুখে দ্রুত সহায়তা পেতে নিচের নম্বরগুলোতে সরাসরি যোগাযোগ করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {helplines.map((help, idx) => (
          <div
            key={idx}
            className={`flex flex-col p-5 rounded-xl border ${help.color} transition-all duration-200 hover:shadow-sm`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="p-2 rounded-lg bg-white/80 shadow-xs">
                {help.icon}
              </span>
              <span className="text-2xl font-black tracking-wider">{help.number}</span>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">{help.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">{help.description}</p>
            <a
              href={`tel:${help.number}`}
              className="mt-4 inline-flex items-center justify-center gap-2 py-2 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              সরাসরি কল করুন
            </a>
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm text-slate-600 leading-relaxed">
        <p className="font-bold text-slate-800 mb-1">💡 নাগরিক তথ্য সহায়িকা:</p>
        উপরে উল্লেখিত সবকটি হেল্পলাইন নম্বর বাংলাদেশে সম্পূর্ণ <strong className="text-slate-800">টোল-ফ্রি (Toll-Free)</strong> অর্থাৎ মোবাইল বা ল্যান্ডফোন থেকে কথা বলতে কোনো অতিরিক্ত চার্জ বা ব্যালেন্স কাটা হবে না।
      </div>
    </div>
  );
}
