// Smart Nagorik AI Agent: tool definitions and server-side checks.
//
// The agent never acts on its own. Gemini may *propose* actions through
// function calls; this module validates each proposal against a fixed
// allow-list and returns it to the browser, where the citizen must confirm
// every step before anything happens (open a tool, file a grievance, call a
// helpline, add a tracker reminder).

import { Type } from "@google/genai";
import { DISTRICTS_BD } from "../src/data/bangladeshDistrictsData";

export const AGENT_TOOL_TARGETS = [
  "land",
  "law",
  "govt_directory",
  "guides",
  "tax",
  "draft",
  "health",
  "cyber",
  "agri",
  "document",
  "grievance",
  "locker",
  "tracker",
  "open_data",
  "sos",
] as const;

export const HELPLINES: Record<string, { bn: string; en: string }> = {
  "999": { bn: "জাতীয় জরুরি সেবা", en: "National emergency service" },
  "16263": { bn: "স্বাস্থ্য বাতায়ন", en: "Health helpline" },
  "109": { bn: "নারী ও শিশু নির্যাতন প্রতিরোধ", en: "Violence against women & children" },
  "1098": { bn: "শিশু সহায়তা", en: "Child helpline" },
  "16122": { bn: "ভূমি সেবা", en: "Land services" },
  "333": { bn: "জাতীয় তথ্য বাতায়ন", en: "Government information" },
  "16430": { bn: "সরকারি আইনি সহায়তা", en: "Government legal aid" },
  "106": { bn: "দুর্নীতি দমন কমিশন", en: "Anti-Corruption Commission" },
  "16123": { bn: "কৃষি কল সেন্টার", en: "Agriculture call centre" },
};

const AUTHORITY_TYPES = ["city_corporation", "municipality", "union_parishad"] as const;

export const AGENT_FUNCTIONS = [
  {
    name: "open_tool",
    description:
      "Propose opening one of the Smart Nagorik tools for the citizen. Use when a tool on the site would directly help (e.g. tax -> tax calculator, draft -> legal document drafter, grievance -> civic complaint, tracker -> application tracker, open_data -> national statistics).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        target: { type: Type.STRING, enum: [...AGENT_TOOL_TARGETS] },
        reason: { type: Type.STRING, description: "One short sentence, in the user's language, on why this tool helps." },
      },
      required: ["target", "reason"],
    },
  },
  {
    name: "open_district",
    description:
      "Propose opening the district information page (hospitals, police, fire service, DC office, emergency contacts) for one of the 64 districts of Bangladesh.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        districtId: { type: Type.STRING, description: "Lower-case English district name, e.g. dhaka, chattogram, coxsbazar, sylhet." },
      },
      required: ["districtId"],
    },
  },
  {
    name: "prepare_grievance",
    description:
      "Prepare a civic grievance (broken road, garbage, waterlogging, street light, drainage) for the citizen to review. Only call when the user clearly wants to report or complain about a local civic problem and has said where.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        areaName: { type: Type.STRING, description: "Area / ward / road the problem is in." },
        authorityType: { type: Type.STRING, enum: [...AUTHORITY_TYPES] },
        description: { type: Type.STRING, description: "Clear description of the problem in Bangla." },
      },
      required: ["areaName", "authorityType", "description"],
    },
  },
  {
    name: "call_helpline",
    description: "Propose calling an official Bangladesh helpline. Use 999 for any immediate danger.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        number: { type: Type.STRING, enum: Object.keys(HELPLINES) },
      },
      required: ["number"],
    },
  },
  {
    name: "add_tracker_item",
    description:
      "Propose adding a government application (passport, NID correction, birth registration, trade licence, e-TIN, land mutation, etc.) to the citizen's private application tracker with a follow-up date.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        service: { type: Type.STRING, description: "Name of the service, in the user's language." },
        referenceNo: { type: Type.STRING, description: "Application / tracking number if the user gave one, else empty." },
        followUpDate: { type: Type.STRING, description: "Follow-up date as YYYY-MM-DD if known, else empty." },
      },
      required: ["service"],
    },
  },
];

