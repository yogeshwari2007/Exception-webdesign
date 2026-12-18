"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/data/summit";

/**
 * SIGNAL TRANSMISSION — Persistent branded scroll telemetry indicator.
 * Renders:
 * 1. A razor-thin horizontal progress rail with a glowing orange signal tip along the top edge.
 * 2. A quiet bottom-left chapter readout on desktop showing current section index & title.
 */
export function SignalProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const [chapter, setChapter] = useState<(typeof CHAPTERS)[number]>(CHAPTERS[0]);
  const [isOnLight, setIsOnLight] = useState(false);
  const [pastHeroTop, setPastHeroTop] = useState(false);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      setPastHeroTop(scrollTop > 120);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (dotRef.current) {
        dotRef.current.style.left = `calc(${ratio * 100}% - 3px)`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${String(Math.round(ratio * 100)).padStart(3, "0")}%`;
      }

      // Detect active chapter based on viewport mid-line
      const probeY = window.scrollY + window.innerHeight * 0.42;
      let current: (typeof CHAPTERS)[number] = CHAPTERS[0];

      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const top = el.offsetTop;
        if (probeY >= top) {
          current = ch;
        }
      }

      setChapter((prev) => (prev.id === current.id ? prev : current));
      // Warm ivory sections: agenda, connect (about is now dark obsidian exhibition)
      setIsOnLight(current.id === "agenda" || current.id === "connect");
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      {/* Top razor progress rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-amber via-signal to-signal"
          style={{ transform: "scaleX(0)" }}
        />
        <div
          ref={dotRef}
          className="absolute -top-[2px] h-[6px] w-[6px] rounded-full bg-signal shadow-[0_0_10px_#F15A24]"
          style={{ left: "calc(0% - 3px)" }}
        />
      </div>

      {/* Bottom-left subtle chapter indicator (desktop only, reveals smoothly after initial hero view) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-6 left-6 z-30 hidden items-center gap-3 border px-3 py-1.5 backdrop-blur-md transition-all duration-300 lg:flex ${
          pastHeroTop ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        } ${
          isOnLight
            ? "border-black/15 bg-ivory/85 text-obsidian"
            : "border-white/12 bg-obsidian/80 text-ivory"
        }`}
      >
        <span className="relative flex h-1.5 w-1.5 items-center justify-center">
          <span className="animate-signal-ring absolute inline-flex h-full w-full rounded-full bg-signal" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
          <span className="text-signal">{chapter.index}</span>
          <span className="mx-1.5 opacity-35">//</span>
          <span>{chapter.title}</span>
        </span>
        <span className="h-3 w-px bg-current opacity-15" />
        <span
          ref={pctRef}
          className="font-mono text-[10px] tracking-[0.12em] opacity-65 tabular-nums"
        >
          000%
        </span>
      </div>
    </>
  );
}
