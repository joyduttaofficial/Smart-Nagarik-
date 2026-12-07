export interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  /** Actions the AI Agent proposed with this answer (agent mode only). */
  actions?: import("./components/AgentActions").AgentAction[];
}

export interface ChatHistoryItem {
  role: "user" | "model";
  content: string;
}

export interface GovService {
  id: string;
  nameBangla: string;
  nameEnglish: string;
  url: string;
  description: string;
  requiredDocuments: string[];
  steps: string[];
  icon: string;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  fields: {
    key: string;
    label: string;
    placeholder: string;
    type: "text" | "textarea" | "date";
    required?: boolean;
  }[];
}

// ABOUT PAGE CMS TYPES
export interface FounderProfile {
  name: string;
  titleBn: string;
  titleEn: string;
  bioBn: string;
  bioEn: string;
  photoUrl: string;
  companyName: string;
  websiteUrl: string;
}

export interface CompanyInfo {
  nameBn: string;
  nameEn: string;
  logoUrl: string;
  officePhotoUrl: string;
  descriptionBn: string;
  descriptionEn: string;
  websiteUrl: string;
}

export interface PlatformScreenshot {
  id: string;
  titleBn: string;
  titleEn: string;
  captionBn: string;
  captionEn: string;
  category: "learning_dashboard" | "ai_tutor" | "courses" | "audio_lessons" | "reports" | "other";
  imageUrl: string;
  altText: string;
}

export interface GalleryItem {
  id: string;
  titleBn: string;
  titleEn: string;
  captionBn: string;
  captionEn: string;
  altText: string;
  imageUrl: string;
}

export interface CustomAboutSection {
  id: string;
  headingBn: string;
  headingEn: string;
  contentBn: string;
  contentEn: string;
  imageUrl?: string;
  order: number;
}

export interface AboutCmsData {
  heroTitleBn: string;
  heroTitleEn: string;
  heroSubtitleBn: string;
  heroSubtitleEn: string;
  founderProfile: FounderProfile;
  companyInfo: CompanyInfo;
  screenshots: PlatformScreenshot[];
  galleryItems: GalleryItem[];
  customSections: CustomAboutSection[];
  lastUpdated?: any;
}
