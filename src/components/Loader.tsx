"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Intro loader: the line draws itself (DrawSVG), stations tick on in
 * order, then the overlay slides away and reports done. Reduced motion:
 * no animation — reports done on mount so content renders immediately.
 * A 3s safety timeout reports done regardless.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const t = window.setTimeout(onDone, 3000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      if (reduced) return;
      const tl = gsap.timeline({ onComplete: onDone });
      tl.fromTo("#loader-track", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.9, ease: "power2.inOut" })
        .fromTo(
          ".loader-dot",
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.25, stagger: 0.04, ease: "power2.out" },
          "-=0.5",
        )
        .fromTo(".loader-word", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, "-=0.4")
        .to(rootRef.current, { yPercent: -100, duration: 0.55, ease: "power3.inOut", delay: 0.25 });
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  return (
    <div ref={rootRef} className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ground" aria-hidden="true">
      <svg viewBox="0 0 320 40" className="w-64 max-w-[80vw]" aria-hidden="true">
        <line id="loader-track" x1="10" y1="20" x2="310" y2="20" stroke="#006747" strokeWidth="4" strokeLinecap="round" />
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} className="loader-dot" cx={10 + i * (300 / 7)} cy="20" r="4" fill="#F2F0EA" />
        ))}
      </svg>
      <p className="loader-word mt-6 font-mono text-sm font-bold tracking-[0.35em] text-ink-light">
        METRO DHAKA
      </p>
      <p className="loader-word mt-2 font-mono text-[11px] tracking-[0.2em] text-muted">MRT LINE 6 · UTTARA NORTH → MOTIJHEEL</p>
    </div>
  );
}
