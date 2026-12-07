import React, { useEffect, useMemo, useRef, useState } from "react";
import { useEscapeKey } from "./ui/Motion";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import mapGeoData from "../data/bangladeshMapGeo.json";
import BangladeshInteractiveMap from "./BangladeshInteractiveMap";
import {
  ADMIN_ROLE_LABELS,
  buildGoogleMapsUrl,
  DeshAdminOfficer,
  DeshDistrict,
  DeshDivision,
  DeshDoctor,
  DeshEmergencyContact,
  DeshFireStation,
  DeshGovtOffice,
  DeshHealthItem,
  DeshPoliceUnit,
  DISTRICTS_BD,
  DIVISIONS_BD,
  EMERGENCY_CATEGORY_LABELS,
  GOVT_OFFICE_CATEGORY_LABELS,
  HEALTH_CATEGORY_LABELS,
  mergeById,
  NATIONAL_EMERGENCY_HELPLINES,
  POLICE_ROLE_LABELS,
  sanitizePhoneForTel,
  VERIFIED_ADMIN_OFFICERS,
  VERIFIED_DOCTORS,
  VERIFIED_EMERGENCY_CONTACTS,
  VERIFIED_FIRE_STATIONS,
  VERIFIED_GOVT_OFFICES,
  VERIFIED_HEALTH_ITEMS,
  VERIFIED_POLICE_UNITS
} from "../data/bangladeshDistrictsData";
import {
  Ambulance,
  BadgeCheck,
  Building2,
  ExternalLink,
  Flame,
  Globe,
  HeartPulse,
  Info,
  Landmark,
  Mail,
  MapPin,
  Navigation,
  Phone,
  PhoneCall,
  Search,
  Shield,
  ShieldAlert,
  Stethoscope,
  UserCheck,
  X
} from "lucide-react";

interface DeshPageProps {
  lang: "bn" | "en";
  initialDistrictId?: string;
  onDistrictChange?: (districtId: string) => void;
  isAdmin?: boolean;
  onOpenAdminDeshCms?: () => void;
}

type MainDashboardTab = "overview" | "health" | "govt";
type HealthFilter =
  | "all"
  | "doctors"
  | "govt_hospital"
  | "medical_college"
  | "sadar_hospital"
  | "upazila_health"
  | "maternal_child"
  | "specialized_hospital"
  | "community_clinic"
  | "health_office";
type GovtFilter = "all" | "admin" | "police" | "fire" | "offices";