export const AGENT_INSTRUCTION = `
আপনি এখন "Smart Nagorik AI Agent" মোডে আছেন। স্বাভাবিকভাবে প্রশ্নের উত্তর দিন, এবং যখন সাইটের কোনো টুল বা কাজ সত্যিই সাহায্য করবে তখন ফাংশন কল দিয়ে সেই কাজটি প্রস্তাব করুন।
নিয়ম:
- আপনি নিজে কোনো কাজ সম্পন্ন করেন না; শুধু প্রস্তাব দেন। নাগরিক প্রতিটি ধাপ নিশ্চিত করলে তবেই কাজটি হবে। তাই কখনো বলবেন না যে কাজটি হয়ে গেছে।
- প্রতি উত্তরে সর্বোচ্চ ২টি কাজ প্রস্তাব করুন, এবং শুধু প্রাসঙ্গিক হলে।
- জীবন বা নিরাপত্তার ঝুঁকি থাকলে অবশ্যই call_helpline দিয়ে ৯৯৯ প্রস্তাব করুন।
- অভিযোগ তৈরির জন্য এলাকা ও সমস্যার বিবরণ না জানলে আগে জিজ্ঞেস করুন।
- কোনো ব্যক্তিগত তথ্য (NID নম্বর, পাসওয়ার্ড, ব্যাংক তথ্য) চাইবেন না।
`;

export type AgentAction =
  | { type: "open_tool"; target: string; reason: string }
  | { type: "open_district"; districtId: string; nameBn: string; nameEn: string }
  | { type: "prepare_grievance"; areaName: string; authorityType: string; description: string }
  | { type: "call_helpline"; number: string; labelBn: string; labelEn: string }
  | { type: "add_tracker_item"; service: string; referenceNo: string; followUpDate: string };

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Turns Gemini function calls into safe, validated actions. Anything unknown is dropped. */
export function validateAgentCalls(calls: { name?: string; args?: Record<string, unknown> }[] | undefined): AgentAction[] {
  const actions: AgentAction[] = [];
  for (const call of calls || []) {
    const args = call.args || {};
    if (call.name === "open_tool") {
      const target = clip(args.target, 40);
      if ((AGENT_TOOL_TARGETS as readonly string[]).includes(target)) {
        actions.push({ type: "open_tool", target, reason: clip(args.reason, 240) });
      }
    } else if (call.name === "open_district") {
      const id = clip(args.districtId, 40).toLowerCase().replace(/[^a-z]/g, "");
      const district = DISTRICTS_BD.find((d) => d.id.replace(/[^a-z]/g, "") === id || d.nameEn.toLowerCase().replace(/[^a-z]/g, "") === id);
      if (district) {
        actions.push({ type: "open_district", districtId: district.id, nameBn: district.nameBn, nameEn: district.nameEn });
      }
    } else if (call.name === "prepare_grievance") {
      const authorityType = clip(args.authorityType, 40);
      const areaName = clip(args.areaName, 160);
      const description = clip(args.description, 1500);
      if ((AUTHORITY_TYPES as readonly string[]).includes(authorityType) && areaName && description) {
        actions.push({ type: "prepare_grievance", areaName, authorityType, description });
      }
    } else if (call.name === "call_helpline") {
      const number = clip(args.number, 10);
      const helpline = HELPLINES[number];
      if (helpline) actions.push({ type: "call_helpline", number, labelBn: helpline.bn, labelEn: helpline.en });
    } else if (call.name === "add_tracker_item") {
      const service = clip(args.service, 120);
      const followUpDate = /^\d{4}-\d{2}-\d{2}$/.test(clip(args.followUpDate, 10)) ? clip(args.followUpDate, 10) : "";
      if (service) {
        actions.push({ type: "add_tracker_item", service, referenceNo: clip(args.referenceNo, 60), followUpDate });
      }
    }
    if (actions.length >= 3) break;
  }
  return actions;
}
