// Application tracker: the citizen's own list of government applications
// (passport, NID correction, trade licence, ...) with follow-up dates.
// Stored only in this browser (localStorage), never sent to a server.

import { useEffect, useState } from "react";

export type TrackerStatus = "submitted" | "processing" | "ready" | "done" | "problem";

export interface TrackerItem {
  id: string;
  service: string;
  referenceNo: string;
  office: string;
  submittedOn: string; // YYYY-MM-DD or ""
  followUpDate: string; // YYYY-MM-DD or ""
  status: TrackerStatus;
  notes: string;
  createdAt: string;
}

const KEY = "sn-tracker";
const listeners = new Set<(items: TrackerItem[]) => void>();

export function loadTracker(): TrackerItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((i) => i && typeof i.id === "string" && typeof i.service === "string") : [];
  } catch {
    return [];
  }
}

function save(items: TrackerItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((fn) => fn(items));
}

export function addTrackerItem(input: Partial<TrackerItem> & { service: string }): TrackerItem {
  const item: TrackerItem = {
    id: `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    service: input.service.trim().slice(0, 120),
    referenceNo: (input.referenceNo || "").trim().slice(0, 60),
    office: (input.office || "").trim().slice(0, 120),
    submittedOn: input.submittedOn || "",
    followUpDate: input.followUpDate || "",
    status: input.status || "submitted",
    notes: (input.notes || "").trim().slice(0, 1000),
    createdAt: new Date().toISOString(),
  };
  save([item, ...loadTracker()]);
  return item;
}

export function updateTrackerItem(id: string, patch: Partial<TrackerItem>) {
  save(loadTracker().map((i) => (i.id === id ? { ...i, ...patch, id: i.id } : i)));
}

export function removeTrackerItem(id: string) {
  save(loadTracker().filter((i) => i.id !== id));
}

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Open items whose follow-up date is today or earlier. */
export function dueItems(items: TrackerItem[] = loadTracker()): TrackerItem[] {
  const today = todayIso();
  return items.filter((i) => i.status !== "done" && i.followUpDate && i.followUpDate <= today);
}

export function useTracker(): TrackerItem[] {
  const [items, setItems] = useState<TrackerItem[]>(() => (typeof window === "undefined" ? [] : loadTracker()));
  useEffect(() => {
    listeners.add(setItems);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setItems(loadTracker());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(setItems);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return items;
}

const NOTIFY_KEY = "sn-tracker-notified";

/**
 * Automation: once a day, if the citizen turned reminders on, show a browser
 * notification for applications that are due for follow-up.
 */
export function runTrackerReminder(lang: "bn" | "en") {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  const today = todayIso();
  try {
    if (localStorage.getItem(NOTIFY_KEY) === today) return;
  } catch {
    return;
  }
  const due = dueItems();
  if (!due.length) return;
  try {
    new Notification(lang === "en" ? "Smart Nagorik: follow-up due" : "স্মার্ট নাগরিক: ফলো-আপের সময় হয়েছে", {
      body: due
        .slice(0, 3)
        .map((i) => i.service + (i.referenceNo ? ` (${i.referenceNo})` : ""))
        .join(", "),
      icon: "/smart-nagorik-logo.svg",
      tag: "sn-tracker",
    });
    localStorage.setItem(NOTIFY_KEY, today);
  } catch {
    /* some browsers only allow notifications from a service worker */
  }
}
