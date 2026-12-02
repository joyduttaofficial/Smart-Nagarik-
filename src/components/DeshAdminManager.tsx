import React, { useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { compressAndValidateImage } from "../lib/imageCompressor";
import {
  ADMIN_ROLE_LABELS,
  AdminOfficerRole,
  DeshAdminOfficer,
  DeshDistrict,
  DeshDoctor,
  DeshEmergencyContact,
  DeshFireStation,
  DeshGovtOffice,
  DeshHealthItem,
  DeshPoliceUnit,
  DISTRICTS_BD,
  DIVISIONS_BD,
  EMERGENCY_CATEGORY_LABELS,
  EmergencyCategory,
  GOVT_OFFICE_CATEGORY_LABELS,
  GovtOfficeCategory,
  HEALTH_CATEGORY_LABELS,
  HealthCategory,
  mergeById,
  POLICE_ROLE_LABELS,
  PoliceRoleCategory,
  VERIFIED_ADMIN_OFFICERS,
  VERIFIED_DOCTORS,
  VERIFIED_EMERGENCY_CONTACTS,
  VERIFIED_FIRE_STATIONS,
  VERIFIED_GOVT_OFFICES,
  VERIFIED_HEALTH_ITEMS,
  VERIFIED_POLICE_UNITS
} from "../data/bangladeshDistrictsData";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Database,
  Edit2,
  Flame,
  HeartPulse,
  Landmark,
  MapPin,
  Plus,
  Shield,
  ShieldAlert,
  Stethoscope,
  Trash2,
  Upload,
  UserCheck
} from "lucide-react";

type DeshEntityType =
  | "health"
  | "doctors"
  | "officers"
  | "police"
  | "fire"
  | "offices"
  | "emergency"
  | "district_meta";

interface DeshAdminManagerProps {
  lang: "bn" | "en";
  isSuperAdmin: boolean;
  onLogAdminAction?: (actionType: string, details: string) => Promise<void>;
}

const COLLECTION_MAP: Record<DeshEntityType, string> = {
  health: "desh_health_items",
  doctors: "desh_doctors",
  officers: "desh_admin_officers",
  police: "desh_police_units",
  fire: "desh_fire_stations",
  offices: "desh_govt_offices",
  emergency: "desh_emergency_contacts",
  district_meta: "desh_districts"
};

