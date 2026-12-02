import React, { useState } from "react";
import { PhoneCall, Mail, MapPin, Send, CheckCircle2, ShieldCheck, Headphones } from "lucide-react";
import { db } from "../lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export default function ContactUsPage() {
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderSubject, setSenderSubject] = useState("");
  const [senderMessage, setSenderMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderPhone.trim() || !senderMessage.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "support_tickets"), {
        name: senderName.trim(),
        phone: senderPhone.trim(),
        subject: senderSubject.trim() || "সাধারণ বিষয়",
        message: senderMessage.trim(),
        status: "নতুন প্রাপ্ত",
        createdAt: new Date()
      });

      setSubmitted(true);
      setSenderName("");
      setSenderPhone("");
      setSenderSubject("");
      setSenderMessage("");
      setTimeout(() => setSubmitted(false), 5000);
    } catch (e) {
      alert("বার্তা পাঠাতে ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-left animate-fade-in max-w-5xl mx-auto pb-12">
      {/* HEADER */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-[#006A4E]">
          আসসালামু আলাইকুম ও নমস্কার! · 📞 নাগরিক হেল্পডেস্ক ও সাহায্য কেন্দ্র
        </span>
        <h2 className="text-xl font-black text-slate-900 leading-tight">
          যোগাযোগ ও সাপোর্ট টিম
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed font-semibold">
          যেকোনো প্রশ্ন, প্রযুক্তিগত সমস্যা বা ফিডব্যাকের জন্য নিচের ফর্মে মেসেজ দিন অথবা সরাসরি হটলাইনে কল করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CONTACT FORM */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
          <h3 className="text-xs font-black text-[#006A4E] uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-3">
            <Mail className="w-4 h-4 text-[#006A4E]" />
            অনলাইন সাপোর্ট মেসেজ লিখুন
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase block">আপনার পুরো নাম</label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="যেমন: শরিফুল ইসলাম"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#006A4E] px-3 py-2.5 rounded-xl font-bold text-slate-900 outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase block">মোবাইল নম্বর / ইমেইল</label>
                <input
                  type="text"
                  required
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="০১৭XXXXXXXX"
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#006A4E] px-3 py-2.5 rounded-xl font-bold text-slate-900 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase block">যোগাযোগের বিষয় (Subject)</label>
              <input
                type="text"
                value={senderSubject}
                onChange={(e) => setSenderSubject(e.target.value)}
                placeholder="যেমন: ই-পর্চা ডাউনলোড বা ড্রাইভিং লাইসেন্স সহায়তা"
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#006A4E] px-3 py-2.5 rounded-xl font-bold text-slate-900 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-500 uppercase block">আপনার বক্তব্য বা প্রশ্ন</label>
              <textarea
                rows={4}
                required
                value={senderMessage}
                onChange={(e) => setSenderMessage(e.target.value)}
                placeholder="আপনার সম্যসার কথা বিস্তারিত লিখুন..."
                className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#006A4E] px-3 py-2.5 rounded-xl font-semibold text-slate-800 outline-none transition-all"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              {submitted && (
                <p className="text-[10px] text-[#006A4E] font-extrabold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#006A4E]" />
                  আপনার মেসেজ সফলভাবে পাঠানো হয়েছে! শীঘ্রই উত্তর দেওয়া হবে।
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#006A4E] hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-xl text-xs transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-2 ml-auto"
              >
                <span>বার্তা পাঠান</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* HOTLINE NUMBERS & ADDRESS */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-xs">
            <h3 className="text-xs font-black text-[#006A4E] uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
              <PhoneCall className="w-4 h-4 text-[#006A4E]" />
              জরুরি জাতীয় সরকারি হটলাইনসমূহ
            </h3>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">জাতীয় জরুরি সেবা</p>
                  <p className="text-[10px] text-slate-500 font-bold">পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স</p>
                </div>
                <span className="text-sm font-black text-[#006A4E] font-mono">৯৯৯ (999)</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">জাতীয় তথ্য ও সরকারি সেবা</p>
                  <p className="text-[10px] text-slate-500 font-bold">সকল সরকারি তথ্যের জন্য কল</p>
                </div>
                <span className="text-sm font-black text-[#006A4E] font-mono">৩৩৩ (333)</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">ভূমি সেবা হটলাইন</p>
                  <p className="text-[10px] text-slate-500 font-bold">ই-পর্চা ও নামজারি পরামর্শ</p>
                </div>
                <span className="text-sm font-black text-[#006A4E] font-mono">১৬১২২</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="font-extrabold text-slate-900">দুনীতি দমন কমিশন (দুদক)</p>
                  <p className="text-[10px] text-slate-500 font-bold">দুর্নীতি সংক্রান্ত জরুরি অভিযোগ</p>
                </div>
                <span className="text-sm font-black text-rose-600 font-mono">১০৬</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-2 shadow-xs text-xs">
            <h4 className="font-black text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#006A4E]" />
              প্রধান কার্যালয় (Headquarters)
            </h4>
            <p className="text-slate-600 leading-relaxed font-semibold">
              স্মার্ট নাগরিক ভবন, আইসিটি টাওয়ার, আগারগাঁও, শেরে বাংলা নগর, ঢাকা-১২০৭, বাংলাদেশ।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
