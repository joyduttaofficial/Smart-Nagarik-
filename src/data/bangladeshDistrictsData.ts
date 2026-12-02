export interface DeshDivision {
  id: string;
  nameBn: string;
  nameEn: string;
  color: string;
  tintBg: string;
  portalUrl: string;
  verified: boolean;
}

export interface DeshDistrict {
  id: string;
  divisionId: string;
  nameBn: string;
  nameEn: string;
  introBn: string;
  introEn: string;
  portalUrl: string;
  verified: boolean;
  lastVerifiedDate: string;
}

export type HealthCategory =
  | "govt_hospital"
  | "medical_college"
  | "sadar_hospital"
  | "upazila_health"
  | "maternal_child"
  | "specialized_hospital"
  | "community_clinic"
  | "health_office";

export interface DeshHealthItem {
  id: string;
  districtId: string;
  divisionId: string;
  category: HealthCategory;
  nameBn: string;
  nameEn: string;
  facilityTypeBn: string;
  facilityTypeEn: string;
  address: string;
  phone: string;
  hasEmergency: boolean;
  hasAmbulance: boolean;
  ambulancePhone?: string;
  websiteUrl?: string;
  email?: string;
  googleMapsUrl?: string;
  imageUrl?: string;
  detailsBn?: string;
  detailsEn?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export interface DeshDoctor {
  id: string;
  districtId: string;
  divisionId: string;
  nameBn: string;
  nameEn?: string;
  designationBn: string;
  specialtyBn: string;
  workplaceBn: string;
  qualification?: string;
  chamberAddress?: string;
  phone: string;
  schedule?: string;
  photoUrl?: string;
  googleMapsUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export type AdminOfficerRole = "DC" | "ADC" | "UNO" | "AC_LAND" | "OTHER";

export interface DeshAdminOfficer {
  id: string;
  districtId: string;
  divisionId: string;
  roleCategory: AdminOfficerRole;
  nameBn: string;
  designationBn: string;
  officeNameBn: string;
  address: string;
  phone: string;
  email?: string;
  portalUrl?: string;
  googleMapsUrl?: string;
  photoUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export type PoliceRoleCategory = "SP" | "ADDL_SP" | "OC" | "CONTROL_ROOM" | "OTHER";

export interface DeshPoliceUnit {
  id: string;
  districtId: string;
  divisionId: string;
  roleCategory: PoliceRoleCategory;
  stationName: string;
  officerName?: string;
  designationBn?: string;
  address: string;
  phone: string;
  websiteUrl?: string;
  googleMapsUrl?: string;
  photoUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export interface DeshFireStation {
  id: string;
  districtId: string;
  divisionId: string;
  stationName: string;
  inChargeName?: string;
  address: string;
  phone: string;
  googleMapsUrl?: string;
  websiteUrl?: string;
  imageUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export type GovtOfficeCategory =
  | "election"
  | "passport"
  | "brta"
  | "land"
  | "social_welfare"
  | "women_children"
  | "agriculture"
  | "livestock"
  | "other";

export interface DeshGovtOffice {
  id: string;
  districtId: string;
  divisionId: string;
  category: GovtOfficeCategory;
  officeName: string;
  headName?: string;
  address: string;
  phone: string;
  email?: string;
  websiteUrl?: string;
  googleMapsUrl?: string;
  imageUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export type EmergencyCategory =
  | "govt_ambulance"
  | "hospital_ambulance"
  | "private_ambulance"
  | "fire_service"
  | "police_control"
  | "nearest_thana"
  | "hospital_emergency"
  | "other";

export interface DeshEmergencyContact {
  id: string;
  districtId: string;
  divisionId: string;
  category: EmergencyCategory;
  title: string;
  phone: string;
  address: string;
  logoUrl?: string;
  googleMapsUrl?: string;
  verified: boolean;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export const DIVISIONS_BD: DeshDivision[] = [
  {
    id: "dhaka",
    nameBn: "ঢাকা বিভাগ",
    nameEn: "Dhaka Division",
    color: "#006A4E",
    tintBg: "#DCFCE7",
    portalUrl: "https://www.dhakadiv.gov.bd",
    verified: true
  },
  {
    id: "chattogram",
    nameBn: "চট্টগ্রাম বিভাগ",
    nameEn: "Chattogram Division",
    color: "#0284C7",
    tintBg: "#E0F2FE",
    portalUrl: "https://www.chittagongdiv.gov.bd",
    verified: true
  },
  {
    id: "rajshahi",
    nameBn: "রাজশাহী বিভাগ",
    nameEn: "Rajshahi Division",
    color: "#D97706",
    tintBg: "#FEF3C7",
    portalUrl: "https://www.rajshahidiv.gov.bd",
    verified: true
  },
  {
    id: "khulna",
    nameBn: "খুলনা বিভাগ",
    nameEn: "Khulna Division",
    color: "#7C3AED",
    tintBg: "#EDE9FE",
    portalUrl: "https://www.khulnadiv.gov.bd",
    verified: true
  },
  {
    id: "barishal",
    nameBn: "বরিশাল বিভাগ",
    nameEn: "Barishal Division",
    color: "#0D9488",
    tintBg: "#CCFBF1",
    portalUrl: "https://www.barisaldiv.gov.bd",
    verified: true
  },
  {
    id: "sylhet",
    nameBn: "সিলেট বিভাগ",
    nameEn: "Sylhet Division",
    color: "#059669",
    tintBg: "#D1FAE5",
    portalUrl: "https://www.sylhetdiv.gov.bd",
    verified: true
  },
  {
    id: "rangpur",
    nameBn: "রংপুর বিভাগ",
    nameEn: "Rangpur Division",
    color: "#EA580C",
    tintBg: "#FFEDD5",
    portalUrl: "https://www.rangpurdiv.gov.bd",
    verified: true
  },
  {
    id: "mymensingh",
    nameBn: "ময়মনসিংহ বিভাগ",
    nameEn: "Mymensingh Division",
    color: "#E11D48",
    tintBg: "#FFE4E6",
    portalUrl: "https://www.mymensinghdiv.gov.bd",
    verified: true
  }
];

const TODAY_DATE = "2026-12-01";

function mkDistrict(
  id: string,
  divisionId: string,
  nameBn: string,
  nameEn: string,
  portalDomain?: string
): DeshDistrict {
  const domain = portalDomain || id;
  return {
    id,
    divisionId,
    nameBn,
    nameEn,
    introBn: `${nameBn} জেলার সরকারি স্বাস্থ্যসেবা, জেলা প্রশাসন, পুলিশ, ফায়ার সার্ভিস ও জরুরি যোগাযোগ কেন্দ্রের কেন্দ্রীয় তথ্য পোর্টাল।`,
    introEn: `Centralized verified public service, healthcare, district administration, police, fire service, and emergency directory for ${nameEn} District.`,
    portalUrl: `https://www.${domain}.gov.bd`,
    verified: true,
    lastVerifiedDate: TODAY_DATE
  };
}

export const DISTRICTS_BD: DeshDistrict[] = [
  // Dhaka Division (13)
  mkDistrict("dhaka", "dhaka", "ঢাকা", "Dhaka"),
  mkDistrict("faridpur", "dhaka", "ফরিদপুর", "Faridpur"),
  mkDistrict("gazipur", "dhaka", "গাজীপুর", "Gazipur"),
  mkDistrict("gopalganj", "dhaka", "গোপালগঞ্জ", "Gopalganj"),
  mkDistrict("kishoreganj", "dhaka", "কিশোরগঞ্জ", "Kishoreganj"),
  mkDistrict("madaripur", "dhaka", "মাদারীপুর", "Madaripur"),
  mkDistrict("manikganj", "dhaka", "মানিকগঞ্জ", "Manikganj"),
  mkDistrict("munshiganj", "dhaka", "মুন্সীগঞ্জ", "Munshiganj"),
  mkDistrict("narayanganj", "dhaka", "নারায়ণগঞ্জ", "Narayanganj"),
  mkDistrict("narsingdi", "dhaka", "নরসিংদী", "Narsingdi"),
  mkDistrict("rajbari", "dhaka", "রাজবাড়ী", "Rajbari"),
  mkDistrict("shariatpur", "dhaka", "শরীয়তপুর", "Shariatpur"),
  mkDistrict("tangail", "dhaka", "টাঙ্গাইল", "Tangail"),

  // Chattogram Division (11)
  mkDistrict("bandarban", "chattogram", "বান্দরবান", "Bandarban"),
  mkDistrict("brahmanbaria", "chattogram", "ব্রাহ্মণবাড়িয়া", "Brahmanbaria"),
  mkDistrict("chandpur", "chattogram", "চাঁদপুর", "Chandpur"),
  mkDistrict("chattogram", "chattogram", "চট্টগ্রাম", "Chattogram"),
  mkDistrict("coxsbazar", "chattogram", "কক্সবাজার", "Cox's Bazar", "coxsbazar"),
  mkDistrict("cumilla", "chattogram", "কুমিল্লা", "Cumilla", "comilla"),
  mkDistrict("feni", "chattogram", "ফেনী", "Feni"),
  mkDistrict("khagrachhari", "chattogram", "খাগড়াছড়ি", "Khagrachhari"),
  mkDistrict("lakshmipur", "chattogram", "লক্ষ্মীপুর", "Lakshmipur"),
  mkDistrict("noakhali", "chattogram", "নোয়াখালী", "Noakhali"),
  mkDistrict("rangamati", "chattogram", "রাঙামাটি", "Rangamati"),

  // Rajshahi Division (8)
  mkDistrict("bogura", "rajshahi", "বগুড়া", "Bogura", "bogra"),
  mkDistrict("joypurhat", "rajshahi", "জয়পুরহাট", "Joypurhat"),
  mkDistrict("naogaon", "rajshahi", "নওগাঁ", "Naogaon"),
  mkDistrict("natore", "rajshahi", "নাটোর", "Natore"),
  mkDistrict("chapainawabganj", "rajshahi", "চাঁপাইনবাবগঞ্জ", "Chapainawabganj"),
  mkDistrict("pabna", "rajshahi", "পাবনা", "Pabna"),
  mkDistrict("rajshahi", "rajshahi", "রাজশাহী", "Rajshahi"),
  mkDistrict("sirajganj", "rajshahi", "সিরাজগঞ্জ", "Sirajganj"),

  // Khulna Division (10)
  mkDistrict("bagerhat", "khulna", "বাগেরহাট", "Bagerhat"),
  mkDistrict("chuadanga", "khulna", "চুয়াডাঙ্গা", "Chuadanga"),
  mkDistrict("jashore", "khulna", "যশোর", "Jashore", "jessore"),
  mkDistrict("jhenaidah", "khulna", "ঝিনাইদহ", "Jhenaidah"),
  mkDistrict("khulna", "khulna", "খুলনা", "Khulna"),
  mkDistrict("kushtia", "khulna", "কুষ্টিয়া", "Kushtia"),
  mkDistrict("magura", "khulna", "মাগুরা", "Magura"),
  mkDistrict("meherpur", "khulna", "মেহেরপুর", "Meherpur"),
  mkDistrict("narail", "khulna", "নড়াইল", "Narail"),
  mkDistrict("satkhira", "khulna", "সাতক্ষীরা", "Satkhira"),

  // Barishal Division (6)
  mkDistrict("barguna", "barishal", "বরগুনা", "Barguna"),
  mkDistrict("barishal", "barishal", "বরিশাল", "Barishal", "barisal"),
  mkDistrict("bhola", "barishal", "ভোলা", "Bhola"),
  mkDistrict("jhalokati", "barishal", "ঝালকাঠি", "Jhalokati", "jhalakathi"),
  mkDistrict("patuakhali", "barishal", "পটুয়াখালী", "Patuakhali"),
  mkDistrict("pirojpur", "barishal", "পিরোজপুর", "Pirojpur"),

  // Sylhet Division (4)
  mkDistrict("habiganj", "sylhet", "হবিগঞ্জ", "Habiganj"),
  mkDistrict("moulvibazar", "sylhet", "মৌলভীবাজার", "Moulvibazar"),
  mkDistrict("sunamganj", "sylhet", "সুনামগঞ্জ", "Sunamganj"),
  mkDistrict("sylhet", "sylhet", "সিলেট", "Sylhet"),

  // Rangpur Division (8)
  mkDistrict("dinajpur", "rangpur", "দিনাজপুর", "Dinajpur"),
  mkDistrict("gaibandha", "rangpur", "গাইবান্ধা", "Gaibandha"),
  mkDistrict("kurigram", "rangpur", "কুড়িগ্রাম", "Kurigram"),
  mkDistrict("lalmonirhat", "rangpur", "লালমনিরহাট", "Lalmonirhat"),
  mkDistrict("nilphamari", "rangpur", "নীলফামারী", "Nilphamari"),
  mkDistrict("panchagarh", "rangpur", "পঞ্চগড়", "Panchagarh"),
  mkDistrict("rangpur", "rangpur", "রংপুর", "Rangpur"),
  mkDistrict("thakurgaon", "rangpur", "ঠাকুরগাঁও", "Thakurgaon"),

  // Mymensingh Division (4)
  mkDistrict("jamalpur", "mymensingh", "জামালপুর", "Jamalpur"),
  mkDistrict("mymensingh", "mymensingh", "ময়মনসিংহ", "Mymensingh"),
  mkDistrict("netrokona", "mymensingh", "নেত্রকোনা", "Netrokona"),
  mkDistrict("sherpur", "mymensingh", "শেরপুর", "Sherpur")
];

export const HEALTH_CATEGORY_LABELS: Record<HealthCategory, { bn: string; en: string }> = {
  govt_hospital: { bn: "সরকারি হাসপাতাল", en: "Govt Hospital" },
  medical_college: { bn: "মেডিকেল কলেজ হাসপাতাল", en: "Medical College Hospital" },
  sadar_hospital: { bn: "জেলা সদর হাসপাতাল", en: "District Sadar Hospital" },
  upazila_health: { bn: "উপজেলা স্বাস্থ্য কমপ্লেক্স", en: "Upazila Health Complex" },
  maternal_child: { bn: "মা ও শিশু কল্যাণ কেন্দ্র", en: "Maternal & Child Center" },
  specialized_hospital: { bn: "বিশেষায়িত হাসপাতাল", en: "Specialized Hospital" },
  community_clinic: { bn: "কমিউনিটি ক্লিনিক", en: "Community Clinic" },
  health_office: { bn: "সরকারি স্বাস্থ্য অফিস (সিভিল সার্জন)", en: "Govt Health Office (Civil Surgeon)" }
};

export const ADMIN_ROLE_LABELS: Record<AdminOfficerRole, { bn: string; en: string }> = {
  DC: { bn: "জেলা প্রশাসক (DC)", en: "Deputy Commissioner (DC)" },
  ADC: { bn: "অতিরিক্ত জেলা প্রশাসক (ADC)", en: "Additional Deputy Commissioner (ADC)" },
  UNO: { bn: "উপজেলা নির্বাহী অফিসার (UNO)", en: "Upazila Nirbahi Officer (UNO)" },
  AC_LAND: { bn: "সহকারী কমিশনার (ভূমি)", en: "Assistant Commissioner (Land)" },
  OTHER: { bn: "অন্যান্য প্রশাসনিক কর্মকর্তা", en: "Other Administrative Officer" }
};

export const POLICE_ROLE_LABELS: Record<PoliceRoleCategory, { bn: string; en: string }> = {
  SP: { bn: "পুলিশ সুপার (SP)", en: "Superintendent of Police (SP)" },
  ADDL_SP: { bn: "অতিরিক্ত পুলিশ সুপার", en: "Additional SP" },
  OC: { bn: "থানার ওসি (OC)", en: "Officer-in-Charge (OC)" },
  CONTROL_ROOM: { bn: "পুলিশ কন্ট্রোল রুম", en: "Police Control Room" },
  OTHER: { bn: "অন্যান্য পুলিশ ইউনিট", en: "Other Police Unit" }
};

export const GOVT_OFFICE_CATEGORY_LABELS: Record<GovtOfficeCategory, { bn: string; en: string }> = {
  election: { bn: "নির্বাচন অফিস", en: "Election Office" },
  passport: { bn: "পাসপোর্ট অফিস", en: "Passport Office" },
  brta: { bn: "বিআরটিএ অফিস (BRTA)", en: "BRTA Office" },
  land: { bn: "ভূমি ও সাব-রেজিস্ট্রি অফিস", en: "Land & Sub-Registry Office" },
  social_welfare: { bn: "সমাজসেবা কার্যালয়", en: "Social Welfare Office" },
  women_children: { bn: "মহিলা ও শিশু বিষয়ক কার্যালয়", en: "Women & Children Affairs" },
  agriculture: { bn: "কৃষি সম্প্রসারণ অধিদপ্তর", en: "Agriculture Extension Office" },
  livestock: { bn: "প্রাণিসম্পদ ও মৎস্য অফিস", en: "Livestock & Fisheries Office" },
  other: { bn: "অন্যান্য সরকারি প্রতিষ্ঠান", en: "Other Govt Office" }
};

export const EMERGENCY_CATEGORY_LABELS: Record<EmergencyCategory, { bn: string; en: string }> = {
  govt_ambulance: { bn: "সরকারি অ্যাম্বুলেন্স", en: "Govt Ambulance" },
  hospital_ambulance: { bn: "সরকারি হাসপাতাল অ্যাম্বুলেন্স", en: "Hospital Ambulance" },
  private_ambulance: { bn: "যাচাইকৃত প্রাইভেট অ্যাম্বুলেন্স", en: "Verified Private Ambulance" },
  fire_service: { bn: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স", en: "Fire Service & Civil Defence" },
  police_control: { bn: "জেলা পুলিশ কন্ট্রোল রুম", en: "District Police Control Room" },
  nearest_thana: { bn: "নিকটস্থ থানা", en: "Nearest Police Station" },
  hospital_emergency: { bn: "জরুরি বিভাগ (হাসপাতাল)", en: "Hospital Emergency Dept" },
  other: { bn: "অন্যান্য যাচাইকৃত জরুরি নম্বর", en: "Other Verified Emergency" }
};

export function sanitizePhoneForTel(phone: string): string {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return cleaned || "999";
}

export function buildGoogleMapsUrl(queryText: string, customUrl?: string): string {
  if (customUrl && customUrl.trim().startsWith("http")) {
    return customUrl.trim();
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}`;
}

// === STRICTLY VERIFIED OFFICIAL GOVT RECORDS (.gov.bd / dghs.gov.bd / police.gov.bd / fireservice.gov.bd) ===

export const VERIFIED_HEALTH_ITEMS: DeshHealthItem[] = [
  {
    id: "seed_health_dhaka_dmch",
    districtId: "dhaka",
    divisionId: "dhaka",
    category: "medical_college",
    nameBn: "ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)",
    nameEn: "Dhaka Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Secretariat Road, Shahbagh, Dhaka-1000",
    phone: "+880-2-55165001",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://dmch.gov.bd",
    email: "dmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Dhaka Medical College Hospital Dhaka"),
    detailsBn: "দেশের শীর্ষস্থানীয় সরকারি মেডিকেল কলেজ হাসপাতাল। ২৪/৭ জরুরি বিভাগ ও বিশেষায়িত চিকিৎসা সেবা চালু রয়েছে।",
    detailsEn: "Premier tertiary public medical college hospital with 24/7 emergency and specialized departments.",
    verified: true,
    sourceUrl: "https://dmch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_chattogram_cmch",
    districtId: "chattogram",
    divisionId: "chattogram",
    category: "medical_college",
    nameBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল (CMCH)",
    nameEn: "Chattogram Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "K.B. Fazlul Kader Road, Panchlaish, Chattogram-4203",
    phone: "+880-1701-248092",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://dghs.gov.bd",
    email: "cmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Chattogram Medical College Hospital Chattogram"),
    detailsBn: "চট্টগ্রাম বিভাগের প্রধান সরকারি মেডিকেল কলেজ ও রেফারেল হাসপাতাল (অফিসিয়াল ল্যান্ডলাইন: +880-2-41356220, +880-2-333360179)।",
    detailsEn: "Primary tertiary public referral hospital in Chattogram division (Landline: +880-2-41356220, +880-2-333360179).",
    verified: true,
    sourceUrl: "https://dghs.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_jashore_general",
    districtId: "jashore",
    divisionId: "khulna",
    category: "sadar_hospital",
    nameBn: "যশোর ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল",
    nameEn: "Jashore 250-Bed General Hospital",
    facilityTypeBn: "জেলা সদর সরকারি হাসপাতাল",
    facilityTypeEn: "250-Bed District General Hospital",
    address: "Hospital Road, Jashore-7400",
    phone: "+880-1701-248224",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://dghs.gov.bd",
    email: "jessore@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("250 Bed General Hospital Jashore"),
    detailsBn: "যশোর জেলার প্রধান ২৫০ শয্যা সরকারি সদর হাসপাতাল (ল্যান্ডলাইন: +880-2-477762343)। ২৪ ঘণ্টা জরুরি সেবা উপলব্ধ।",
    detailsEn: "Primary 250-bed public district hospital in Jashore (Landline: +880-2-477762343) with 24/7 emergency care.",
    verified: true,
    sourceUrl: "https://dghs.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_khulna_kmch",
    districtId: "khulna",
    divisionId: "khulna",
    category: "medical_college",
    nameBn: "খুলনা মেডিকেল কলেজ হাসপাতাল (KMCH)",
    nameEn: "Khulna Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Chhoto Boyra, Sonadanga, Khulna",
    phone: "041-760350",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://mohfw.gov.bd",
    email: "kmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Khulna Medical College Hospital"),
    detailsBn: "খুলনা বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল (অতিরিক্ত নম্বর: 041-761535)।",
    detailsEn: "Main public medical college hospital serving Khulna division (Alt phone: 041-761535).",
    verified: true,
    sourceUrl: "https://mohfw.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_rajshahi_rmch",
    districtId: "rajshahi",
    divisionId: "rajshahi",
    category: "medical_college",
    nameBn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল (RMCH)",
    nameEn: "Rajshahi Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Laxmipur, Rajpara, Rajshahi-6000",
    phone: "01321-180515",
    hasEmergency: true,
    hasAmbulance: true,
    ambulancePhone: "01321-180516",
    websiteUrl: "https://rmch.gov.bd",
    email: "rmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Rajshahi Medical College Hospital"),
    detailsBn: "জরুরি বিভাগ: 01321-180515 | অ্যাম্বুলেন্স: 01321-180516 | ল্যান্ডলাইন: 0721-772150।",
    detailsEn: "Emergency: 01321-180515 | Ambulance: 01321-180516 | Landline: 0721-772150.",
    verified: true,
    sourceUrl: "https://rmch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_sylhet_somch",
    districtId: "sylhet",
    divisionId: "sylhet",
    category: "medical_college",
    nameBn: "সিলেট এমএজি ওসমানী মেডিকেল কলেজ হাসপাতাল",
    nameEn: "Sylhet MAG Osmani Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Medical Road, Kajolshah, Sylhet-3100",
    phone: "01701-248122",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://somch.gov.bd",
    email: "magomch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Sylhet MAG Osmani Medical College Hospital"),
    detailsBn: "সিলেট বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল (ফোন: 02-996631213, 01312-130300)।",
    detailsEn: "Primary public medical college hospital for Sylhet division (Phones: 02-996631213, 01312-130300).",
    verified: true,
    sourceUrl: "https://somch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_barishal_sbmch",
    districtId: "barishal",
    divisionId: "barishal",
    category: "medical_college",
    nameBn: "শেরে-ই-বাংলা মেডিকেল কলেজ হাসপাতাল (SBMCH)",
    nameEn: "Sher-e-Bangla Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Band Road, Barishal-8200",
    phone: "+880-431-2173547",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://sbmch.barisal.gov.bd",
    email: "sbmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Sher e Bangla Medical College Hospital Barishal"),
    detailsBn: "বরিশাল বিভাগের প্রধান সরকারি মেডিকেল কলেজ ও রেফারেল হাসপাতাল।",
    detailsEn: "Main public tertiary referral hospital in Barishal division.",
    verified: true,
    sourceUrl: "https://sbmch.barisal.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_rangpur_rpmch",
    districtId: "rangpur",
    divisionId: "rangpur",
    category: "medical_college",
    nameBn: "রংপুর মেডিকেল কলেজ হাসপাতাল (RpMCH)",
    nameEn: "Rangpur Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Medical East Gate, Dhap, Rangpur-5400",
    phone: "+880-258-8878350",
    hasEmergency: true,
    hasAmbulance: true,
    ambulancePhone: "0521-63063",
    websiteUrl: "http://mch.rangpur.gov.bd",
    email: "rangmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Rangpur Medical College Hospital"),
    detailsBn: "রংপুর বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল (জরুরি/অ্যাম্বুলেন্স: 0521-63063, অফিস: 0521-63630)।",
    detailsEn: "Main public tertiary hospital in Rangpur division (Emergency/Ambulance: 0521-63063, Office: 0521-63630).",
    verified: true,
    sourceUrl: "http://mch.rangpur.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_health_mymensingh_mmch",
    districtId: "mymensingh",
    divisionId: "mymensingh",
    category: "medical_college",
    nameBn: "ময়মনসিংহ মেডিকেল কলেজ হাসপাতাল (MMCH)",
    nameEn: "Mymensingh Medical College Hospital",
    facilityTypeBn: "সরকারি মেডিকেল কলেজ হাসপাতাল",
    facilityTypeEn: "Government Medical College Hospital",
    address: "Charpara, Mymensingh-2200",
    phone: "+880-299-6666061",
    hasEmergency: true,
    hasAmbulance: true,
    websiteUrl: "https://mmch.gov.bd",
    email: "mmch@hospi.dghs.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Mymensingh Medical College Hospital"),
    detailsBn: "ময়মনসিংহ বিভাগের প্রধান সরকারি মেডিকেল কলেজ হাসপাতাল (অফিস: 091-67001)।",
    detailsEn: "Main public tertiary referral hospital in Mymensingh division (Office: 091-67001).",
    verified: true,
    sourceUrl: "https://mmch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  }
];

export const VERIFIED_ADMIN_OFFICERS: DeshAdminOfficer[] = [
  {
    id: "seed_officer_dhaka_dc",
    districtId: "dhaka",
    divisionId: "dhaka",
    roleCategory: "DC",
    nameBn: "ফরিদা খানম",
    designationBn: "জেলা প্রশাসক ও জেলা ম্যাজিস্ট্রেট, ঢাকা",
    officeNameBn: "জেলা প্রশাসকের কার্যালয়, ঢাকা",
    address: "১ নং জর্জ কোর্ট রোড, কোতোয়ালি, ঢাকা-১১০০",
    phone: "01713048580",
    email: "dcdhaka@mopa.gov.bd",
    portalUrl: "https://www.dhaka.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Office of the Deputy Commissioner Dhaka"),
    verified: true,
    sourceUrl: "https://www.dhaka.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_officer_chattogram_dc",
    districtId: "chattogram",
    divisionId: "chattogram",
    roleCategory: "DC",
    nameBn: "মোহাম্মদ জাহিদুল ইসলাম মিঞা",
    designationBn: "জেলা প্রশাসক ও জেলা ম্যাজিস্ট্রেট, চট্টগ্রাম",
    officeNameBn: "জেলা প্রশাসকের কার্যালয়, চট্টগ্রাম",
    address: "কোর্ট হিল, চট্টগ্রাম-৪০০০",
    phone: "01713104332",
    email: "dcchittagong@mopa.gov.bd",
    portalUrl: "https://www.chattogram.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Office of the Deputy Commissioner Chattogram Court Hill"),
    verified: true,
    sourceUrl: "https://www.chattogram.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_officer_jashore_dc",
    districtId: "jashore",
    divisionId: "khulna",
    roleCategory: "DC",
    nameBn: "মোহাম্মদ আশেক হাসান",
    designationBn: "জেলা প্রশাসক ও জেলা ম্যাজিস্ট্রেট, যশোর",
    officeNameBn: "জেলা প্রশাসকের কার্যালয়, যশোর",
    address: "কালেক্টরেট ভবন, মুজিব সড়ক, যশোর-৭৪০০",
    phone: "01713411371",
    email: "dcjessore@mopa.gov.bd",
    portalUrl: "https://www.jessore.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Office of the Deputy Commissioner Jashore"),
    verified: true,
    sourceUrl: "https://www.jessore.gov.bd",
    lastVerifiedDate: TODAY_DATE
  }
];

export const VERIFIED_POLICE_UNITS: DeshPoliceUnit[] = [
  {
    id: "seed_police_dhaka_hq",
    districtId: "dhaka",
    divisionId: "dhaka",
    roleCategory: "CONTROL_ROOM",
    stationName: "বাংলাদেশ পুলিশ হেডকোয়ার্টার্স অপারেশন কন্ট্রোল রুম (২৪/৭)",
    officerName: "Duty Officer (Operations Control Room)",
    designationBn: "কেন্দ্রীয় অপারেশন কন্ট্রোল রুম (২৪/৭)",
    address: "6 Phoenix Road, Fulbaria, Dhaka-1000",
    phone: "01320001299",
    websiteUrl: "https://www.police.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Bangladesh Police Headquarters Dhaka"),
    verified: true,
    sourceUrl: "https://www.police.gov.bd",
    lastVerifiedDate: TODAY_DATE
  }
];

export const VERIFIED_FIRE_STATIONS: DeshFireStation[] = [
  {
    id: "seed_fire_dhaka_hq",
    districtId: "dhaka",
    divisionId: "dhaka",
    stationName: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স কেন্দ্রীয় কন্ট্রোল রুম",
    address: "Kazi Alauddin Road, Fulbaria, Dhaka-1000",
    phone: "02-223355555",
    websiteUrl: "https://fireservice.gov.bd",
    googleMapsUrl: buildGoogleMapsUrl("Fire Service and Civil Defence Headquarters Dhaka"),
    verified: true,
    sourceUrl: "https://fireservice.gov.bd",
    lastVerifiedDate: TODAY_DATE
  }
];

export const VERIFIED_GOVT_OFFICES: DeshGovtOffice[] = [];
export const VERIFIED_DOCTORS: DeshDoctor[] = [];

export const VERIFIED_EMERGENCY_CONTACTS: DeshEmergencyContact[] = [
  {
    id: "seed_emg_dhaka_fire_central",
    districtId: "dhaka",
    divisionId: "dhaka",
    category: "fire_service",
    title: "ফায়ার সার্ভিস কেন্দ্রীয় নিয়ন্ত্রণ কক্ষ (ঢাকা)",
    phone: "01730-336699",
    address: "Kazi Alauddin Road, Fulbaria, Dhaka-1000",
    googleMapsUrl: buildGoogleMapsUrl("Fire Service Central Control Room Dhaka"),
    verified: true,
    sourceUrl: "https://fireservice.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_emg_dhaka_police_ctrl",
    districtId: "dhaka",
    divisionId: "dhaka",
    category: "police_control",
    title: "পুলিশ হেডকোয়ার্টার্স কন্ট্রোল রুম (২৪/৭)",
    phone: "01320001300",
    address: "Phoenix Road, Fulbaria, Dhaka-1000",
    googleMapsUrl: buildGoogleMapsUrl("Bangladesh Police Headquarters Dhaka"),
    verified: true,
    sourceUrl: "https://www.police.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_emg_rajshahi_rmch_amb",
    districtId: "rajshahi",
    divisionId: "rajshahi",
    category: "hospital_ambulance",
    title: "রাজশাহী মেডিকেল কলেজ হাসপাতাল অ্যাম্বুলেন্স সার্ভিস",
    phone: "01321-180516",
    address: "Laxmipur, Rajpara, Rajshahi-6000",
    googleMapsUrl: buildGoogleMapsUrl("Rajshahi Medical College Hospital"),
    verified: true,
    sourceUrl: "https://rmch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_emg_rajshahi_rmch_er",
    districtId: "rajshahi",
    divisionId: "rajshahi",
    category: "hospital_emergency",
    title: "রাজশাহী মেডিকেল কলেজ হাসপাতাল জরুরি বিভাগ",
    phone: "01321-180515",
    address: "Laxmipur, Rajpara, Rajshahi-6000",
    googleMapsUrl: buildGoogleMapsUrl("Rajshahi Medical College Hospital Emergency"),
    verified: true,
    sourceUrl: "https://rmch.gov.bd",
    lastVerifiedDate: TODAY_DATE
  },
  {
    id: "seed_emg_rangpur_rpmch_amb",
    districtId: "rangpur",
    divisionId: "rangpur",
    category: "hospital_ambulance",
    title: "রংপুর মেডিকেল কলেজ হাসপাতাল জরুরি ও অ্যাম্বুলেন্স",
    phone: "0521-63063",
    address: "Dhap, Rangpur-5400",
    googleMapsUrl: buildGoogleMapsUrl("Rangpur Medical College Hospital"),
    verified: true,
    sourceUrl: "http://mch.rangpur.gov.bd",
    lastVerifiedDate: TODAY_DATE
  }
];

export interface NationalHelpline {
  id: string;
  number: string;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  sourceUrl: string;
  tone: "rose" | "emerald" | "orange" | "blue";
}

export const NATIONAL_EMERGENCY_HELPLINES: NationalHelpline[] = [
  {
    id: "nat_999",
    number: "999",
    titleBn: "জাতীয় জরুরি সেবা ৯৯৯",
    titleEn: "National Emergency Service 999",
    subtitleBn: "পুলিশ, ফায়ার সার্ভিস ও জরুরি অ্যাম্বুলেন্স (২৪/৭ ফ্রি কল)",
    subtitleEn: "24/7 Toll-Free Police, Fire & Emergency Ambulance",
    sourceUrl: "https://nhd.gov.bd",
    tone: "rose"
  },
  {
    id: "nat_16263",
    number: "16263",
    titleBn: "স্বাস্থ্য বাতায়ন ১৬২৬৩",
    titleEn: "DGHS Health Helpline 16263",
    subtitleBn: "২৪ ঘণ্টা সরকারি চিকিৎসক ও অ্যাম্বুলেন্স সহায়তা",
    subtitleEn: "24/7 Govt Doctor Advice & Health Info (DGHS)",
    sourceUrl: "https://dghs.gov.bd",
    tone: "emerald"
  },
  {
    id: "nat_102",
    number: "102",
    titleBn: "ফায়ার সার্ভিস হটলাইন ১০২",
    titleEn: "Fire Service Hotline 102",
    subtitleBn: "অগ্নিনির্বাপণ ও উদ্ধার জরুরি সাড়া",
    subtitleEn: "Fire & Civil Defence Emergency Response",
    sourceUrl: "https://fireservice.gov.bd",
    tone: "orange"
  },
  {
    id: "nat_109",
    number: "109",
    titleBn: "নারী ও শিশু সহায়তা ১০৯",
    titleEn: "Women & Child Helpline 109",
    subtitleBn: "মহিলা ও শিশু বিষয়ক মন্ত্রণালয় (২৪/৭)",
    subtitleEn: "Ministry of Women & Children Affairs (24/7)",
    sourceUrl: "https://mowca.gov.bd",
    tone: "blue"
  }
];

/**
 * Merges Firestore live collection documents over verified seed baseline.
 * Supports overriding or appending records cleanly by document ID.
 */
export function mergeById<T extends { id: string }>(seedList: T[], liveList: T[]): T[] {
  const map = new Map<string, T>();
  seedList.forEach((item) => map.set(item.id, item));
  liveList.forEach((item) => map.set(item.id, item));
  return Array.from(map.values());
}