export default function DeshAdminManager({
  lang,
  isSuperAdmin,
  onLogAdminAction
}: DeshAdminManagerProps) {
  const isEn = lang === "en";
  const t = (en: string, bn: string) => (isEn ? en : bn);

  const [selectedDivisionId, setSelectedDivisionId] = useState<string>("all");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("dhaka");
  const [entityType, setEntityType] = useState<DeshEntityType>("health");

  const [liveDistricts, setLiveDistricts] = useState<DeshDistrict[]>([]);
  const [liveHealth, setLiveHealth] = useState<DeshHealthItem[]>([]);
  const [liveDoctors, setLiveDoctors] = useState<DeshDoctor[]>([]);
  const [liveOfficers, setLiveOfficers] = useState<DeshAdminOfficer[]>([]);
  const [livePolice, setLivePolice] = useState<DeshPoliceUnit[]>([]);
  const [liveFire, setLiveFire] = useState<DeshFireStation[]>([]);
  const [liveOffices, setLiveOffices] = useState<DeshGovtOffice[]>([]);
  const [liveEmergency, setLiveEmergency] = useState<DeshEmergencyContact[]>([]);

  const [saving, setSaving] = useState<boolean>(false);
  const [seeding, setSeeding] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Unified Form State (covers all Desh entities cleanly)
  const [primaryTitle, setPrimaryTitle] = useState<string>("");
  const [secondaryTitle, setSecondaryTitle] = useState<string>("");
  const [subCategory, setSubCategory] = useState<string>("govt_hospital");
  const [personOrHeadName, setPersonOrHeadName] = useState<string>("");
  const [designationOrSpecialty, setDesignationOrSpecialty] = useState<string>("");
  const [workplaceOrQual, setWorkplaceOrQual] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [websiteUrl, setWebsiteUrl] = useState<string>("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [detailsNote, setDetailsNote] = useState<string>("");
  const [hasEmergency, setHasEmergency] = useState<boolean>(true);
  const [hasAmbulance, setHasAmbulance] = useState<boolean>(true);
  const [sourceUrl, setSourceUrl] = useState<string>("https://dghs.gov.bd");
  const [lastVerifiedDate, setLastVerifiedDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [verified, setVerified] = useState<boolean>(true);

  useEffect(() => {
    const unsubs = [
      onSnapshot(collection(db, "desh_districts"), (s) =>
        setLiveDistricts(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshDistrict)))
      ),
      onSnapshot(collection(db, "desh_health_items"), (s) =>
        setLiveHealth(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshHealthItem)))
      ),
      onSnapshot(collection(db, "desh_doctors"), (s) =>
        setLiveDoctors(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshDoctor)))
      ),
      onSnapshot(collection(db, "desh_admin_officers"), (s) =>
        setLiveOfficers(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshAdminOfficer)))
      ),
      onSnapshot(collection(db, "desh_police_units"), (s) =>
        setLivePolice(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshPoliceUnit)))
      ),
      onSnapshot(collection(db, "desh_fire_stations"), (s) =>
        setLiveFire(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshFireStation)))
      ),
      onSnapshot(collection(db, "desh_govt_offices"), (s) =>
        setLiveOffices(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshGovtOffice)))
      ),
      onSnapshot(collection(db, "desh_emergency_contacts"), (s) =>
        setLiveEmergency(s.docs.map((d) => ({ id: d.id, ...d.data() } as DeshEmergencyContact)))
      )
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const filteredDistrictOptions = useMemo(() => {
    const merged = mergeById(DISTRICTS_BD, liveDistricts);
    if (selectedDivisionId === "all") return merged;
    return merged.filter((d) => d.divisionId === selectedDivisionId);
  }, [selectedDivisionId, liveDistricts]);

  const currentDistrictObj = useMemo(
    () =>
      mergeById(DISTRICTS_BD, liveDistricts).find((d) => d.id === selectedDistrictId) || DISTRICTS_BD[0],
    [selectedDistrictId, liveDistricts]
  );

  const resetForm = (nextType: DeshEntityType = entityType) => {
    setEditingId(null);
    setPrimaryTitle("");
    setSecondaryTitle("");
    setPersonOrHeadName("");
    setDesignationOrSpecialty("");
    setWorkplaceOrQual("");
    setAddress("");
    setPhone("");
    setEmail("");
    setWebsiteUrl(currentDistrictObj.portalUrl);
    setGoogleMapsUrl("");
    setImageUrl("");
    setDetailsNote("");
    setHasEmergency(true);
    setHasAmbulance(true);
    setVerified(true);
    setLastVerifiedDate(new Date().toISOString().slice(0, 10));

    if (nextType === "health") {
      setSubCategory("govt_hospital");
      setSourceUrl("https://dghs.gov.bd");
    } else if (nextType === "doctors") {
      setSourceUrl("https://dghs.gov.bd");
    } else if (nextType === "officers") {
      setSubCategory("DC");
      setSourceUrl(currentDistrictObj.portalUrl);
    } else if (nextType === "police") {
      setSubCategory("OC");
      setSourceUrl("https://www.police.gov.bd");
    } else if (nextType === "fire") {
      setSourceUrl("https://fireservice.gov.bd");
    } else if (nextType === "offices") {
      setSubCategory("passport");
      setSourceUrl(currentDistrictObj.portalUrl);
    } else if (nextType === "emergency") {
      setSubCategory("govt_ambulance");
      setSourceUrl(currentDistrictObj.portalUrl);
    } else if (nextType === "district_meta") {
      setPrimaryTitle(currentDistrictObj.introBn);
      setSecondaryTitle(currentDistrictObj.introEn);
      setWebsiteUrl(currentDistrictObj.portalUrl);
      setSourceUrl(currentDistrictObj.portalUrl);
      setEditingId(currentDistrictObj.id);
    }
  };

  useEffect(() => {
    resetForm(entityType);
  }, [entityType, selectedDistrictId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await compressAndValidateImage(file, { maxWidth: 640, maxHeight: 640, quality: 0.72 });
      setImageUrl(res.dataUrl);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err?.message || "Image compression failed.");
    }
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      setErrorMsg(t("Only Super Admin can edit 64-district data.", "শুধুমাত্র সুপার এডমিন এই ডাটা সম্পাদনা করতে পারবেন।"));
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const colName = COLLECTION_MAP[entityType];
    const docId =
      entityType === "district_meta"
        ? currentDistrictObj.id
        : editingId || `${entityType}_${selectedDistrictId}_${Date.now()}`;
    const docPath = `${colName}/${docId}`;

    try {
      const baseMeta = {
        id: docId,
        districtId: currentDistrictObj.id,
        divisionId: currentDistrictObj.divisionId,
        verified,
        sourceUrl: sourceUrl.trim().slice(0, 990) || currentDistrictObj.portalUrl,
        lastVerifiedDate: lastVerifiedDate.trim().slice(0, 30) || new Date().toISOString().slice(0, 10)
      };

      let payload: Record<string, any> = {};

      if (entityType === "district_meta") {
        payload = {
          id: currentDistrictObj.id,
          divisionId: currentDistrictObj.divisionId,
          nameBn: currentDistrictObj.nameBn,
          nameEn: currentDistrictObj.nameEn,
          introBn: primaryTitle.trim() || currentDistrictObj.introBn,
          introEn: secondaryTitle.trim() || currentDistrictObj.introEn,
          portalUrl: websiteUrl.trim() || currentDistrictObj.portalUrl,
          verified,
          lastVerifiedDate: baseMeta.lastVerifiedDate
        };
      } else if (entityType === "health") {
        const cat = (subCategory || "govt_hospital") as HealthCategory;
        payload = {
          ...baseMeta,
          category: cat,
          nameBn: primaryTitle.trim().slice(0, 230),
          nameEn: (secondaryTitle.trim() || primaryTitle.trim()).slice(0, 230),
          facilityTypeBn: HEALTH_CATEGORY_LABELS[cat].bn,
          facilityTypeEn: HEALTH_CATEGORY_LABELS[cat].en,
          address: address.trim(),
          phone: phone.trim(),
          hasEmergency,
          hasAmbulance,
          websiteUrl: websiteUrl.trim(),
          email: email.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          imageUrl: imageUrl.trim(),
          detailsBn: detailsNote.trim()
        };
      } else if (entityType === "doctors") {
        payload = {
          ...baseMeta,
          nameBn: primaryTitle.trim().slice(0, 195),
          nameEn: secondaryTitle.trim(),
          designationBn: designationOrSpecialty.trim(),
          specialtyBn: subCategory.trim() || "মেডিসিন / সরকারি চিকিৎসক",
          workplaceBn: workplaceOrQual.trim(),
          qualification: detailsNote.trim(),
          chamberAddress: address.trim(),
          phone: phone.trim(),
          schedule: email.trim(),
          photoUrl: imageUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim()
        };
      } else if (entityType === "officers") {
        const roleCat = (subCategory || "DC") as AdminOfficerRole;
        payload = {
          ...baseMeta,
          roleCategory: roleCat,
          nameBn: primaryTitle.trim().slice(0, 195),
          designationBn: designationOrSpecialty.trim() || ADMIN_ROLE_LABELS[roleCat].bn,
          officeNameBn: secondaryTitle.trim() || `${currentDistrictObj.nameBn} প্রশাসন কার্যালয়`,
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          portalUrl: websiteUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          photoUrl: imageUrl.trim()
        };
      } else if (entityType === "police") {
        const polCat = (subCategory || "OC") as PoliceRoleCategory;
        payload = {
          ...baseMeta,
          roleCategory: polCat,
          stationName: primaryTitle.trim().slice(0, 230),
          officerName: personOrHeadName.trim(),
          designationBn: designationOrSpecialty.trim(),
          address: address.trim(),
          phone: phone.trim(),
          websiteUrl: websiteUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          photoUrl: imageUrl.trim()
        };
      } else if (entityType === "fire") {
        payload = {
          ...baseMeta,
          stationName: primaryTitle.trim().slice(0, 230),
          inChargeName: personOrHeadName.trim(),
          address: address.trim(),
          phone: phone.trim(),
          websiteUrl: websiteUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          imageUrl: imageUrl.trim()
        };
      } else if (entityType === "offices") {
        const offCat = (subCategory || "other") as GovtOfficeCategory;
        payload = {
          ...baseMeta,
          category: offCat,
          officeName: primaryTitle.trim().slice(0, 230),
          headName: personOrHeadName.trim(),
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          websiteUrl: websiteUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim(),
          imageUrl: imageUrl.trim()
        };
      } else if (entityType === "emergency") {
        const emgCat = (subCategory || "govt_ambulance") as EmergencyCategory;
        payload = {
          ...baseMeta,
          category: emgCat,
          title: primaryTitle.trim().slice(0, 230),
          phone: phone.trim(),
          address: address.trim(),
          logoUrl: imageUrl.trim(),
          googleMapsUrl: googleMapsUrl.trim()
        };
      }

      await setDoc(doc(db, colName, docId), payload, { merge: true });
      await onLogAdminAction?.(
        "Desh District CMS Save",
        `${currentDistrictObj.nameEn} (${colName}): ${primaryTitle.slice(0, 60)}`
      );

      setStatusMsg(t("Saved successfully to Firestore!", "সফলভাবে ডাটাবেসে সংরক্ষণ করা হয়েছে!"));
      if (entityType !== "district_meta") {
        resetForm(entityType);
      }
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      try {
        handleFirestoreError(err, editingId ? OperationType.UPDATE : OperationType.CREATE, docPath);
      } catch (wrapped: any) {
        setErrorMsg(wrapped.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (id: string, title: string) => {
    if (!isSuperAdmin) return;
    if (!confirm(t(`Delete '${title}' from Firestore?`, `আপনি কি '${title}' মুছে ফেলতে চান?`))) return;
    const colName = COLLECTION_MAP[entityType];
    try {
      await deleteDoc(doc(db, colName, id));
      await onLogAdminAction?.("Desh CMS Delete", `Deleted ${colName}/${id} (${title})`);
      setStatusMsg(t("Record deleted.", "রেকর্ডটি মুছে ফেলা হয়েছে।"));
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
      } catch (wrapped: any) {
        setErrorMsg(wrapped.message);
      }
    }
  };

  const handleSeedVerifiedBaseline = async () => {
    if (!isSuperAdmin) return;
    setSeeding(true);
    setErrorMsg(null);
    try {
      for (const div of DIVISIONS_BD) {
        await setDoc(doc(db, "desh_divisions", div.id), div, { merge: true });
      }
      for (const dist of DISTRICTS_BD) {
        await setDoc(doc(db, "desh_districts", dist.id), dist, { merge: true });
      }
      for (const h of VERIFIED_HEALTH_ITEMS) {
        await setDoc(doc(db, "desh_health_items", h.id), h, { merge: true });
      }
      for (const o of VERIFIED_ADMIN_OFFICERS) {
        await setDoc(doc(db, "desh_admin_officers", o.id), o, { merge: true });
      }
      for (const p of VERIFIED_POLICE_UNITS) {
        await setDoc(doc(db, "desh_police_units", p.id), p, { merge: true });
      }
      for (const f of VERIFIED_FIRE_STATIONS) {
        await setDoc(doc(db, "desh_fire_stations", f.id), f, { merge: true });
      }
      for (const e of VERIFIED_EMERGENCY_CONTACTS) {
        await setDoc(doc(db, "desh_emergency_contacts", e.id), e, { merge: true });
      }
      await onLogAdminAction?.(
        "Desh Baseline Seed",
        "Seeded 8 divisions, 64 districts metadata, and verified .gov.bd records to Firestore."
      );
      setStatusMsg(
        t(
          "All 8 divisions, 64 districts & verified .gov.bd records synced to Firestore!",
          "৮ বিভাগ, ৬৪ জেলা এবং যাচাইকৃত সরকারি তথ্য সফলভাবে ফায়ারস্টোরে যুক্ত হয়েছে!"
        )
      );
      setTimeout(() => setStatusMsg(null), 5000);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, "desh_seed_batch");
      } catch (wrapped: any) {
        setErrorMsg(wrapped.message);
      }
    } finally {
      setSeeding(false);
    }
  };

  // Current district's records list for active entityType
  const currentList: any[] = useMemo(() => {
    if (entityType === "health") {
      return mergeById(VERIFIED_HEALTH_ITEMS, liveHealth).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "doctors") {
      return mergeById(VERIFIED_DOCTORS, liveDoctors).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "officers") {
      return mergeById(VERIFIED_ADMIN_OFFICERS, liveOfficers).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "police") {
      return mergeById(VERIFIED_POLICE_UNITS, livePolice).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "fire") {
      return mergeById(VERIFIED_FIRE_STATIONS, liveFire).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "offices") {
      return mergeById(VERIFIED_GOVT_OFFICES, liveOffices).filter((i) => i.districtId === selectedDistrictId);
    }
    if (entityType === "emergency") {
      return mergeById(VERIFIED_EMERGENCY_CONTACTS, liveEmergency).filter((i) => i.districtId === selectedDistrictId);
    }
    return [];
  }, [entityType, selectedDistrictId, liveHealth, liveDoctors, liveOfficers, livePolice, liveFire, liveOffices, liveEmergency]);

  const startEditingItem = (item: any) => {
    setEditingId(item.id);
    setAddress(item.address || item.chamberAddress || "");
    setPhone(item.phone || "");
    setGoogleMapsUrl(item.googleMapsUrl || "");
    setSourceUrl(item.sourceUrl || "");
    setLastVerifiedDate(item.lastVerifiedDate || new Date().toISOString().slice(0, 10));
    setVerified(Boolean(item.verified));

    if (entityType === "health") {
      setPrimaryTitle(item.nameBn || "");
      setSecondaryTitle(item.nameEn || "");
      setSubCategory(item.category || "govt_hospital");
      setEmail(item.email || "");
      setWebsiteUrl(item.websiteUrl || "");
      setImageUrl(item.imageUrl || "");
      setHasEmergency(Boolean(item.hasEmergency));
      setHasAmbulance(Boolean(item.hasAmbulance));
      setDetailsNote(item.detailsBn || "");
    } else if (entityType === "doctors") {
      setPrimaryTitle(item.nameBn || "");
      setSecondaryTitle(item.nameEn || "");
      setDesignationOrSpecialty(item.designationBn || "");
      setSubCategory(item.specialtyBn || "");
      setWorkplaceOrQual(item.workplaceBn || "");
      setDetailsNote(item.qualification || "");
      setEmail(item.schedule || "");
      setImageUrl(item.photoUrl || "");
    } else if (entityType === "officers") {
      setPrimaryTitle(item.nameBn || "");
      setSecondaryTitle(item.officeNameBn || "");
      setDesignationOrSpecialty(item.designationBn || "");
      setSubCategory(item.roleCategory || "DC");
      setEmail(item.email || "");
      setWebsiteUrl(item.portalUrl || "");
      setImageUrl(item.photoUrl || "");
    } else if (entityType === "police") {
      setPrimaryTitle(item.stationName || "");
      setPersonOrHeadName(item.officerName || "");
      setDesignationOrSpecialty(item.designationBn || "");
      setSubCategory(item.roleCategory || "OC");
      setWebsiteUrl(item.websiteUrl || "");
      setImageUrl(item.photoUrl || "");
    } else if (entityType === "fire") {
      setPrimaryTitle(item.stationName || "");
      setPersonOrHeadName(item.inChargeName || "");
      setWebsiteUrl(item.websiteUrl || "");
      setImageUrl(item.imageUrl || "");
    } else if (entityType === "offices") {
      setPrimaryTitle(item.officeName || "");
      setPersonOrHeadName(item.headName || "");
      setSubCategory(item.category || "other");
      setEmail(item.email || "");
      setWebsiteUrl(item.websiteUrl || "");
      setImageUrl(item.imageUrl || "");
    } else if (entityType === "emergency") {
      setPrimaryTitle(item.title || "");
      setSubCategory(item.category || "govt_ambulance");
      setImageUrl(item.logoUrl || "");
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Bar: Division / District Scope + Seed Verified Data */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              {t("Filter by Division (8)", "বিভাগ নির্বাচন (৮টি)")}
            </label>
            <select
              value={selectedDivisionId}
              onChange={(e) => {
                const divId = e.target.value;
                setSelectedDivisionId(divId);
                if (divId !== "all") {
                  const first = DISTRICTS_BD.find((d) => d.divisionId === divId);
                  if (first) setSelectedDistrictId(first.id);
                }
              }}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="all">{t("All 8 Divisions (64 Districts)", "সকল ৮টি বিভাগ (৬৪ জেলা)")}</option>
              {DIVISIONS_BD.map((div) => (
                <option key={div.id} value={div.id}>
                  {isEn ? div.nameEn : div.nameBn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1">
              {t("Target District (64)", "টার্গেট জেলা নির্বাচন (৬৪টি)")}
            </label>
            <select
              value={selectedDistrictId}
              onChange={(e) => setSelectedDistrictId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-[#006A4E]"
            >
              {filteredDistrictOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {isEn ? `${d.nameEn} (${d.nameBn})` : `${d.nameBn} (${d.nameEn})`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSeedVerifiedBaseline}
          disabled={seeding || !isSuperAdmin}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer shrink-0"
        >
          <Database className="w-4 h-4 text-emerald-400" />
          <span>
            {seeding
              ? t("Syncing to Firestore...", "ডাটাবেসে সেভ হচ্ছে...")
              : t("Sync 64 Districts & Verified Govt Seed", "৬৪ জেলা ও যাচাইকৃত ডাটা ফায়ারস্টোরে সিঙ্ক করুন")}
          </span>
        </button>
      </div>

      {/* Entity Type Selector Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: "health", label: t("Hospitals & Health", "হাসপাতাল ও স্বাস্থ্য"), icon: <HeartPulse className="w-3.5 h-3.5" /> },
            { id: "doctors", label: t("Govt Doctors", "সরকারি ডাক্তার"), icon: <Stethoscope className="w-3.5 h-3.5" /> },
            { id: "officers", label: t("Admin (DC/UNO)", "জেলা প্রশাসন"), icon: <UserCheck className="w-3.5 h-3.5" /> },
            { id: "police", label: t("Police & OC", "পুলিশ ও থানা"), icon: <Shield className="w-3.5 h-3.5" /> },
            { id: "fire", label: t("Fire Service", "ফায়ার সার্ভিস"), icon: <Flame className="w-3.5 h-3.5" /> },
            { id: "offices", label: t("Govt Offices", "অন্যান্য অফিস"), icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: "emergency", label: t("Emergency / Ambulance", "জরুরি ও অ্যাম্বুলেন্স"), icon: <ShieldAlert className="w-3.5 h-3.5" /> },
            { id: "district_meta", label: t("District Intro & Portal", "জেলার বিবরণ ও পোর্টাল"), icon: <Landmark className="w-3.5 h-3.5" /> }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setEntityType(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors border ${
              entityType === tab.id
                ? "bg-[#006A4E] text-white border-[#006A4E]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-[#006A4E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Split Editor + Live District Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form (5 cols) */}
        <form onSubmit={handleSaveRecord} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#006A4E]" />
              {editingId && entityType !== "district_meta"
                ? t(`Edit Record (${currentDistrictObj.nameEn})`, `রেকর্ড সম্পাদনা (${currentDistrictObj.nameBn})`)
                : t(`Add / Update (${currentDistrictObj.nameEn})`, `নতুন তথ্য যুক্ত করুন (${currentDistrictObj.nameBn})`)}
            </h3>
            {editingId && entityType !== "district_meta" && (
              <button
                type="button"
                onClick={() => resetForm(entityType)}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {t("Cancel Edit", "বাতিল")}
              </button>
            )}
          </div>

          {entityType === "district_meta" ? (
            <>
              <div>
                <label className="font-bold text-slate-600 block mb-1">{t("District Intro (Bangla)", "জেলার পরিচিতি (বাংলা)")}</label>
                <textarea
                  rows={3}
                  value={primaryTitle}
                  onChange={(e) => setPrimaryTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">{t("District Intro (English)", "জেলার পরিচিতি (ইংরেজি)")}</label>
                <textarea
                  rows={2}
                  value={secondaryTitle}
                  onChange={(e) => setSecondaryTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">{t("Official Portal URL", "অফিসিয়াল পোর্টাল URL")}</label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>
            </>
          ) : (
            <>
              {/* Category / Role Selector */}
              {entityType === "health" && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Health Facility Type", "স্বাস্থ্য প্রতিষ্ঠানের ধরণ")}</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    {(Object.keys(HEALTH_CATEGORY_LABELS) as HealthCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {isEn ? HEALTH_CATEGORY_LABELS[k].en : HEALTH_CATEGORY_LABELS[k].bn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {entityType === "officers" && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Officer Role", "কর্মকর্তার পদবি ক্যাটাগরি")}</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    {(Object.keys(ADMIN_ROLE_LABELS) as AdminOfficerRole[]).map((k) => (
                      <option key={k} value={k}>
                        {isEn ? ADMIN_ROLE_LABELS[k].en : ADMIN_ROLE_LABELS[k].bn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {entityType === "police" && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Police Unit Type", "পুলিশ ইউনিটের ধরণ")}</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    {(Object.keys(POLICE_ROLE_LABELS) as PoliceRoleCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {isEn ? POLICE_ROLE_LABELS[k].en : POLICE_ROLE_LABELS[k].bn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {entityType === "offices" && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Office Category", "সরকারি অফিসের ধরণ")}</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    {(Object.keys(GOVT_OFFICE_CATEGORY_LABELS) as GovtOfficeCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {isEn ? GOVT_OFFICE_CATEGORY_LABELS[k].en : GOVT_OFFICE_CATEGORY_LABELS[k].bn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {entityType === "emergency" && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Emergency Category", "জরুরি সেবার ধরণ")}</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-semibold"
                  >
                    {(Object.keys(EMERGENCY_CATEGORY_LABELS) as EmergencyCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {isEn ? EMERGENCY_CATEGORY_LABELS[k].en : EMERGENCY_CATEGORY_LABELS[k].bn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Primary Name */}
              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  {entityType === "doctors" || entityType === "officers"
                    ? t("Full Name (Bangla) *", "পূর্ণ নাম (বাংলা) *")
                    : t("Institution / Station / Contact Title (Bangla) *", "প্রতিষ্ঠান / স্টেশন / শিরোনাম *")}
                </label>
                <input
                  type="text"
                  required
                  value={primaryTitle}
                  onChange={(e) => setPrimaryTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold"
                />
              </div>

              {(entityType === "health" || entityType === "doctors" || entityType === "officers") && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    {entityType === "officers"
                      ? t("Office Name (Bangla)", "দপ্তরের নাম")
                      : t("English Name", "ইংরেজি নাম")}
                  </label>
                  <input
                    type="text"
                    value={secondaryTitle}
                    onChange={(e) => setSecondaryTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              )}

              {(entityType === "police" || entityType === "fire" || entityType === "offices") && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    {t("Officer / OC / Station Head Name", "দায়িত্বপ্রাপ্ত কর্মকর্তা / ওসির নাম")}
                  </label>
                  <input
                    type="text"
                    value={personOrHeadName}
                    onChange={(e) => setPersonOrHeadName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              )}

              {(entityType === "doctors" || entityType === "officers" || entityType === "police") && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    {t("Official Designation / Responsibility", "অফিসিয়াল পদবি / দায়িত্ব")}
                  </label>
                  <input
                    type="text"
                    value={designationOrSpecialty}
                    onChange={(e) => setDesignationOrSpecialty(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              )}

              {entityType === "doctors" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">{t("Specialty", "বিশেষজ্ঞ ক্ষেত্র")}</label>
                    <input
                      type="text"
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-600 block mb-1">{t("Workplace", "কর্মস্থল হাসপাতাল")}</label>
                    <input
                      type="text"
                      value={workplaceOrQual}
                      onChange={(e) => setWorkplaceOrQual(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-600 block mb-1">{t("Full Address *", "পূর্ণ ঠিকানা *")}</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Official Phone *", "অফিসিয়াল ফোন *")}</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                    placeholder="017..."
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    {entityType === "doctors" ? t("Schedule", "সময়সূচি") : t("Email", "ইমেইল")}
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              {entityType === "health" && (
                <div className="flex flex-wrap gap-4 py-1">
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasEmergency}
                      onChange={(e) => setHasEmergency(e.target.checked)}
                    />
                    <span>{t("24/7 Emergency Dept", "জরুরি বিভাগ আছে")}</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasAmbulance}
                      onChange={(e) => setHasAmbulance(e.target.checked)}
                    />
                    <span>{t("Ambulance Available", "অ্যাম্বুলেন্স আছে")}</span>
                  </label>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Google Maps URL", "গুগল ম্যাপ URL")}</label>
                  <input
                    type="url"
                    value={googleMapsUrl}
                    onChange={(e) => setGoogleMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">{t("Official Website", "অফিসিয়াল ওয়েবসাইট")}</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  {t("Photo / Logo Upload (Optional)", "ছবি বা লোগো আপলোড (ঐচ্ছিক)")}
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t("Choose Image", "ছবি বাছাই")}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImageUpload} />
                  </label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="text-rose-600 font-bold hover:underline cursor-pointer"
                    >
                      {t("Remove", "মুছুন")}
                    </button>
                  )}
                </div>
              </div>

              {(entityType === "health" || entityType === "doctors") && (
                <div>
                  <label className="font-bold text-slate-600 block mb-1">
                    {entityType === "doctors" ? t("Qualification (MBBS, FCPS...)", "যোগ্যতা") : t("Additional Details", "অতিরিক্ত তথ্য")}
                  </label>
                  <textarea
                    rows={2}
                    value={detailsNote}
                    onChange={(e) => setDetailsNote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  />
                </div>
              )}
            </>
          )}

          {/* Mandatory Verification Provenance */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div>
              <label className="font-bold text-slate-700 block mb-1">{t("Official Source URL *", "তথ্যের অফিসিয়াল সূত্র (.gov.bd) *")}</label>
              <input
                type="url"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">{t("Verified Date", "যাচাইয়ের তারিখ")}</label>
                <input
                  type="date"
                  value={lastVerifiedDate}
                  onChange={(e) => setLastVerifiedDate(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-bold text-[#006A4E] cursor-pointer mt-4">
                <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} />
                <span>{t("Mark Verified", "যাচাইকৃত (Verified)")}</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !isSuperAdmin}
            className="w-full py-2.5 bg-[#006A4E] hover:bg-[#00523C] disabled:opacity-50 text-white rounded-xl font-bold cursor-pointer"
          >
            {saving
              ? t("Saving to Firestore...", "সংরক্ষণ হচ্ছে...")
              : entityType === "district_meta"
              ? t("Update District Metadata", "জেলার তথ্য আপডেট করুন")
              : editingId
              ? t("Update Record", "রেকর্ড আপডেট করুন")
              : t("Publish Verified Record", "নতুন রেকর্ড পাবলিশ করুন")}
          </button>
        </form>

        {/* Live Records List for Selected District & Entity (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              {currentDistrictObj.nameBn} ({currentDistrictObj.nameEn}) —{" "}
              <span className="text-[#006A4E]">{currentList.length}</span> {t("records", "টি রেকর্ড")}
            </h3>
            <span className="text-[11px] font-mono text-slate-400">{COLLECTION_MAP[entityType]}</span>
          </div>

          {entityType === "district_meta" ? (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
              <p className="font-bold text-slate-900">
                {currentDistrictObj.nameBn} ({currentDistrictObj.nameEn})
              </p>
              <p className="text-slate-700">{currentDistrictObj.introBn}</p>
              <p className="text-slate-500">{currentDistrictObj.portalUrl}</p>
            </div>
          ) : currentList.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {t(
                "No records in this category for this district yet. Use the form on the left to add verified data.",
                "এই জেলার এই ক্যাটাগরিতে এখনো কোনো রেকর্ড নেই। বাম পাশের ফর্ম থেকে যাচাইকৃত তথ্য যুক্ত করুন।"
              )}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
              {currentList.map((item) => {
                const title = item.nameBn || item.stationName || item.officeName || item.title || item.id;
                return (
                  <div
                    key={item.id}
                    className="p-3.5 border border-slate-200 rounded-xl flex items-start justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <BadgeCheck className={`w-3.5 h-3.5 shrink-0 ${item.verified ? "text-[#006A4E]" : "text-amber-500"}`} />
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-600 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{item.address || item.chamberAddress || "-"}</span>
                      </p>
                      <p className="text-[11px] font-mono text-[#006A4E] font-bold">
                        {item.phone} · <span className="text-slate-400 font-normal">{item.lastVerifiedDate}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditingItem(item)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                        title={t("Edit", "সম্পাদনা")}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(item.id, title)}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg cursor-pointer"
                        title={t("Delete", "মুছুন")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
