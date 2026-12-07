// Reduced-motion preference for the whole site.
//
// "system" follows the OS prefers-reduced-motion setting; "reduce" and "full"
// override it. The choice is stored in localStorage and mirrored on
// <html data-reduced-motion>, which src/motion.css reads.

import { useEffect, useState } from "react";

export type MotionPreference = "system" | "reduce" | "full";

const STORAGE_KEY = "sn-motion";
const listeners = new Set<(p: MotionPreference) => void>();

function readStored(): MotionPreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "reduce" || v === "full" ? v : "system";
  } catch {
    return "system";
  }
}

function applyToDocument(pref: MotionPreference) {
  const root = document.documentElement;
  if (pref === "system") root.removeAttribute("data-reduced-motion");
  else root.setAttribute("data-reduced-motion", pref === "reduce" ? "true" : "false");
}

export function initMotionPreference() {
  if (typeof document !== "undefined") applyToDocument(readStored());
}

export function setMotionPreference(pref: MotionPreference) {
  try {
    if (pref === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* storage may be blocked; the setting still applies for this visit */
  }
  applyToDocument(pref);
  listeners.forEach((fn) => fn(pref));
}

function systemPrefersReduced(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** True when movement should be avoided (OS setting or the in-app switch). */
export function isMotionReduced(pref: MotionPreference = readStored()): boolean {
  return pref === "reduce" || (pref === "system" && systemPrefersReduced());
}

export function useMotionPreference(): [MotionPreference, boolean, (p: MotionPreference) => void] {
  const [pref, setPref] = useState<MotionPreference>(() => (typeof window === "undefined" ? "system" : readStored()));
  const [systemReduced, setSystemReduced] = useState<boolean>(systemPrefersReduced);

  useEffect(() => {
    listeners.add(setPref);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onChange = () => setSystemReduced(mq.matches);
    mq?.addEventListener?.("change", onChange);
    return () => {
      listeners.delete(setPref);
      mq?.removeEventListener?.("change", onChange);
    };
  }, []);

  const reduced = pref === "reduce" || (pref === "system" && systemReduced);
  return [pref, reduced, setMotionPreference];
}
