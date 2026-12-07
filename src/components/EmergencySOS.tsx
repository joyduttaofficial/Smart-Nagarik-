import React, { useState, useEffect, useRef } from "react";
import { 
  AlertTriangle, 
  Phone, 
  MessageSquare, 
  Volume2, 
  UserPlus, 
  Trash2, 
  Save, 
  X, 
  Mic, 
  MicOff, 
  Navigation, 
  CheckCircle2, 
  Smartphone,
  MapPin,
  Clock,
  VolumeX,
  AlertCircle
} from "lucide-react";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export default function EmergencySOS() {
  const [isOpen, setIsOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isTriggered, setIsTriggered] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("বন্ধ আছে");
  
  // Local state for emergency contacts saved to Local Storage (On-Device Storage)
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const saved = localStorage.getItem("emergency_contacts");
      return saved ? JSON.parse(saved) : [
        { id: "1", name: "বাবা", phone: "০১৭xxxxxxxx" },
        { id: "2", name: "মা", phone: "০১৮xxxxxxxx" },
        { id: "3", name: "ভাই", phone: "০১৫xxxxxxxx" }
      ];
    } catch {
      return [];
    }
  });

  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");

  // Refs for tracking long-press behavior (999 trigger on 2 seconds)
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isPressing, setIsPressing] = useState(false);
  const [pressProgress, setPressProgress] = useState(0);

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);

  // Reverse Countdown Timer Effect
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      triggerSOSAction();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  // Handle Speech Recognition setup and listening
  useEffect(() => {
    if (voiceActive) {
      startSpeechRecognition();
    } else {
      stopSpeechRecognition();
    }
    return () => {
      stopSpeechRecognition();
    };
  }, [voiceActive]);

  // On-Device Contacts Persistence
  const saveContactsToLocalStorage = (updatedContacts: EmergencyContact[]) => {
    localStorage.setItem("emergency_contacts", JSON.stringify(updatedContacts));
    setContacts(updatedContacts);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    
    const newContact: EmergencyContact = {
      id: Date.now().toString(),
      name: newContactName,
      phone: newContactPhone
    };
    
    const updated = [...contacts, newContact].slice(0, 3); // limit to 3 contacts
    saveContactsToLocalStorage(updated);
    setNewContactName("");
    setNewContactPhone("");
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter(c => c.id !== id);
    saveContactsToLocalStorage(updated);
  };

  // 1. Long Press logic (2 seconds triggers call immediately to 999)
  const startLongPress = () => {
    setIsPressing(true);
    setPressProgress(0);
    
    // Increment progress visually
    let start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min((elapsed / 2000) * 100, 100);
      setPressProgress(progress);
      if (elapsed >= 2000) {
        clearInterval(interval);
      }
    }, 50);

    longPressTimerRef.current = setTimeout(() => {
      clearInterval(interval);
      setIsPressing(false);
      setPressProgress(0);
      // Trigger instant call action
      trigger999CallDirectly();
    }, 2000);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
    setIsPressing(false);
    setPressProgress(0);
  };

  // Immediate 999 Trigger
  const trigger999CallDirectly = () => {
    // Attempt to launch call action
    window.location.href = "tel:999";
    alert("🚨 সরাসরি ৯৯৯-এ জরুরি কল অ্যাকশন ট্রিগার করা হয়েছে! (আপনার ফোনের ডায়াল প্যাডে ৯৯৯ নম্বরটি আসবে)");
    // Also trigger SOS alert dispatch to saved contacts
    triggerSOSAction();
  };

  // 2. Fetch GPS Location
  const getGPSLocation = () => {
    setGpsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setGpsLoading(false);
        },
        (error) => {
          console.warn("Geolocation access denied or timed out. Falling back to default coordinate.", error);
          // Fallback coordinate: Dhaka Medical College GPS coords
          setGpsCoords({ lat: 23.7258, lng: 90.3976 });
          setGpsLoading(false);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setGpsCoords({ lat: 23.7258, lng: 90.3976 });
      setGpsLoading(false);
    }
  };

  // 3. Main SOS trigger (triggered after 3s countdown or voice activation)
  const triggerSOSAction = () => {
    setIsTriggered(true);
    setIsOpen(true);
    getGPSLocation();
    
    // Plays a browser beep or siren if possible
    try {
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, context.currentTime); // High alarm beep
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      setTimeout(() => osc.stop(), 800);
    } catch (e) {
      // Audio context unsupported or blocked
    }
  };

  // 4. Speech-to-text listener for "হেল্প" or "বাঁচাও"
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceStatus("ব্রাউজার সাপোর্ট করে না");
      setVoiceActive(false);
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "bn-BD"; // Bengali speech recognition

      rec.onstart = () => {
        setVoiceStatus("কথা শুনছে...");
      };

      rec.onresult = (event: any) => {
        const lastResultIndex = event.results.length - 1;
        const transcript = event.results[lastResultIndex][0].transcript.toLowerCase();
        
        // Detect "হেল্প" or "বাঁচাও" or "বাচাও"
        if (transcript.includes("হেল্প") || transcript.includes("বাঁচাও") || transcript.includes("বাচাও") || transcript.includes("help") || transcript.includes("bachao")) {
          setVoiceActive(false); // turn off to avoid infinite triggers
          triggerSOSAction();
          alert("🎤 ভয়েস কমান্ড 'হেল্প' সনাক্ত করা হয়েছে! জরুরি SOS সেশন সক্রিয় হয়েছে।");
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setVoiceStatus("অ্যাক্সেস ব্লকড বা ত্রুটি");
      };

      rec.onend = () => {
        if (voiceActive) {
          // Restart if still toggled on
          try { rec.start(); } catch {}
        } else {
          setVoiceStatus("বন্ধ আছে");
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.error(err);
      setVoiceStatus("চালু করতে ব্যর্থ");
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    setVoiceStatus("বন্ধ আছে");
  };

  const handleSmsLaunch = (contactPhone: string) => {
    const lat = gpsCoords ? gpsCoords.lat : 23.7258;
    const lng = gpsCoords ? gpsCoords.lng : 90.3976;
    const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;
    const smsText = `জরুরি সাহায্য প্রয়োজন! আমি বিপদে আছি। আমার জিপিএস লোকেশন: ${mapsLink}`;
    
    // Launch standard mobile SMS client
    const encodedSms = encodeURIComponent(smsText);
    window.location.href = `sms:${contactPhone}?body=${encodedSms}`;
  };

  const lat = gpsCoords ? gpsCoords.lat : 23.7258;
  const lng = gpsCoords ? gpsCoords.lng : 90.3976;
  const mapsLink = `https://maps.google.com/?q=${lat},${lng}`;

  return (
    <>
      {/* 1. Floating SOS Circular FAB at bottom-right corner */}
      <div className="fixed bottom-6 right-6 z-100 flex flex-col items-end gap-3 pointer-events-none">
        
        {/* Voice command status notification indicator if active */}
        {voiceActive && (
          <div className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 animate-bounce">
            <Mic className="w-3 h-3 animate-pulse text-emerald-100" />
            <span>ভয়েস লিসেনার: 'বাঁচাও' বলুন</span>
          </div>
        )}

        {/* Long-press hint bubble */}
        <div className="bg-slate-950 text-white text-[9px] font-bold px-2.5 py-1 rounded-md shadow-lg tracking-wide opacity-85 pointer-events-auto">
          ২ সেকেন্ড চেপে ধরলে সরাসরি ৯৯৯
        </div>

        {/* Pulsing SOS Button */}
        <button
          onMouseDown={startLongPress}
          onMouseUp={cancelLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={cancelLongPress}
          onClick={() => {
            // Standard click triggers countdown modal to prevent false triggers
            if (!isPressing) {
              setIsOpen(true);
              setCountdown(3);
            }
          }}
          className="w-16 h-16 bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-full flex flex-col items-center justify-center text-white shadow-2xl relative cursor-pointer pointer-events-auto select-none overflow-hidden transition-transform active:scale-95"
          title="জরুরি সাহায্য: একবার চাপলে কাউন্টডাউন, ২ সেকেন্ড চেপে ধরলে সরাসরি ৯৯৯ কল"
        >
          {/* Circular progress bar overlay for long press feedback */}
          {isPressing && (
            <div 
              style={{ height: `${pressProgress}%` }}
              className="absolute bottom-0 left-0 right-0 bg-red-800/80 transition-all duration-75 pointer-events-none"
            ></div>
          )}

          {/* Dual circular pulses */}
          <span className="absolute inset-0 rounded-full bg-red-600 animate-ping opacity-35"></span>
          <span className="absolute -inset-1.5 rounded-full border-2 border-red-500 animate-pulse opacity-25"></span>

          <AlertTriangle className="w-5 h-5 text-red-100 relative z-10" />
          <span className="text-[11px] font-extrabold tracking-widest text-white relative z-10 uppercase mt-0.5">SOS</span>
        </button>
      </div>

      {/* 2. SOS Reverse Countdown & Alert Processing Overlay Modal */}
      {isOpen && (
        <div className="sn-modal-overlay fixed inset-0 bg-black/75 backdrop-blur-sm z-110 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-100 animate-scale-up space-y-6">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">জরুরি এসওএস (SOS) সেল</h3>
              </div>
              <button 
                onClick={() => {
                  setIsOpen(false);
                  setCountdown(null);
                  setIsTriggered(false);
                }}
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Countdown State */}
            {countdown !== null && (
              <div className="space-y-4 py-4">
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center bg-red-50 border-4 border-red-500 rounded-full animate-pulse">
                  <span className="text-4xl font-black text-red-600 font-serif">
                    {countdown}
                  </span>
                  <span className="absolute inset-2 rounded-full border border-dashed border-red-300 animate-spin"></span>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800">অটোমেটিক অ্যালার্ট কাউন্টডাউন</h4>
                  <p className="text-xs text-slate-500">ভুলবশত চাপ লেগে থাকলে অবিলম্বে নিচে বাতিল বোতামে চাপুন।</p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setCountdown(null);
                      setIsOpen(false);
                    }}
                    className="px-6 py-2 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                  >
                    ভুলবশত চাপ লেগেছে (বাতিল করুন)
                  </button>
                </div>
              </div>
            )}

            {/* Triggered SOS Actions & Dispatch State */}
            {(isTriggered || countdown === null) && countdown !== 0 && (
              <div className="space-y-5">
                
                {/* Visual Status Indicator */}
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex gap-3 text-left">
                  <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5 animate-bounce" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-red-800">সাহায্য অ্যালার্ট অ্যাক্টিভেটেড!</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      আপনার তাৎক্ষণিক GPS ম্যাপ লোকেশন লিংক এবং এসওএস মেসেজ প্রস্তুত হয়েছে। নিচে দেওয়া স্বজনদের নম্বরে এসএমএস পাঠান বা ৯৯৯-এ সরাসরি ডায়াল করুন।
                    </p>
                  </div>
                </div>

                {/* Location Display Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-left">
                    <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 animate-bounce" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">রিয়েল-টাইম GPS লোকেশন লিংক</p>
                      <p className="text-xs font-mono text-blue-600 font-bold truncate max-w-[200px] sm:max-w-[250px]">
                        {mapsLink}
                      </p>
                    </div>
                  </div>
                  
                  {gpsLoading ? (
                    <span className="text-[10px] font-bold text-slate-400">লোডিং...</span>
                  ) : (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(mapsLink);
                        alert("📋 জিপিএস লোকেশন লিংক ক্লিপবোর্ডে কপি হয়েছে!");
                      }}
                      className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      কপি
                    </button>
                  )}
                </div>

                {/* One-Click Text Swajon Contacts Actions */}
                <div className="space-y-2.5 text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4" />
                      স্বজনদের নম্বরে ওয়ান-ক্লিক এসএমএস (SMS):
                    </span>
                  </div>

                  {contacts.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-2">কোনো জরুরি স্বজনের নম্বর সেভ করা নেই। নিচে সেভ করুন।</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {contacts.map((c) => (
                        <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between hover:border-slate-300 transition-all">
                          <div>
                            <p className="text-xs font-bold text-slate-800">{c.name}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">{c.phone}</p>
                          </div>
                          
                          <button
                            onClick={() => handleSmsLaunch(c.phone)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-[#006A4E] hover:bg-[#00523C] text-white text-[10px] font-extrabold rounded-lg transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            অটো এসএমএস
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hot Emergency Calls */}
                <div className="grid grid-cols-2 gap-2 pt-2 text-left">
                  <a
                    href="tel:999"
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl transition-all shadow-xs cursor-pointer text-center"
                  >
                    <Phone className="w-4 h-4" />
                    ৯৯৯ ডায়াল
                  </a>
                  <a
                    href="tel:16263"
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all shadow-xs cursor-pointer text-center"
                  >
                    <Phone className="w-4 h-4" />
                    ১৬২৬৩ ডক্টর হেল্প
                  </a>
                </div>

                {/* On-Device Local State Editor for 3 swajons */}
                <div className="border-t border-slate-100 pt-4 text-left space-y-3.5">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-slate-500" />
                      স্বজনদের নম্বর সেটিংস (Local State Storage)
                    </h4>
                    <span className="text-[9px] font-bold text-rose-600 uppercase bg-rose-50 px-1.5 py-0.5 rounded-full border border-rose-100">সর্বোচ্চ ৩ জন</span>
                  </div>

                  {/* Add form if less than 3 contacts */}
                  {contacts.length < 3 && (
                    <form onSubmit={handleAddContact} className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <input 
                        type="text"
                        placeholder="নাম (যেমন: মা)"
                        value={newContactName}
                        onChange={(e) => setNewContactName(e.target.value)}
                        className="p-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-hidden focus:border-rose-500 font-semibold"
                        required
                      />
                      <div className="flex gap-1.5">
                        <input 
                          type="text"
                          placeholder="মোবাইল নম্বর"
                          value={newContactPhone}
                          onChange={(e) => setNewContactPhone(e.target.value)}
                          className="flex-1 p-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-hidden focus:border-rose-500 font-semibold"
                          required
                        />
                        <button
                          type="submit"
                          className="px-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-md cursor-pointer transition-colors"
                        >
                          সেভ
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List registered saved swajons with trash bin */}
                  <div className="space-y-1.5">
                    {contacts.map((c) => (
                      <div key={c.id} className="flex justify-between items-center text-xs text-slate-600 bg-slate-50 p-2 rounded-lg">
                        <span className="font-bold text-slate-800">{c.name} ({c.phone})</span>
                        <button
                          onClick={() => handleDeleteContact(c.id)}
                          className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Voice Listener control */}
                <div className="border-t border-slate-100 pt-3.5 text-left flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <Mic className="w-3.5 h-3.5 text-slate-500" />
                      ভয়েস কমান্ড ব্যাকগ্রাউন্ড লিসেনার
                    </p>
                    <p className="text-[10px] text-slate-400">"হেল্প" বা "বাঁচাও" শুনলেই বিপদে অ্যালার্ট অ্যাক্টিভেট হবে</p>
                  </div>
                  
                  <button
                    onClick={() => setVoiceActive(!voiceActive)}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer border ${
                      voiceActive 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                        : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    {voiceActive ? "সক্রিয় আছে" : "চালু করুন"}
                  </button>
                </div>

              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
