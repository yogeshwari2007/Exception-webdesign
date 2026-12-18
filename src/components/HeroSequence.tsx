"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { HERO_SEQUENCE, SUMMIT, getHeroFrameSrc } from "@/data/summit";
import { useSummit } from "./SummitContext";

const TOTAL_FRAMES = HERO_SEQUENCE.frameCount; // 96 frames (ezgif-frame-001.jpg ... 096.jpg)

/** Build progressive loading order:
 * 1) Frame 0 (hero start) and final frame 95 immediately
 * 2) Sparse keyframes every 8 frames so fast scrolling always hits crisp art
 * 3) Early frames (1..15) so initial scroll is instant
 * 4) Remaining frames evenly interleaved
 */
function buildLoadOrder(total: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (idx: number) => {
    if (idx >= 0 && idx < total && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  push(0);
  push(total - 1);
  for (let i = 0; i < total; i += 8) push(i);
  for (let i = 1; i <= 15; i += 1) push(i);
  for (let i = 0; i < total; i += 4) push(i);
  for (let i = 0; i < total; i += 2) push(i);
  for (let i = 0; i < total; i += 1) push(i);
  return order;
}

export function HeroSequence() {
  const { openRegister } = useSummit();

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameReadoutRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Image cache stored in refs to avoid React re-renders on scroll/load
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const failedRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const targetFrameRef = useRef<number>(0);
  const displayedFrameRef = useRef<number>(-1);
  const rafRef = useRef<number | null>(null);
  const smoothFrameRef = useRef<number>(0);
  const isReducedMotionRef = useRef<boolean>(false);

  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadedPercent, setLoadedPercent] = useState(0);

  // Framer Motion scroll-linked transforms for hero typography overlays
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Main hero title fades and drifts cleanly upward so the kinetic stage takes center
  const heroTitleOpacity = useTransform(scrollYProgress, [0, 0.14, 0.3], [1, 1, 0]);
  const heroTitleY = useTransform(scrollYProgress, [0, 0.32], [0, -68]);
  const heroTitleScale = useTransform(scrollYProgress, [0, 0.32], [1, 0.96]);

  // Subtle dark editorial veil softens as the user scrolls past the hero headline
  const heroScrimOpacity = useTransform(scrollYProgress, [0, 0.28, 0.85, 1], [0.78, 0.28, 0.2, 0.38]);

  // Mid-sequence narrative beat (left edge)
  const beatOneOpacity = useTransform(scrollYProgress, [0.32, 0.4, 0.54, 0.62], [0, 1, 1, 0]);
  const beatOneX = useTransform(scrollYProgress, [0.32, 0.42, 0.62], [-22, 0, -12]);

  // Late-sequence narrative beat (right edge)
  const beatTwoOpacity = useTransform(scrollYProgress, [0.64, 0.72, 0.88, 0.96], [0, 1, 1, 0]);
  const beatTwoX = useTransform(scrollYProgress, [0.64, 0.74, 0.96], [22, 0, 12]);

  // Bottom scroll prompt hides once user starts scrubbing
  const scrollPromptOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  /** Find nearest loaded frame so scrubbing never renders a blank canvas */
  const getNearestLoadedImage = useCallback((desired: number): { img: HTMLImageElement; index: number } | null => {
    const cache = imagesRef.current;
    if (cache[desired]?.complete && cache[desired]!.naturalWidth > 0) {
      return { img: cache[desired]!, index: desired };
    }
    for (let offset = 1; offset < TOTAL_FRAMES; offset += 1) {
      const lower = desired - offset;
      if (lower >= 0 && cache[lower]?.complete && cache[lower]!.naturalWidth > 0) {
        return { img: cache[lower]!, index: lower };
      }
      const upper = desired + offset;
      if (upper < TOTAL_FRAMES && cache[upper]?.complete && cache[upper]!.naturalWidth > 0) {
        return { img: cache[upper]!, index: upper };
      }
    }
    return null;
  }, []);

  /** Intelligent cover draw preserving 16:9 aspect ratio & centered stage framing */
  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const resolved = getNearestLoadedImage(frameIndex);
      if (!resolved) return;

      const { img, index } = resolved;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (cssWidth === 0 || cssHeight === 0) return;

      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const viewRatio = targetW / targetH;

      let drawW = targetW;
      let drawH = targetH;
      let offsetX = 0;
      let offsetY = 0;

      if (viewRatio > imgRatio) {
        // Wider than 16:9 — fit width, crop slightly top/bottom favoring the glowing ring
        drawW = targetW;
        drawH = targetW / imgRatio;
        offsetX = 0;
        offsetY = (targetH - drawH) * 0.44;
      } else {
        // Taller than 16:9 (tablet / mobile portrait) — fit height, keep silhouette dead-center
        drawH = targetH;
        drawW = targetH * imgRatio;
        offsetX = (targetW - drawW) * 0.5;
        offsetY = 0;
      }

      ctx.fillStyle = "#0B0B0C";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      displayedFrameRef.current = index;

      if (frameReadoutRef.current) {
        frameReadoutRef.current.textContent = `FRM ${String(frameIndex + 1).padStart(3, "0")} / ${TOTAL_FRAMES}`;
      }
    },
    [getNearestLoadedImage]
  );

  // Compute target frame index from actual scroll position
  const updateTargetFromScroll = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

    // Guarantees first frame (0) at start and final frame (95) at end
    const exactFrame =
      progress <= 0.002
        ? 0
        : progress >= 0.996
        ? TOTAL_FRAMES - 1
        : Math.round(progress * (TOTAL_FRAMES - 1));

    targetFrameRef.current = exactFrame;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }
  }, []);

  // Animation loop — smooth, zero React re-renders per scroll frame
  const startRenderLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const target = targetFrameRef.current;
      let nextFrame: number;

      if (isReducedMotionRef.current) {
        smoothFrameRef.current = target;
        nextFrame = target;
      } else {
        const diff = target - smoothFrameRef.current;
        if (Math.abs(diff) < 0.35) {
          smoothFrameRef.current = target;
        } else {
          smoothFrameRef.current += diff * 0.28;
        }
        nextFrame = Math.round(smoothFrameRef.current);
      }

      if (nextFrame !== displayedFrameRef.current || displayedFrameRef.current === -1) {
        drawFrame(nextFrame);
      } else if (frameReadoutRef.current) {
        frameReadoutRef.current.textContent = `FRM ${String(target + 1).padStart(3, "0")} / ${TOTAL_FRAMES}`;
      }

      if (Math.abs(target - smoothFrameRef.current) > 0.01) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [drawFrame]);

  // Progressive frame loader with concurrency cap so browser stays responsive
  useEffect(() => {
    let cancelled = false;
    isReducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const order = buildLoadOrder(TOTAL_FRAMES);
    let loadedCount = 0;
    let cursor = 0;
    let firstPainted = false;

    const loadOne = (index: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = getHeroFrameSrc(index);

        const done = (ok: boolean) => {
          if (cancelled) {
            resolve();
            return;
          }
          if (ok) {
            imagesRef.current[index] = img;
            if (index === 0 || !firstPainted) {
              firstPainted = true;
              setFirstFrameReady(true);
              displayedFrameRef.current = -1;
              drawFrame(targetFrameRef.current);
            } else if (index === targetFrameRef.current) {
              displayedFrameRef.current = -1;
              drawFrame(targetFrameRef.current);
            }
          } else {
            failedRef.current[index] = true;
            if (index === 0 && !firstPainted) {
              // Keep trying keyframes; if everything fails we surface fallback state
              const anyLoaded = imagesRef.current.some(Boolean);
              const allFailed = failedRef.current.every(Boolean);
              if (!anyLoaded && allFailed) {
                setLoadFailed(true);
              }
            }
          }
          loadedCount += 1;
          // Update loading indicator smoothly only while preloader is visible (or every ~10%)
          if (!firstPainted || loadedCount % 12 === 0 || loadedCount === TOTAL_FRAMES) {
            setLoadedPercent(Math.round((loadedCount / TOTAL_FRAMES) * 100));
          }
          resolve();
        };

        img.onload = () => done(true);
        img.onerror = () => done(false);
      });

    // Load frame 0 immediately first, then run a 6-worker concurrent progressive queue
    loadOne(0).then(() => {
      if (cancelled) return;
      const concurrency = 6;
      const runWorker = async () => {
        while (!cancelled && cursor < order.length) {
          const nextIdx = order[cursor];
          cursor += 1;
          if (nextIdx === 0) continue;
          await loadOne(nextIdx);
        }
      };
      for (let w = 0; w < concurrency; w += 1) {
        void runWorker();
      }
    });

    const onScroll = () => {
      updateTargetFromScroll();
      startRenderLoop();
    };

    const onResize = () => {
      displayedFrameRef.current = -1;
      updateTargetFromScroll();
      drawFrame(targetFrameRef.current);
    };

    updateTargetFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [drawFrame, startRenderLoop, updateTargetFromScroll]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="The Next Signal Hero Sequence"
      className="relative h-[230vh] bg-obsidian sm:h-[255vh] lg:h-[275vh]"
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-obsidian">
        {/* Scroll-controlled HTML5 Canvas rendering actual uploaded 96-frame sequence */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
            firstFrameReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Graceful atmospheric fallback if frames cannot load */}
        {loadFailed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-obsidian"
          >
            <div className="h-[72vmin] w-[72vmin] rounded-full border border-signal/35 shadow-[0_0_160px_rgba(241,90,36,0.22)_inset,0_0_100px_rgba(232,160,68,0.18)]" />
          </div>
        )}

        {/* Loading state shown only until frame 001 is ready */}
        {!firstFrameReady && !loadFailed && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-obsidian px-6 text-center"
          >
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
              <div className="h-full w-full rounded-full border border-white/10" />
              <div className="absolute inset-0 animate-spin rounded-full border-t border-r border-signal" />
              <span className="font-mono text-[10px] tracking-[0.1em] text-signal">
                TS
              </span>
            </div>
            <p className="font-mono text-[11px] tracking-[0.26em] text-ivory/80 uppercase">
              {SUMMIT.transmissionCode}
            </p>
            <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              Acquiring visual feed · {String(loadedPercent).padStart(2, "0")}%
            </p>
          </div>
        )}

        {/* Layered cinema vignettes — preserves ring drama while securing crisp headline contrast */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: heroScrimOpacity }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(11,11,12,0.12)_0%,rgba(11,11,12,0.58)_55%,rgba(11,11,12,0.92)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-obsidian/85 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent"
        />
        {/* Subtle bottom corner vignette framing the stage audience edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-32 w-48 bg-[radial-gradient(circle_at_100%_100%,#0B0B0C_22%,transparent_75%)]"
        />

        {/* Subtle grain overlay */}
        <div aria-hidden="true" className="grain-overlay absolute inset-0 opacity-60" />

        {/* === INITIAL HERO IDENTITY OVERLAY === */}
        <motion.div
          style={{
            opacity: heroTitleOpacity,
            y: heroTitleY,
            scale: heroTitleScale,
          }}
          className="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-24 pb-20 sm:px-8 sm:pt-28 lg:px-12 lg:pb-16"
        >
          {/* Compact Top Metadata Row */}
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 font-mono text-[10px] tracking-[0.2em] text-ivory/80 uppercase sm:text-[11px]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span className="inline-flex items-center gap-2 text-ivory">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                {SUMMIT.datesUpper}
              </span>
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-ivory/80">{SUMMIT.locationUpper}</span>
            </div>
            <span className="text-amber/90 hidden md:inline">{SUMMIT.formatUpper}</span>
          </div>

          {/* Center Monumental Typography */}
          <div className="mx-auto my-auto flex w-full max-w-[1440px] flex-col items-start justify-center py-6 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <p className="mb-3 font-mono text-[10px] tracking-[0.28em] text-signal uppercase sm:mb-4 sm:text-[11px]">
                {SUMMIT.transmissionCode}
              </p>

              <h1 className="font-display text-[clamp(3.6rem,11.5vw,9.4rem)] font-bold leading-[0.84] tracking-[-0.045em] text-ivory drop-shadow-[0_12px_48px_rgba(0,0,0,0.65)]">
                <span className="block">THE NEXT</span>
                <span className="block">
                  SIGNAL<span className="text-signal">.</span>
                </span>
              </h1>
            </div>

            <div className="mt-6 max-w-md lg:col-span-4 lg:mt-0 lg:pb-3">
              <p className="font-display text-lg font-medium leading-[1.25] tracking-[-0.02em] text-ivory sm:text-xl lg:text-2xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
                {SUMMIT.tagline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80 sm:text-[15px] drop-shadow-[0_2px_18px_rgba(0,0,0,0.85)]">
                {SUMMIT.heroDescription}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openRegister()}
                  className="group inline-flex items-center gap-2 bg-signal px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-all hover:bg-amber cursor-pointer"
                >
                  <span>Register Now</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 border border-white/30 bg-obsidian/45 px-5 py-3.5 font-mono text-[11px] tracking-[0.18em] text-ivory uppercase backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory hover:text-obsidian"
                >
                  <span>Explore the Summit</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Metadata & Scroll Prompt */}
          <div className="mx-auto flex w-full max-w-[1440px] items-end justify-between gap-4 border-b border-white/12 pb-3 font-mono text-[10px] tracking-[0.18em] text-ivory/70 uppercase">
            <div className="hidden sm:block">
              <p className="text-ivory/90">{SUMMIT.venueFull}</p>
              <p className="mt-0.5 text-[9px] text-muted">{SUMMIT.coordinates}</p>
            </div>

            <motion.div
              style={{ opacity: scrollPromptOpacity }}
              className="mx-auto flex flex-col items-center gap-2 sm:mx-0"
            >
              <span className="text-[10px] tracking-[0.26em] text-ivory/80">
                Scroll to Experience
              </span>
              <div className="relative h-8 w-px overflow-hidden bg-white/15">
                <div className="animate-scroll-line h-full w-full bg-signal" />
              </div>
              <ArrowDown className="h-3 w-3 text-signal" aria-hidden="true" />
            </motion.div>

            <div className="hidden text-right sm:block">
              <p className="text-amber/90">{SUMMIT.brandMark}</p>
              <p className="mt-0.5 text-[9px] text-muted">4 VOICES · 2 DAYS</p>
            </div>
          </div>
        </motion.div>

        {/* === SCROLL-LINKED CHAPTER BEATS (keep center sculpture unobstructed) === */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: beatOneOpacity, x: beatOneX }}
          className="pointer-events-none absolute top-1/2 left-5 z-20 max-w-xs -translate-y-1/2 sm:left-8 lg:left-12"
        >
          <p className="font-mono text-[10px] tracking-[0.24em] text-signal uppercase">
            Stage 02 // Signal Locked
          </p>
          <p className="mt-2 font-display text-2xl font-semibold leading-[1.08] tracking-[-0.03em] text-ivory sm:text-3xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            Where intelligent systems meet human judgment.
          </p>
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ opacity: beatTwoOpacity, x: beatTwoX }}
          className="pointer-events-none absolute top-1/2 right-5 z-20 max-w-xs -translate-y-1/2 text-right sm:right-8 lg:right-12"
        >
          <p className="font-mono text-[10px] tracking-[0.24em] text-amber uppercase">
            Stage 03 // Bengaluru
          </p>
          <p className="mt-2 font-display text-2xl font-semibold leading-[1.08] tracking-[-0.03em] text-ivory sm:text-3xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            Two days inside the room shaping what&apos;s next.
          </p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-ivory/75 uppercase">
            {SUMMIT.datesShort} · {SUMMIT.venueShort}
          </p>
        </motion.div>

        {/* Subtle Hero Sequence Telemetry Strip (avoids Signal Terminal button on both mobile & desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-5 z-20 flex items-center gap-3 font-mono text-[10px] tracking-[0.16em] text-ivory/70 uppercase sm:left-8 lg:right-12 lg:left-auto lg:bottom-20"
        >
          <div className="h-px w-16 overflow-hidden bg-white/15">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-signal"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <span ref={frameReadoutRef} className="tabular-nums">
            FRM 001 / {TOTAL_FRAMES}
          </span>
        </div>
      </div>
    </section>
  );
}
