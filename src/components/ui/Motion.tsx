// Reusable motion building blocks. Styling lives in src/motion.css; these
// components only add the classes and the small amount of behaviour
// (IntersectionObserver, Escape key) that CSS cannot do alone.

import React, { useEffect, useRef } from "react";
import { isMotionReduced } from "../../lib/motion";

/**
 * Fades and lifts its content in the first time it scrolls into view.
 * Content starts visible; it is only hidden once JS confirms the observer
 * works and the block is still below the fold, so nothing is ever lost.
 */
export function SectionReveal({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || isMotionReduced()) return;

    // Already on screen: leave it alone (no flash, no layout change).
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;

    el.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.reveal = "shown";
            observer.disconnect(); // reveal once; scrolling back does not replay it
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`sn-reveal ${className}`}>
      {children}
    </Tag>
  );
}

/** Replays a short entrance each time `viewKey` changes (tab or screen switch). */
export function PageTransition({
  viewKey,
  children,
  className = "",
}: {
  viewKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div key={viewKey} className={`sn-page-enter ${className}`}>
      {children}
    </div>
  );
}

/** A shimmering placeholder block. */
export function LoadingSkeleton({ className = "h-4 w-full" }: { className?: string }) {
  return <div className={`sn-skeleton ${className}`} aria-hidden="true" />;
}

/** Placeholder for a whole screen while its code downloads. */
export function ScreenSkeleton({ label }: { label: string }) {
  return (
    <div className="space-y-5 py-2" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <LoadingSkeleton className="h-9 w-56" />
      <LoadingSkeleton className="h-4 w-full max-w-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <LoadingSkeleton className="h-10 w-10" />
            <LoadingSkeleton className="h-4 w-3/4" />
            <LoadingSkeleton className="h-3 w-full" />
            <LoadingSkeleton className="h-3 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Three bouncing dots, used while the AI is writing. */
export function TypingIndicator({ label }: { label?: string }) {
  return (
    <span className="sn-typing" role="status" aria-label={label}>
      <span />
      <span />
      <span />
    </span>
  );
}

/** Calls `onEscape` when Escape is pressed while `active` is true. */
export function useEscapeKey(active: boolean, onEscape: () => void) {
  const handler = useRef(onEscape);
  handler.current = onEscape;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handler.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}
