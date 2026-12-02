import React, { useState, useRef, useEffect } from "react";
import {
  FolderLock,
  Search,
  Upload,
  FileText,
  Download,
  Trash2,
  Clock,
  CheckCircle,
  FileCheck,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

interface SavedDocument {
  id: string;
  name: string;
  category: "contract" | "tax" | "identity" | "others";
  size: string;
  dateBengali: string;
  status: "verified" | "draft" | "uploaded";
  description: string;
}

interface DigitalLockerProps {
  lang?: "bn" | "en";
}

const DEFAULT_DOCS: SavedDocument[] = [
  {
    id: "doc-1",
    name: "বাসা ভাড়ার চুক্তিপত্র - ২০২৬.pdf",
    category: "contract",
    size: "1.2 MB",
    dateBengali: "নমুনা ফাইল",
    status: "verified",
    description: "ভাড়ার আনুষ্ঠানিক খসড়া চুক্তিপত্র (ব্রাউজার লোকাল স্টোরেজে সংরক্ষিত)"
  },
  {
    id: "doc-2",
    name: "ট্যাক্স রিটার্ন হিসাব নোট - ২০২৬.txt",
    category: "tax",
    size: "48 KB",
    dateBengali: "নমুনা ফাইল",
    status: "draft",
    description: "বার্ষিক আয়ের কর হিসেব ও দাখিল যোগ্য রিটার্ন নোট"
  }
];

export default function DigitalLocker({ lang = "bn" }: DigitalLockerProps) {
  const t = (en: string, bn: string) => (lang === "en" ? en : bn);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<SavedDocument[]>(() => {
    try {
      const saved = localStorage.getItem("sn_digital_locker_docs");
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_DOCS;
  });

  useEffect(() => {
    try {
      localStorage.setItem("sn_digital_locker_docs", JSON.stringify(documents));
    } catch {}
  }, [documents]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFile = (file: File) => {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1);
    const fmtSize = sizeInMb === "0.0" ? `${(file.size / 1024).toFixed(0)} KB` : `${sizeInMb} MB`;

    const newDoc: SavedDocument = {
      id: `doc-${Date.now()}`,
      name: file.name,
      category: file.name.endsWith(".pdf") ? "contract" : "others",
      size: fmtSize,
      dateBengali: new Date().toLocaleDateString(lang === "en" ? "en-US" : "bn-BD"),
      status: "uploaded",
      description: t("Saved directly to your browser locker (no login needed)", "লগইন ছাড়াই আপনার ব্রাউজার লকারে নিরাপদে সংরক্ষিত নথি")
    };

    setDocuments((prev) => [newDoc, ...prev]);
    showToast(t(`"${file.name}" added to locker!`, `"${file.name}" সফলভাবে লকারে সংরক্ষিত হয়েছে!`));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processFile(e.target.files[0]);
  };

  const handleDelete = (id: string, name: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    showToast(t(`"${name}" removed from locker.`, `"${name}" লকার থেকে মুছে ফেলা হয়েছে।`));
  };

  const filteredDocs = documents.filter((d) => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || d.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-left max-w-6xl mx-auto pb-12">
      <div className="bg-[#006A4E] text-white p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex gap-4 items-center">
          <div className="w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
            <FolderLock className="w-6 h-6 text-emerald-100" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-200 mb-0.5">
              {t("Assalamu Alaikum & Nomoshkar!", "আসসালামু আলাইকুম ও নমস্কার!")}
            </p>
            <h2 className="text-xl font-bold">{t("Browser Document Locker (Zero-Login)", "সুরক্ষিত ডিজিটাল ডকুমেন্ট লকার")}</h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
              {t(
                "Organize and store your agreements, tax records, and ID copies locally in your browser without creating an account.",
                "কোনো লগইন ছাড়াই আপনার দলিল, খতিয়ান ও ট্যাক্স ফাইলগুলো নিজের ডিভাইস ব্রাউজারে নিরাপদে গুছিয়ে রাখুন।"
              )}
            </p>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="fixed top-4 right-4 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50 text-xs font-bold">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
              dragActive ? "border-[#006A4E] bg-emerald-50/50" : "border-slate-300 bg-white hover:border-[#006A4E]"
            }`}
          >
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt" />
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto text-[#006A4E]">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{t("Drop file or click to add", "ফাইল যোগ করতে ক্লিক করুন বা ড্রপ করুন")}</p>
                <p className="text-xs text-slate-500 mt-1">PDF, DOCX, JPG, PNG, TXT</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs text-slate-600">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#006A4E]" />
              {t("Privacy-First Local Storage", "প্রাইভেসি ও লোকাল নিরাপত্তা")}
            </h4>
            <p className="leading-relaxed">
              {t(
                "All locker records stay privately inside your device browser without requiring login or uploading to external servers.",
                "আপনার নথির তালিকা সম্পূর্ণ ব্যক্তিগতভাবে আপনার ব্রাউজারে সংরক্ষিত থাকে—ব্যবহারের জন্য কোনো অ্যাকাউন্ট লগইনের প্রয়োজন নেই।"
              )}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={t("Search files...", "ফাইলের নাম খুঁজুন...")}
                className="bg-transparent text-xs w-full font-semibold text-slate-800 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {[
                { id: "all", label: t("All", "সব") },
                { id: "contract", label: t("Deeds", "চুক্তি/দলিল") },
                { id: "tax", label: t("Tax", "ট্যাক্স") },
                { id: "identity", label: t("ID", "আইডি") }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    selectedCategory === cat.id ? "bg-[#006A4E] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl space-y-2">
              <FileCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">{t("No documents found", "কোনো ফাইল পাওয়া যায়নি")}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocs.map((item) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 hover:bg-white transition-colors flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div className="flex gap-3 items-start">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#006A4E] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap gap-2 items-center">
                        <h5 className="text-sm font-bold text-slate-900">{item.name}</h5>
                        <span className="text-xs text-slate-400 tabular-nums">{item.size}</span>
                      </div>
                      <p className="text-xs text-slate-600">{item.description}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.dateBengali}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    <button
                      onClick={() => {
                        const element = document.createElement("a");
                        const file = new Blob([`${item.name}\n${item.description}\n${item.dateBengali}`], { type: "text/plain" });
                        element.href = URL.createObjectURL(file);
                        element.download = item.name;
                        document.body.appendChild(element);
                        element.click();
                        document.body.removeChild(element);
                      }}
                      title={t("Download", "ডাউনলোড")}
                      className="p-2 bg-white hover:bg-emerald-50 text-slate-600 hover:text-[#006A4E] border border-slate-200 rounded-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      title={t("Delete", "মুছুন")}
                      className="p-2 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
