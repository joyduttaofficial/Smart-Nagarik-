// Small per-device history store (localStorage). Used for private results such
// as contract scans and crop checks, which must not be shared with other users.

import { useCallback, useState } from "react";

export function useLocalHistory<T extends { id?: string }>(key: string, max = 10) {
  const read = (): T[] => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(raw) ? raw.slice(0, max) : [];
    } catch {
      return [];
    }
  };
  const [items, setItems] = useState<T[]>(() => (typeof window === "undefined" ? [] : read()));

  const add = useCallback(
    (item: Omit<T, "id">) => {
      const entry = { ...item, id: `h_${Date.now().toString(36)}` } as T;
      setItems((prev) => {
        const next = [entry, ...prev].slice(0, max);
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* storage full or blocked: keep it for this visit only */
        }
        return next;
      });
    },
    [key, max]
  );

  return [items, add] as const;
}