export default function DeshPage({
  lang,
  initialDistrictId = "dhaka",
  onDistrictChange,
  isAdmin = false,
  onOpenAdminDeshCms
}: DeshPageProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(() => {
    const valid = DISTRICTS_BD.some((d) => d.id === initialDistrictId);
    return valid ? initialDistrictId : "dhaka";
  });

  const [activeTab, setActiveTab] = useState<MainDashboardTab>("overview");
  const [healthFilter, setHealthFilter] = useState<HealthFilter>("all");
  const [healthSearch, setHealthSearch] = useState<string>("");
  const [govtFilter, setGovtFilter] = useState<GovtFilter>("all");
  const [officeCategoryFilter, setOfficeCategoryFilter] = useState<string>("all");
  const [govtSearch, setGovtSearch] = useState<string>("");
  const [detailModalItem, setDetailModalItem] = useState<DeshHealthItem | null>(null);
  useEscapeKey(!!detailModalItem, () => setDetailModalItem(null));

  // Live Firestore collections (merged with verified seed baseline)
  const [liveDivisions, setLiveDivisions] = useState<DeshDivision[]>([]);
  const [liveDistricts, setLiveDistricts] = useState<DeshDistrict[]>([]);
  const [liveHealthItems, setLiveHealthItems] = useState<DeshHealthItem[]>([]);
  const [liveDoctors, setLiveDoctors] = useState<DeshDoctor[]>([]);
  const [liveOfficers, setLiveOfficers] = useState<DeshAdminOfficer[]>([]);
  const [livePolice, setLivePolice] = useState<DeshPoliceUnit[]>([]);
  const [liveFireStations, setLiveFireStations] = useState<DeshFireStation[]>([]);
  const [liveGovtOffices, setLiveGovtOffices] = useState<DeshGovtOffice[]>([]);
  const [liveEmergency, setLiveEmergency] = useState<DeshEmergencyContact[]>([]);

  const dashboardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDistrictId && DISTRICTS_BD.some((d) => d.id === initialDistrictId)) {
      setSelectedDistrictId(initialDistrictId);
    }
  }, [initialDistrictId]);

  useEffect(() => {
    const unsubs = [
      onSnapshot(
        collection(db, "desh_divisions"),
        (snap) => setLiveDivisions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshDivision))),
        (err) => console.warn("desh_divisions stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_districts"),
        (snap) => setLiveDistricts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshDistrict))),
        (err) => console.warn("desh_districts stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_health_items"),
        (snap) => setLiveHealthItems(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshHealthItem))),
        (err) => console.warn("desh_health_items stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_doctors"),
        (snap) => setLiveDoctors(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshDoctor))),
        (err) => console.warn("desh_doctors stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_admin_officers"),
        (snap) => setLiveOfficers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshAdminOfficer))),
        (err) => console.warn("desh_admin_officers stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_police_units"),
        (snap) => setLivePolice(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshPoliceUnit))),
        (err) => console.warn("desh_police_units stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_fire_stations"),
        (snap) => setLiveFireStations(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshFireStation))),
        (err) => console.warn("desh_fire_stations stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_govt_offices"),
        (snap) => setLiveGovtOffices(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshGovtOffice))),
        (err) => console.warn("desh_govt_offices stream:", err.message)
      ),
      onSnapshot(
        collection(db, "desh_emergency_contacts"),
        (snap) => setLiveEmergency(snap.docs.map((d) => ({ id: d.id, ...d.data() } as DeshEmergencyContact))),
        (err) => console.warn("desh_emergency_contacts stream:", err.message)
      )
    ];

    return () => unsubs.forEach((u) => u());
  }, []);

  const allDivisions = useMemo(() => mergeById(DIVISIONS_BD, liveDivisions), [liveDivisions]);
  const allDistricts = useMemo(() => mergeById(DISTRICTS_BD, liveDistricts), [liveDistricts]);
  const allHealthItems = useMemo(() => mergeById(VERIFIED_HEALTH_ITEMS, liveHealthItems), [liveHealthItems]);
  const allDoctors = useMemo(() => mergeById(VERIFIED_DOCTORS, liveDoctors), [liveDoctors]);
  const allOfficers = useMemo(() => mergeById(VERIFIED_ADMIN_OFFICERS, liveOfficers), [liveOfficers]);
  const allPolice = useMemo(() => mergeById(VERIFIED_POLICE_UNITS, livePolice), [livePolice]);
  const allFireStations = useMemo(() => mergeById(VERIFIED_FIRE_STATIONS, liveFireStations), [liveFireStations]);
  const allGovtOffices = useMemo(() => mergeById(VERIFIED_GOVT_OFFICES, liveGovtOffices), [liveGovtOffices]);
  const allEmergency = useMemo(() => mergeById(VERIFIED_EMERGENCY_CONTACTS, liveEmergency), [liveEmergency]);

  const districtCounts = useMemo(() => {
    const counts: Record<string, { health: number; govt: number; emergency: number }> = {};
    allDistricts.forEach((d) => {
      counts[d.id] = { health: 0, govt: 0, emergency: 0 };
    });
    allHealthItems.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].health += 1;
    });
    allDoctors.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].health += 1;
    });
    allOfficers.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].govt += 1;
    });
    allPolice.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].govt += 1;
    });
    allFireStations.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].govt += 1;
    });
    allGovtOffices.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].govt += 1;
    });
    allEmergency.forEach((i) => {
      if (counts[i.districtId]) counts[i.districtId].emergency += 1;
    });
    return counts;
  }, [allDistricts, allHealthItems, allDoctors, allOfficers, allPolice, allFireStations, allGovtOffices, allEmergency]);

  const selectedDistrict =
    allDistricts.find((d) => d.id === selectedDistrictId) || allDistricts[0];
  const selectedDivision =
    allDivisions.find((v) => v.id === selectedDistrict.divisionId) || allDivisions[0];
  const selectedGeoFeature = useMemo(
    () => (mapGeoData.districts as any[]).find((g) => g.id === selectedDistrict.id),
    [selectedDistrict.id]
  );

  // Scoped records for selected district
  const districtHealth = useMemo(
    () => allHealthItems.filter((item) => item.districtId === selectedDistrict.id),
    [allHealthItems, selectedDistrict.id]
  );
  const districtDoctors = useMemo(
    () => allDoctors.filter((doc) => doc.districtId === selectedDistrict.id),
    [allDoctors, selectedDistrict.id]
  );
  const districtOfficers = useMemo(
    () => allOfficers.filter((off) => off.districtId === selectedDistrict.id),
    [allOfficers, selectedDistrict.id]
  );
  const districtPolice = useMemo(
    () => allPolice.filter((pol) => pol.districtId === selectedDistrict.id),
    [allPolice, selectedDistrict.id]
  );
  const districtFire = useMemo(
    () => allFireStations.filter((fs) => fs.districtId === selectedDistrict.id),
    [allFireStations, selectedDistrict.id]
  );
  const districtOffices = useMemo(
    () => allGovtOffices.filter((go) => go.districtId === selectedDistrict.id),
    [allGovtOffices, selectedDistrict.id]
  );
  const districtEmergency = useMemo(
    () => allEmergency.filter((em) => em.districtId === selectedDistrict.id),
    [allEmergency, selectedDistrict.id]
  );

  const filteredHealthItems = useMemo(() => {
    if (healthFilter === "doctors") return [];
    const q = healthSearch.trim().toLowerCase();
    return districtHealth.filter((item) => {
      const catOk = healthFilter === "all" || item.category === healthFilter;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.nameBn.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q) ||
        item.facilityTypeBn.toLowerCase().includes(q)
      );
    });
  }, [districtHealth, healthFilter, healthSearch]);

  const filteredDoctors = useMemo(() => {
    if (healthFilter !== "all" && healthFilter !== "doctors") return [];
    const q = healthSearch.trim().toLowerCase();
    return districtDoctors.filter((doc) => {
      if (!q) return true;
      return (
        doc.nameBn.toLowerCase().includes(q) ||
        (doc.nameEn || "").toLowerCase().includes(q) ||
        doc.specialtyBn.toLowerCase().includes(q) ||
        doc.workplaceBn.toLowerCase().includes(q) ||
        doc.designationBn.toLowerCase().includes(q)
      );
    });
  }, [districtDoctors, healthFilter, healthSearch]);

  const handleSelectDistrict = (districtId: string, scrollToPanel = false) => {
    setSelectedDistrictId(districtId);
    setHealthSearch("");
    setGovtSearch("");
    onDistrictChange?.(districtId);
    if (scrollToPanel && dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleChoosePrimaryOption = (tab: MainDashboardTab) => {
    setActiveTab(tab);
    if (dashboardRef.current) {
      dashboardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderVerificationMeta = (verified: boolean, sourceUrl: string, lastVerifiedDate: string) => (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500">
      <div className="flex items-center gap-1.5">
        <BadgeCheck className={`w-3.5 h-3.5 shrink-0 ${verified ? "text-[#006A4E]" : "text-amber-600"}`} />
        <span className={`font-semibold ${verified ? "text-[#006A4E]" : "text-amber-700"}`}>
          {verified ? t("Verified Govt Data", "যাচাইকৃত সরকারি তথ্য") : t("Verification Pending", "যাচাই চলমান")}
        </span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{lastVerifiedDate}</span>
      </div>
      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#006A4E] hover:underline font-semibold"
        >
          <span>{t("Official Source", "অফিসিয়াল সূত্র")}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  );

  const renderEmptyDistrictNotice = (sectionTitleBn: string, sectionTitleEn: string, officialLinks: { label: string; url: string }[]) => (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-3">
      <Info className="w-7 h-7 text-slate-400 mx-auto" />
      <div className="space-y-1 max-w-xl mx-auto">
        <h4 className="text-sm font-bold text-slate-800">
          {isEn
            ? `No verified ${sectionTitleEn} records published yet for ${selectedDistrict.nameEn}`
            : `${selectedDistrict.nameBn} জেলার ${sectionTitleBn} বিভাগে এখনো যাচাইকৃত তথ্য যুক্ত হয়নি`}
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">
          {isEn
            ? "Smart Nagorik only displays verified official records (never invented data). Check official government directories below or update via Super Admin CMS."
            : "স্মার্ট নাগরিক শুধুমাত্র যাচাইকৃত সরকারি তথ্য প্রদর্শন করে (কোনো অনুমাননির্ভর তথ্য দেখানো হয় না)। নিচের অফিসিয়াল সরকারি পোর্টাল থেকে তথ্য দেখুন অথবা সুপার এডমিন প্যানেল থেকে যুক্ত করুন।"}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        {officialLinks.map((lnk) => (
          <a
            key={lnk.url}
            href={lnk.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:border-[#006A4E] text-slate-800 hover:text-[#006A4E] rounded-xl text-xs font-bold transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lnk.label}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ))}
        {isAdmin && onOpenAdminDeshCms && (
          <button
            type="button"
            onClick={onOpenAdminDeshCms}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#006A4E] text-white hover:bg-[#00523C] rounded-xl text-xs font-bold cursor-pointer"
          >
            <span>{t("Add in Super Admin CMS", "সুপার এডমিন প্যানেলে যুক্ত করুন")}</span>
          </button>
        )}
      </div>
    </div>
  );

  const qGovt = govtSearch.trim().toLowerCase();
  const filteredOfficers = districtOfficers.filter(
    (o) =>
      !qGovt ||
      o.nameBn.toLowerCase().includes(qGovt) ||
      o.designationBn.toLowerCase().includes(qGovt) ||
      o.officeNameBn.toLowerCase().includes(qGovt)
  );
  const filteredPolice = districtPolice.filter(
    (p) =>
      !qGovt ||
      p.stationName.toLowerCase().includes(qGovt) ||
      (p.officerName || "").toLowerCase().includes(qGovt) ||
      p.address.toLowerCase().includes(qGovt)
  );
  const filteredFire = districtFire.filter(
    (f) =>
      !qGovt ||
      f.stationName.toLowerCase().includes(qGovt) ||
      (f.inChargeName || "").toLowerCase().includes(qGovt) ||
      f.address.toLowerCase().includes(qGovt)
  );
  const filteredOffices = districtOffices.filter((go) => {
    const catOk = officeCategoryFilter === "all" || go.category === officeCategoryFilter;
    if (!catOk) return false;
    if (!qGovt) return true;
    return (
      go.officeName.toLowerCase().includes(qGovt) ||
      (go.headName || "").toLowerCase().includes(qGovt) ||
      go.address.toLowerCase().includes(qGovt)
    );
  });

  return (
    <div className="space-y-6 text-left">
      {/* Page Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#006A4E]">
            <span>{t("SMART NAGORIK · BANGLADESH 64 DISTRICTS PORTAL", "স্মার্ট নাগরিক · বাংলাদেশ ৬৪ জেলা পোর্টাল")}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-500">{t("8 Divisions", "৮ বিভাগ")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {t("Desh — Interactive Bangladesh District Directory", "দেশ — বাংলাদেশের ৬৪ জেলার স্বাস্থ্য, প্রশাসন ও জরুরি সেবা")}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t(
              "Click any district on the interactive 64-district vector map or search by name to access verified government hospitals, doctors, district administration, police, fire service, and 1-click emergency numbers.",
              "মানচিত্রের যেকোনো জেলায় ক্লিক করুন অথবা জেলার নাম লিখে সার্চ করুন — এক জায়গায় সরকারি হাসপাতাল, ডাক্তার, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগ নম্বর।"
            )}
          </p>
        </div>

        {/* Direct Quick District Dropdown + National 999 Call */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 min-w-[240px]">
          <label className="block">
            <span className="text-[11px] font-bold text-slate-500 block mb-1">
              {t("Quick Select District (64)", "সরাসরি জেলা নির্বাচন করুন (৬৪টি)")}
            </span>
            <select
              value={selectedDistrict.id}
              onChange={(e) => handleSelectDistrict(e.target.value, false)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#006A4E]"
            >
              {allDivisions.map((div) => (
                <optgroup key={div.id} label={isEn ? div.nameEn : div.nameBn}>
                  {allDistricts
                    .filter((d) => d.divisionId === div.id)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {isEn ? `${d.nameEn} (${d.nameBn})` : `${d.nameBn} (${d.nameEn})`}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <a
            href="tel:999"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F42A41] hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t("Emergency 999 (Free Call)", "জাতীয় জরুরি সেবা ৯৯৯")}</span>
          </a>
        </div>
      </section>

      {/* Map + Selected District Side Summary Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Interactive 2D Bangladesh GeoJSON Map */}
        <div className="lg:col-span-8">
          <BangladeshInteractiveMap
            lang={lang}
            selectedDistrictId={selectedDistrict.id}
            onSelectDistrict={(id) => handleSelectDistrict(id, false)}
            districtCounts={districtCounts}
            districtsMeta={allDistricts}
          />
        </div>

        {/* Right 4 Cols: Selected District Panel + 2 Major Options */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#006A4E] uppercase tracking-wide">
                  {isEn ? selectedDivision.nameEn : selectedDivision.nameBn}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {selectedDistrict.nameBn}{" "}
                  <span className="text-sm font-semibold text-slate-500">({selectedDistrict.nameEn})</span>
                </h2>
              </div>
              {/* Highlighted Mini-Polygon Preview */}
              {selectedGeoFeature && (
                <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 p-1.5 shrink-0 flex items-center justify-center">
                  <svg
                    viewBox={`${Math.max(0, selectedGeoFeature.labelX - 58)} ${Math.max(0, selectedGeoFeature.labelY - 58)} 116 116`}
                    className="w-full h-full"
                    aria-hidden="true"
                  >
                    <path
                      d={selectedGeoFeature.d}
                      fill="#006A4E"
                      stroke="#F42A41"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isEn ? selectedDistrict.introEn : selectedDistrict.introBn}
            </p>

            {/* Key Counts Strip */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center tabular-nums">
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                <p className="text-lg font-bold text-[#006A4E]">{districtHealth.length + districtDoctors.length}</p>
                <p className="text-[11px] font-semibold text-slate-600">{t("Health", "স্বাস্থ্য")}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                <p className="text-lg font-bold text-slate-900">
                  {districtOfficers.length + districtPolice.length + districtFire.length + districtOffices.length}
                </p>
                <p className="text-[11px] font-semibold text-slate-600">{t("Govt", "সরকারি সেবা")}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                <p className="text-lg font-bold text-[#F42A41]">{districtEmergency.length}</p>
                <p className="text-[11px] font-semibold text-slate-600">{t("Emergency", "জরুরি")}</p>
              </div>
            </div>

            <a
              href={selectedDistrict.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl text-xs font-bold transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#006A4E]" />
              <span>{t("Official District Web Portal", "জেলার অফিসিয়াল ওয়েব পোর্টাল")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Two Prominent Primary Options (Health & Govt Services) */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleChoosePrimaryOption("health")}
              className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                activeTab === "health"
                  ? "bg-[#006A4E] text-white border-[#006A4E]"
                  : "bg-white hover:bg-emerald-50/60 text-slate-900 border-slate-200 hover:border-[#006A4E]"
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  activeTab === "health" ? "bg-white/15 text-white" : "bg-emerald-50 text-[#006A4E]"
                }`}
              >
                <HeartPulse className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-bold ${activeTab === "health" ? "text-emerald-100" : "text-[#006A4E]"}`}>
                  {t("Option 1", "অপশন ১")}
                </p>
                <h3 className="text-base font-bold">{t("Health Services", "স্বাস্থ্য (Health)")}</h3>
                <p className={`text-xs mt-0.5 ${activeTab === "health" ? "text-emerald-50/90" : "text-slate-600"}`}>
                  {t(
                    "Govt Hospitals, Doctors, Upazila Health, Community Clinics",
                    "সরকারি হাসপাতাল, ডাক্তার, মেডিকেল কলেজ, উপজেলা স্বাস্থ্য ও ক্লিনিক"
                  )}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleChoosePrimaryOption("govt")}
              className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer flex items-start gap-3.5 ${
                activeTab === "govt"
                  ? "bg-[#006A4E] text-white border-[#006A4E]"
                  : "bg-white hover:bg-emerald-50/60 text-slate-900 border-slate-200 hover:border-[#006A4E]"
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  activeTab === "govt" ? "bg-white/15 text-white" : "bg-emerald-50 text-[#006A4E]"
                }`}
              >
                <Landmark className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-[11px] font-bold ${activeTab === "govt" ? "text-emerald-100" : "text-[#006A4E]"}`}>
                  {t("Option 2", "অপশন ২")}
                </p>
                <h3 className="text-base font-bold">{t("Government Services", "সরকারি সেবা (Govt Services)")}</h3>
                <p className={`text-xs mt-0.5 ${activeTab === "govt" ? "text-emerald-50/90" : "text-slate-600"}`}>
                  {t(
                    "DC / UNO Admin, Police & OC, Fire Service, Passport & Land Offices",
                    "জেলা প্রশাসন (DC/UNO), পুলিশ ও ওসি, ফায়ার সার্ভিস ও অন্যান্য সরকারি অফিস"
                  )}
                </p>
              </div>
            </button>
          </div>
        </aside>
      </section>

      {/* Main Selected District Dashboard Panel */}
      <section ref={dashboardRef} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Dashboard Header + 3 Main Tabs */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#006A4E]">
              <span>{t("Selected District", "নির্বাচিত জেলা")}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? selectedDivision.nameEn : selectedDivision.nameBn}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              {selectedDistrict.nameBn} ({selectedDistrict.nameEn})
            </h2>
          </div>

          <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl gap-1 overflow-x-auto">
            {(
              [
                { id: "overview", label: t("Overview", "সারসংক্ষেপ") },
                { id: "health", label: t("Health", "স্বাস্থ্য") },
                { id: "govt", label: t("Govt Services", "সরকারি সেবা") }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === tab.id ? "bg-[#006A4E] text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-5 sm:p-6">
          {/* === TAB 1: OVERVIEW === */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
                {[
                  { label: t("Govt Hospitals", "সরকারি হাসপাতাল"), val: districtHealth.length },
                  { label: t("Govt Doctors", "সরকারি ডাক্তার"), val: districtDoctors.length },
                  { label: t("Admin Officers", "প্রশাসন কর্মকর্তা"), val: districtOfficers.length },
                  { label: t("Police Units", "পুলিশ ও থানা"), val: districtPolice.length },
                  { label: t("Fire Stations", "ফায়ার সার্ভিস"), val: districtFire.length },
                  { label: t("Emergency Contacts", "জরুরি নম্বর"), val: districtEmergency.length }
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <HeartPulse className="w-4 h-4 text-[#006A4E]" />
                      {t("Quick Health Highlights", "স্বাস্থ্যসেবা সারসংক্ষেপ")}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("health")}
                      className="text-xs font-bold text-[#006A4E] hover:underline cursor-pointer"
                    >
                      {t("Open Health →", "স্বাস্থ্য বিভাগ দেখুন →")}
                    </button>
                  </div>
                  {districtHealth.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {t(
                        "No hospital records entered yet for this district.",
                        "এই জেলায় এখনো হাসপাতালের রেকর্ড যুক্ত করা হয়নি।"
                      )}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {districtHealth.slice(0, 3).map((h) => (
                        <div key={h.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{h.nameBn}</p>
                            <p className="text-[11px] text-slate-500 truncate">{h.address}</p>
                          </div>
                          <a
                            href={`tel:${sanitizePhoneForTel(h.phone)}`}
                            className="px-3 py-1.5 bg-[#006A4E] text-white rounded-lg text-[11px] font-bold shrink-0"
                          >
                            {h.phone}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-[#006A4E]" />
                      {t("Quick Govt Administration Highlights", "জেলা প্রশাসন ও পুলিশ সারসংক্ষেপ")}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("govt")}
                      className="text-xs font-bold text-[#006A4E] hover:underline cursor-pointer"
                    >
                      {t("Open Govt Services →", "সরকারি সেবা দেখুন →")}
                    </button>
                  </div>
                  {districtOfficers.length === 0 && districtPolice.length === 0 && districtFire.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {t(
                        "No district administration / police records entered yet for this district.",
                        "এই জেলায় এখনো প্রশাসন বা পুলিশ ইউনিটের রেকর্ড যুক্ত হয়নি।"
                      )}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {districtOfficers.slice(0, 2).map((o) => (
                        <div key={o.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{o.nameBn}</p>
                            <p className="text-[11px] text-slate-500 truncate">{o.designationBn}</p>
                          </div>
                          <a
                            href={`tel:${sanitizePhoneForTel(o.phone)}`}
                            className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-[11px] font-bold shrink-0"
                          >
                            {o.phone}
                          </a>
                        </div>
                      ))}
                      {districtPolice.slice(0, 1).map((p) => (
                        <div key={p.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{p.stationName}</p>
                            <p className="text-[11px] text-slate-500 truncate">{p.address}</p>
                          </div>
                          <a
                            href={`tel:${sanitizePhoneForTel(p.phone)}`}
                            className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-[11px] font-bold shrink-0"
                          >
                            {p.phone}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: HEALTH (স্বাস্থ্য) === */}
          {activeTab === "health" && (
            <div className="space-y-5">
              {/* Health Search & Category Filters */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={healthSearch}
                    onChange={(e) => setHealthSearch(e.target.value)}
                    placeholder={t(
                      "Search hospital, doctor, specialty or address...",
                      "হাসপাতাল, ডাক্তার, বিশেষজ্ঞ বা ঠিকানা খুঁজুন..."
                    )}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {t("Showing", "মোট প্রদর্শিত:")} {filteredHealthItems.length + filteredDoctors.length}{" "}
                  {t("verified health records", "টি তথ্য")}
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setHealthFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    healthFilter === "all" ? "bg-[#006A4E] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t("All Health", "সব স্বাস্থ্যসেবা")}
                </button>
                <button
                  type="button"
                  onClick={() => setHealthFilter("doctors")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    healthFilter === "doctors"
                      ? "bg-[#006A4E] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t("Govt Doctors", "সরকারি ডাক্তার")} ({districtDoctors.length})
                </button>
                {(Object.keys(HEALTH_CATEGORY_LABELS) as (keyof typeof HEALTH_CATEGORY_LABELS)[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setHealthFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                      healthFilter === cat
                        ? "bg-[#006A4E] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {isEn ? HEALTH_CATEGORY_LABELS[cat].en : HEALTH_CATEGORY_LABELS[cat].bn}
                  </button>
                ))}
              </div>

              {/* A & C: Hospitals & Other Health Institutions */}
              {healthFilter !== "doctors" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#006A4E]" />
                    {t("Government Hospitals & Health Institutions", "সরকারি হাসপাতাল ও স্বাস্থ্য প্রতিষ্ঠানসমূহ")}
                  </h3>

                  {filteredHealthItems.length === 0 ? (
                    renderEmptyDistrictNotice(
                      "সরকারি হাসপাতাল ও স্বাস্থ্যসেবা",
                      "Government Hospitals & Health Centers",
                      [
                        { label: "DGHS Directory (dghs.gov.bd)", url: "https://dghs.gov.bd" },
                        { label: `${selectedDistrict.nameBn} পোর্টাল`, url: selectedDistrict.portalUrl }
                      ]
                    )
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredHealthItems.map((item) => (
                        <article
                          key={item.id}
                          className="border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between bg-white"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start gap-3.5">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.nameBn}
                                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-[#006A4E]">
                                  <HeartPulse className="w-7 h-7" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-bold text-[#006A4E]">
                                  {isEn ? item.facilityTypeEn : item.facilityTypeBn}
                                </p>
                                <h4 className="text-base font-bold text-slate-900 leading-snug">{item.nameBn}</h4>
                                <p className="text-xs text-slate-500">{item.nameEn}</p>
                              </div>
                            </div>

                            <div className="space-y-1.5 text-xs text-slate-700">
                              <p className="flex items-start gap-2">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                <span>{item.address}</span>
                              </p>
                              <p className="flex items-center gap-2 tabular-nums font-semibold">
                                <Phone className="w-3.5 h-3.5 text-[#006A4E] shrink-0" />
                                <span>{item.phone}</span>
                              </p>
                              <p className="text-[11px] font-semibold text-slate-600 flex flex-wrap items-center gap-2 pt-0.5">
                                <span className={item.hasEmergency ? "text-[#006A4E]" : "text-slate-400"}>
                                  {item.hasEmergency
                                    ? t("24/7 Emergency Dept: Available", "জরুরি বিভাগ: চালু (২৪/৭)")
                                    : t("Emergency Dept: Contact Office", "জরুরি বিভাগ: অফিসে যোগাযোগ করুন")}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className={item.hasAmbulance ? "text-[#006A4E]" : "text-slate-400"}>
                                  {item.hasAmbulance
                                    ? t("Ambulance: Available", "অ্যাম্বুলেন্স সুবিধা: রয়েছে")
                                    : t("Ambulance: Check 999 / Office", "অ্যাম্বুলেন্স: ৯৯৯ বা অফিসে যোগাযোগ")}
                                </span>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <a
                                href={`tel:${sanitizePhoneForTel(item.phone)}`}
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006A4E] hover:bg-[#00523C] text-white rounded-xl text-xs font-bold transition-colors"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>{t("Call Now", "কল করুন")}</span>
                              </a>
                              <a
                                href={buildGoogleMapsUrl(`${item.nameEn}, ${item.address}`, item.googleMapsUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                              >
                                <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                                <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                              </a>
                              {item.websiteUrl && (
                                <a
                                  href={item.websiteUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-bold"
                                >
                                  <Globe className="w-3.5 h-3.5" />
                                  <span>{t("Website", "ওয়েবসাইট")}</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => setDetailModalItem(item)}
                                className="inline-flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 hover:border-[#006A4E] text-[#006A4E] rounded-xl text-xs font-bold cursor-pointer"
                              >
                                <Info className="w-3.5 h-3.5" />
                                <span>{t("Details", "বিস্তারিত তথ্য")}</span>
                              </button>
                            </div>
                          </div>

                          {renderVerificationMeta(item.verified, item.sourceUrl, item.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* B: Govt Doctors */}
              {(healthFilter === "all" || healthFilter === "doctors") && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-[#006A4E]" />
                    {t("Government Doctors Directory", "সরকারি ডাক্তারদের তথ্য")}
                  </h3>

                  {filteredDoctors.length === 0 ? (
                    renderEmptyDistrictNotice("সরকারি ডাক্তার", "Government Doctors", [
                      { label: "DGHS Doctor Roster (dghs.gov.bd)", url: "https://dghs.gov.bd" },
                      { label: "স্বাস্থ্য বাতায়ন (১৬২৬৩)", url: "tel:16263" }
                    ])
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredDoctors.map((doc) => (
                        <article key={doc.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white">
                          <div className="flex items-start gap-3.5">
                            {doc.photoUrl ? (
                              <img
                                src={doc.photoUrl}
                                alt={doc.nameBn}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-[#006A4E]">
                                <Stethoscope className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm sm:text-base font-bold text-slate-900">{doc.nameBn}</h4>
                              <p className="text-xs font-semibold text-[#006A4E]">{doc.designationBn}</p>
                              <p className="text-xs text-slate-600 mt-0.5">
                                {doc.specialtyBn}
                                {doc.qualification ? ` · ${doc.qualification}` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 space-y-1 text-xs text-slate-700">
                            <p>
                              <strong>{t("Workplace:", "কর্মস্থল:")}</strong> {doc.workplaceBn}
                            </p>
                            {doc.chamberAddress && (
                              <p>
                                <strong>{t("Address:", "ঠিকানা:")}</strong> {doc.chamberAddress}
                              </p>
                            )}
                            {doc.schedule && (
                              <p>
                                <strong>{t("Schedule:", "সময়সূচি:")}</strong> {doc.schedule}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            {doc.phone && (
                              <a
                                href={`tel:${sanitizePhoneForTel(doc.phone)}`}
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006A4E] text-white rounded-xl text-xs font-bold"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>{doc.phone}</span>
                              </a>
                            )}
                            <a
                              href={buildGoogleMapsUrl(`${doc.workplaceBn}, ${selectedDistrict.nameEn}`, doc.googleMapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                              <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                            </a>
                          </div>

                          {renderVerificationMeta(doc.verified, doc.sourceUrl, doc.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* === TAB 3: GOVERNMENT SERVICES (সরকারি সেবা) === */}
          {activeTab === "govt" && (
            <div className="space-y-6">
              {/* Govt Search & Sub-Category Tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={govtSearch}
                    onChange={(e) => setGovtSearch(e.target.value)}
                    placeholder={t(
                      "Search DC, UNO, Police/OC, Fire Station, or Govt Office...",
                      "জেলা প্রশাসক, ওসি, থানা, ফায়ার সার্ভিস বা সরকারি অফিস খুঁজুন..."
                    )}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#006A4E]"
                  />
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: "all", label: t("All Govt", "সকল সরকারি সেবা") },
                      { id: "admin", label: t("District Admin", "জেলা প্রশাসন") },
                      { id: "police", label: t("Police & OC", "পুলিশ বিভাগ") },
                      { id: "fire", label: t("Fire Service", "ফায়ার সার্ভিস") },
                      { id: "offices", label: t("Govt Offices", "অন্যান্য অফিস") }
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setGovtFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                        govtFilter === f.id
                          ? "bg-[#006A4E] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* A. District Administration */}
              {(govtFilter === "all" || govtFilter === "admin") && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#006A4E]" />
                    {t(
                      "District Administration (DC, ADC, UNO, AC Land)",
                      "জেলা প্রশাসন (জেলা প্রশাসক, এডিসি, ইউএনও, সহকারী কমিশনার ভূমি)"
                    )}
                  </h3>
                  {filteredOfficers.length === 0 ? (
                    renderEmptyDistrictNotice("জেলা প্রশাসনের কর্মকর্তা", "District Administration Officers", [
                      { label: `${selectedDistrict.nameBn} সরকারি পোর্টাল`, url: selectedDistrict.portalUrl },
                      { label: "জনপ্রশাসন মন্ত্রণালয় (mopa.gov.bd)", url: "https://mopa.gov.bd" }
                    ])
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredOfficers.map((off) => (
                        <article key={off.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white">
                          <div className="flex items-start gap-3.5">
                            {off.photoUrl ? (
                              <img
                                src={off.photoUrl}
                                alt={off.nameBn}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-[#006A4E]">
                                <Landmark className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-[#006A4E]">
                                {isEn ? ADMIN_ROLE_LABELS[off.roleCategory].en : ADMIN_ROLE_LABELS[off.roleCategory].bn}
                              </p>
                              <h4 className="text-base font-bold text-slate-900">{off.nameBn}</h4>
                              <p className="text-xs text-slate-600">{off.designationBn}</p>
                            </div>
                          </div>

                          <div className="mt-3 space-y-1.5 text-xs text-slate-700">
                            <p className="font-semibold text-slate-800">{off.officeNameBn}</p>
                            <p className="flex items-start gap-2">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              <span>{off.address}</span>
                            </p>
                            {off.email && (
                              <p className="flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <a href={`mailto:${off.email}`} className="text-[#006A4E] hover:underline">
                                  {off.email}
                                </a>
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <a
                              href={`tel:${sanitizePhoneForTel(off.phone)}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006A4E] text-white rounded-xl text-xs font-bold tabular-nums"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{off.phone}</span>
                            </a>
                            <a
                              href={buildGoogleMapsUrl(`${off.officeNameBn} ${selectedDistrict.nameEn}`, off.googleMapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                              <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                            </a>
                            {off.portalUrl && (
                              <a
                                href={off.portalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>{t("Portal", "পোর্টাল")}</span>
                              </a>
                            )}
                          </div>

                          {renderVerificationMeta(off.verified, off.sourceUrl, off.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* B. Police Dept */}
              {(govtFilter === "all" || govtFilter === "police") && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#006A4E]" />
                    {t(
                      "Police Department (SP, Control Room & Thana OC)",
                      "পুলিশ বিভাগ (পুলিশ সুপার, কন্ট্রোল রুম ও থানার ওসি)"
                    )}
                  </h3>
                  {filteredPolice.length === 0 ? (
                    renderEmptyDistrictNotice("পুলিশ বিভাগ ও থানার ওসি", "Police Department & Thana OC", [
                      { label: "Bangladesh Police (police.gov.bd)", url: "https://www.police.gov.bd" },
                      { label: "জরুরি পুলিশ ৯৯৯", url: "tel:999" }
                    ])
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredPolice.map((pol) => (
                        <article key={pol.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white">
                          <div className="flex items-start gap-3.5">
                            {pol.photoUrl ? (
                              <img
                                src={pol.photoUrl}
                                alt={pol.stationName}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-800">
                                <Shield className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-[#006A4E]">
                                {isEn
                                  ? POLICE_ROLE_LABELS[pol.roleCategory].en
                                  : POLICE_ROLE_LABELS[pol.roleCategory].bn}
                              </p>
                              <h4 className="text-base font-bold text-slate-900">{pol.stationName}</h4>
                              {pol.officerName && (
                                <p className="text-xs font-semibold text-slate-700 mt-0.5">{pol.officerName}</p>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{pol.address}</span>
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <a
                              href={`tel:${sanitizePhoneForTel(pol.phone)}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006A4E] text-white rounded-xl text-xs font-bold tabular-nums"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{pol.phone}</span>
                            </a>
                            <a
                              href={buildGoogleMapsUrl(`${pol.stationName}, ${selectedDistrict.nameEn}`, pol.googleMapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                              <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                            </a>
                            {pol.websiteUrl && (
                              <a
                                href={pol.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                              >
                                <Globe className="w-3.5 h-3.5" />
                                <span>{t("Website", "ওয়েবসাইট")}</span>
                              </a>
                            )}
                          </div>

                          {renderVerificationMeta(pol.verified, pol.sourceUrl, pol.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* C. Fire Service */}
              {(govtFilter === "all" || govtFilter === "fire") && (
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#F42A41]" />
                    {t("Fire Service & Civil Defence Stations", "ফায়ার সার্ভিস ও সিভিল ডিফেন্স স্টেশনসমূহ")}
                  </h3>
                  {filteredFire.length === 0 ? (
                    renderEmptyDistrictNotice("ফায়ার সার্ভিস স্টেশন", "Fire Service Stations", [
                      { label: "ফায়ার সার্ভিস (fireservice.gov.bd)", url: "https://fireservice.gov.bd" },
                      { label: "ফায়ার হটলাইন ১০২", url: "tel:102" }
                    ])
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredFire.map((fs) => (
                        <article key={fs.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white">
                          <div className="flex items-start gap-3.5">
                            {fs.imageUrl ? (
                              <img
                                src={fs.imageUrl}
                                alt={fs.stationName}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-[#F42A41]">
                                <Flame className="w-6 h-6" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h4 className="text-base font-bold text-slate-900">{fs.stationName}</h4>
                              {fs.inChargeName && (
                                <p className="text-xs text-slate-600 mt-0.5">
                                  {t("Station Officer:", "স্টেশন ইন-চার্জ:")} {fs.inChargeName}
                                </p>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 mt-3 flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{fs.address}</span>
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            <a
                              href={`tel:${sanitizePhoneForTel(fs.phone)}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F42A41] hover:bg-rose-700 text-white rounded-xl text-xs font-bold tabular-nums"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              <span>{fs.phone}</span>
                            </a>
                            <a
                              href={buildGoogleMapsUrl(`${fs.stationName}, ${selectedDistrict.nameEn}`, fs.googleMapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                              <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                            </a>
                          </div>

                          {renderVerificationMeta(fs.verified, fs.sourceUrl, fs.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* D. Other Govt Offices */}
              {(govtFilter === "all" || govtFilter === "offices") && (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#006A4E]" />
                      {t(
                        "Other Government Offices (Election, Passport, BRTA, Land, Agriculture)",
                        "অন্যান্য সরকারি অফিস (নির্বাচন, পাসপোর্ট, বিআরটিএ, ভূমি, কৃষি, সমাজসেবা)"
                      )}
                    </h3>
                    <select
                      value={officeCategoryFilter}
                      onChange={(e) => setOfficeCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
                    >
                      <option value="all">{t("All Categories", "সকল ক্যাটাগরি")}</option>
                      {(Object.keys(GOVT_OFFICE_CATEGORY_LABELS) as (keyof typeof GOVT_OFFICE_CATEGORY_LABELS)[]).map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {isEn ? GOVT_OFFICE_CATEGORY_LABELS[cat].en : GOVT_OFFICE_CATEGORY_LABELS[cat].bn}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {filteredOffices.length === 0 ? (
                    renderEmptyDistrictNotice("সরকারি অফিস ও অধিদপ্তর", "Other Government Offices", [
                      { label: `${selectedDistrict.nameBn} সরকারি পোর্টাল`, url: selectedDistrict.portalUrl },
                      { label: "জাতীয় তথ্য বাতায়ন (bangladesh.gov.bd)", url: "https://bangladesh.gov.bd" }
                    ])
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredOffices.map((go) => (
                        <article key={go.id} className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white">
                          <p className="text-[11px] font-bold text-[#006A4E]">
                            {isEn
                              ? GOVT_OFFICE_CATEGORY_LABELS[go.category].en
                              : GOVT_OFFICE_CATEGORY_LABELS[go.category].bn}
                          </p>
                          <h4 className="text-base font-bold text-slate-900 mt-0.5">{go.officeName}</h4>
                          {go.headName && (
                            <p className="text-xs text-slate-600 mt-0.5">
                              {t("Office Head:", "দায়িত্বপ্রাপ্ত কর্মকর্তা:")} {go.headName}
                            </p>
                          )}
                          <p className="text-xs text-slate-600 mt-2 flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{go.address}</span>
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-3">
                            {go.phone && (
                              <a
                                href={`tel:${sanitizePhoneForTel(go.phone)}`}
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006A4E] text-white rounded-xl text-xs font-bold tabular-nums"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                <span>{go.phone}</span>
                              </a>
                            )}
                            <a
                              href={buildGoogleMapsUrl(`${go.officeName}, ${selectedDistrict.nameEn}`, go.googleMapsUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                            >
                              <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                              <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                            </a>
                          </div>
                          {renderVerificationMeta(go.verified, go.sourceUrl, go.lastVerifiedDate)}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Dedicated Prominent District & National Emergency Contacts Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <p className="text-[11px] font-bold text-[#F42A41] uppercase tracking-wide flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              {t("24/7 EMERGENCY RESPONSE & HELPLINES", "২৪/৭ জরুরি যোগাযোগ ও অ্যাম্বুলেন্স সেবা")}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {isEn
                ? `${selectedDistrict.nameEn} District & National Emergency Contacts`
                : `${selectedDistrict.nameBn} জেলা ও জাতীয় জরুরি যোগাযোগ নম্বরসমূহ`}
            </h2>
          </div>
          <a
            href="tel:999"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F42A41] hover:bg-rose-700 text-white rounded-xl text-xs font-bold shrink-0"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t("Call 999 Immediately", "তাৎক্ষণিক ৯৯৯ কল করুন")}</span>
          </a>
        </div>

        {/* Always-Visible Bangladesh National Emergency Helplines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {NATIONAL_EMERGENCY_HELPLINES.map((nat) => {
            const toneClass =
              nat.tone === "rose"
                ? "bg-rose-50 border-rose-200 text-rose-900"
                : nat.tone === "emerald"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : nat.tone === "orange"
                ? "bg-amber-50 border-amber-200 text-amber-950"
                : "bg-sky-50 border-sky-200 text-sky-950";
            return (
              <div key={nat.id} className={`border rounded-2xl p-4 flex flex-col justify-between gap-3 ${toneClass}`}>
                <div>
                  <p className="text-2xl font-bold tabular-nums">{nat.number}</p>
                  <h3 className="text-sm font-bold mt-0.5">{isEn ? nat.titleEn : nat.titleBn}</h3>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">
                    {isEn ? nat.subtitleEn : nat.subtitleBn}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10">
                  <a
                    href={`tel:${nat.number}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{t("Call", "কল করুন")}</span>
                  </a>
                  <a
                    href={nat.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold underline opacity-80 hover:opacity-100"
                  >
                    {t("Official Portal", "অফিসিয়াল")}
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* District-Specific Verified Emergency Contacts */}
        <div className="space-y-3 pt-1">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Ambulance className="w-4 h-4 text-[#F42A41]" />
            {isEn
              ? `Verified Emergency Contacts in ${selectedDistrict.nameEn}`
              : `${selectedDistrict.nameBn} জেলার যাচাইকৃত জরুরি যোগাযোগ (অ্যাম্বুলেন্স, ফায়ার, থানা, জরুরি বিভাগ)`}
          </h3>

          {districtEmergency.length === 0 ? (
            renderEmptyDistrictNotice(
              "স্থানীয় অ্যাম্বুলেন্স ও জরুরি যোগাযোগ",
              "Local District Emergency & Ambulance Contacts",
              [
                { label: "জাতীয় জরুরি সেবা ৯৯৯", url: "tel:999" },
                { label: "স্বাস্থ্য বাতায়ন ১৬২৬৩", url: "tel:16263" },
                { label: `${selectedDistrict.nameBn} পোর্টাল`, url: selectedDistrict.portalUrl }
              ]
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {districtEmergency.map((em) => (
                <article key={em.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/60 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      {em.logoUrl ? (
                        <img
                          src={em.logoUrl}
                          alt={em.title}
                          className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-[#F42A41] flex items-center justify-center shrink-0">
                          <Ambulance className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#F42A41]">
                          {isEn ? EMERGENCY_CATEGORY_LABELS[em.category].en : EMERGENCY_CATEGORY_LABELS[em.category].bn}
                        </p>
                        <h4 className="text-sm font-bold text-slate-900 leading-snug">{em.title}</h4>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {em.address} · {selectedDistrict.nameBn}
                      </span>
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/70 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${sanitizePhoneForTel(em.phone)}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F42A41] hover:bg-rose-700 text-white rounded-xl text-xs font-bold tabular-nums"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{em.phone}</span>
                      </a>
                      <a
                        href={buildGoogleMapsUrl(`${em.title}, ${em.address}`, em.googleMapsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 hover:border-[#006A4E] text-slate-800 rounded-xl text-xs font-bold"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                        <span>{t("Google Maps", "গুগল ম্যাপ")}</span>
                      </a>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>{em.verified ? t("Verified", "যাচাইকৃত") : t("Pending", "যাচাই চলমান")}</span>
                      <a href={em.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#006A4E] underline">
                        {t("Source", "সূত্র")} ({em.lastVerifiedDate})
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Hospital Details Modal */}
      {detailModalItem && (
        <div
          className="sn-modal-overlay fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="sn-modal-panel bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#006A4E]">
                  {isEn ? detailModalItem.facilityTypeEn : detailModalItem.facilityTypeBn}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{detailModalItem.nameBn}</h3>
                <p className="text-xs text-slate-500">{detailModalItem.nameEn}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailModalItem.imageUrl && (
              <img
                src={detailModalItem.imageUrl}
                alt={detailModalItem.nameBn}
                className="w-full h-44 object-cover rounded-xl border border-slate-200"
              />
            )}

            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p>
                <strong>{t("Address:", "ঠিকানা:")}</strong> {detailModalItem.address}
              </p>
              <p className="tabular-nums">
                <strong>{t("Official Phone:", "অফিসিয়াল ফোন:")}</strong> {detailModalItem.phone}
              </p>
              {detailModalItem.ambulancePhone && (
                <p className="tabular-nums">
                  <strong>{t("Ambulance Phone:", "অ্যাম্বুলেন্স নম্বর:")}</strong> {detailModalItem.ambulancePhone}
                </p>
              )}
              {detailModalItem.email && (
                <p>
                  <strong>{t("Email:", "ইমেইল:")}</strong> {detailModalItem.email}
                </p>
              )}
              <p>
                <strong>{t("Emergency Dept:", "জরুরি বিভাগ:")}</strong>{" "}
                {detailModalItem.hasEmergency ? t("24/7 Available", "২৪/৭ চালু রয়েছে") : t("Contact Office", "অফিসে যোগাযোগ করুন")}
              </p>
              <p>
                <strong>{t("Ambulance:", "অ্যাম্বুলেন্স:")}</strong>{" "}
                {detailModalItem.hasAmbulance ? t("Available", "রয়েছে") : t("Check with 999 / Office", "৯৯৯ বা অফিসে যোগাযোগ করুন")}
              </p>
              {(detailModalItem.detailsBn || detailModalItem.detailsEn) && (
                <p className="pt-1 text-slate-600 leading-relaxed">
                  {isEn ? detailModalItem.detailsEn || detailModalItem.detailsBn : detailModalItem.detailsBn}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${sanitizePhoneForTel(detailModalItem.phone)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#006A4E] text-white rounded-xl text-xs font-bold"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{t("Call Now", "কল করুন")}</span>
              </a>
              <a
                href={buildGoogleMapsUrl(
                  `${detailModalItem.nameEn}, ${detailModalItem.address}`,
                  detailModalItem.googleMapsUrl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold"
              >
                <Navigation className="w-3.5 h-3.5 text-[#006A4E]" />
                <span>{t("Open Google Maps", "গুগল ম্যাপে দেখুন")}</span>
              </a>
              {detailModalItem.websiteUrl && (
                <a
                  href={detailModalItem.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{t("Website", "ওয়েবসাইট")}</span>
                </a>
              )}
            </div>

            {renderVerificationMeta(
              detailModalItem.verified,
              detailModalItem.sourceUrl,
              detailModalItem.lastVerifiedDate
            )}
          </div>
        </div>
      )}
    </div>
  );
}
