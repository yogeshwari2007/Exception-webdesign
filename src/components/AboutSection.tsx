"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { ABOUT_SEQUENCE, SUMMIT, getAboutFrameSrc } from "@/data/summit";

const TOTAL_FRAMES = ABOUT_SEQUENCE.frameCount; // 94 sequential 1920x1080 JPEG frames

const MARQUEE_ITEMS = [
  "THINK FORWARD",
  "BUILD DIFFERENT",
  "QUESTION EVERYTHING",
  "THINK FORWARD",
];

const STAGE_INDEX = [
  { id: "01", label: "MIND" },
  { id: "02", label: "SURFACE" },
  { id: "03", label: "ARCHITECTURE" },
  { id: "04", label: "CORE" },
  { id: "05", label: "SIGNAL" },
] as const;

/**
 * Progressive loading sequence:
 * 1) Assembled head (0) & exploded reveal (93) first
 * 2) Sparse keyframes every 6th frame so fast scrubs never stall
 * 3) Early frames (1..16) so entering Stage 1 -> 2 is velvety smooth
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
  for (let i = 0; i < total; i += 6) push(i);
  for (let i = 1; i <= 16; i += 1) push(i);
  for (let i = 0; i < total; i += 3) push(i);
  for (let i = 0; i < total; i += 1) push(i);
  return order;
}

/**
 * Piecewise scroll-to-frame mapping tuned to the actual motion arc of the 94 frames:
 * - 0.00 -> 0.14: Hold/awaken gently across frames 001 -> 010 (Stage 1: THE HUMAN MIND)
 * - 0.14 -> 0.34: Begin glass seam separation frames 010 -> 044 (Stage 2: BEYOND THE SURFACE)
 * - 0.34 -> 0.68: Main dramatic explosion frames 044 -> 082 (Stage 3: INNER ARCHITECTURE)
 * - 0.68 -> 0.84: Final settle to frame 094 (Stage 4: THE CORE)
 * - 0.84 -> 1.00: Hold full exploded view frame 094 (Stage 5: COMPLETE REVEAL)
 */
function mapProgressToFrame(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  if (p <= 0.002) return 0;
  if (p >= 0.84) return TOTAL_FRAMES - 1;

  if (p < 0.14) {
    const t = p / 0.14;
    return t * 9;
  }
  if (p < 0.34) {
    const t = (p - 0.14) / 0.2;
    return 9 + t * 34;
  }
  if (p < 0.68) {
    const t = (p - 0.34) / 0.34;
    return 43 + t * 38;
  }
  const t = (p - 0.68) / 0.16;
  return 81 + t * (TOTAL_FRAMES - 1 - 81);
}

function getStageIndex(progress: number): number {
  if (progress < 0.22) return 0;
  if (progress < 0.4) return 1;
  if (progress < 0.72) return 2;
  if (progress < 0.86) return 3;
  return 4;
}

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameReadoutRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const stageDotRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Cached image frames live in refs — zero React re-renders during scrolling
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const failedRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const targetFrameRef = useRef<number>(0);
  const smoothFrameRef = useRef<number>(0);
  const displayedFrameRef = useRef<number>(-1);
  const rafRef = useRef<number | null>(null);
  const activeStageRef = useRef<number>(0);
  const preloadStartedRef = useRef<boolean>(false);
  const isReducedMotionRef = useRef<boolean>(false);

  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadedPercent, setLoadedPercent] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // 1) Entry scroll progress: drives the seamless Hero -> About atmospheric bridge
  const { scrollYProgress: entryProgress } = useScroll({
    target: runwayRef,
    offset: ["start end", "start start"],
  });

  // 2) Main sticky runway progress: drives the 5-stage human-mind sculpture narrative
  const { scrollYProgress: stageProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  // Entry transition transforms (sculpture awakens progressively as visitor exits hero)
  const entryOpacity = useTransform(entryProgress, [0.15, 0.92], [0.12, 1]);
  const entryScale = useTransform(entryProgress, [0.1, 1], [0.88, 1]);
  const entryY = useTransform(entryProgress, [0.1, 1], [54, 0]);
  const entryBlurPx = useTransform(entryProgress, [0.15, 0.88], [8, 0]);
  const entryFilter = useMotionTemplate`blur(${entryBlurPx}px)`;
  const heroEchoOpacity = useTransform(entryProgress, [0, 0.6, 1], [0.85, 0.3, 0]);

  // Subtle ambient core pulse behind the sculpture (peaks during Stage 4: THE CORE)
  const coreGlowOpacity = useTransform(
    stageProgress,
    [0, 0.25, 0.55, 0.72, 0.82, 0.96, 1],
    [0.2, 0.28, 0.42, 0.78, 0.86, 0.52, 0.32]
  );
  const coreGlowScale = useTransform(stageProgress, [0, 0.76, 1], [0.85, 1.18, 1.05]);

  // Gentle exit fade at the very bottom of the sticky sequence into Speakers
  const exitCurtainOpacity = useTransform(stageProgress, [0.94, 1], [0, 0.55]);

  // Subtle header rail intro
  const topRailOpacity = useTransform(stageProgress, [0, 0.04, 0.95, 1], [0.45, 1, 1, 0.55]);

  // Stage 1: THE HUMAN MIND (0.02 -> 0.21)
  const stage1Opacity = useTransform(stageProgress, [0.0, 0.05, 0.16, 0.22], [0.9, 1, 1, 0]);
  const stage1Y = useTransform(stageProgress, [0.0, 0.06, 0.22], [20, 0, -28]);

  // Stage 2: BEYOND THE SURFACE (0.23 -> 0.39)
  const stage2Opacity = useTransform(stageProgress, [0.22, 0.27, 0.35, 0.4], [0, 1, 1, 0]);
  const stage2Y = useTransform(stageProgress, [0.22, 0.28, 0.4], [26, 0, -22]);

  // Stage 3: THE INNER ARCHITECTURE — header label (0.40 -> 0.71)
  const stage3TagOpacity = useTransform(stageProgress, [0.39, 0.43, 0.68, 0.72], [0, 1, 1, 0]);

  // Stage 3A: BUILD (0.40 -> 0.50)
  const buildOpacity = useTransform(stageProgress, [0.4, 0.43, 0.48, 0.51], [0, 1, 1, 0]);
  const buildY = useTransform(stageProgress, [0.4, 0.43, 0.51], [22, 0, -18]);

  // Stage 3B: QUESTION (0.50 -> 0.61)
  const questionOpacity = useTransform(stageProgress, [0.5, 0.53, 0.58, 0.61], [0, 1, 1, 0]);
  const questionY = useTransform(stageProgress, [0.5, 0.53, 0.61], [22, 0, -18]);

  // Stage 3C: REIMAGINE (0.60 -> 0.71)
  const reimagineOpacity = useTransform(stageProgress, [0.6, 0.63, 0.68, 0.72], [0, 1, 1, 0]);
  const reimagineY = useTransform(stageProgress, [0.6, 0.63, 0.72], [22, 0, -18]);

  // Stage 4: THE CORE (0.72 -> 0.85)
  const stage4Opacity = useTransform(stageProgress, [0.72, 0.76, 0.82, 0.86], [0, 1, 1, 0]);
  const stage4Scale = useTransform(stageProgress, [0.72, 0.78, 0.86], [0.95, 1, 1.03]);
  const stage4Y = useTransform(stageProgress, [0.72, 0.77, 0.86], [18, 0, -16]);

  // Stage 5: THE COMPLETE REVEAL (0.86 -> 1.00)
  const stage5Opacity = useTransform(stageProgress, [0.85, 0.9, 1], [0, 1, 1]);
  const stage5Y = useTransform(stageProgress, [0.85, 0.91, 1], [26, 0, 0]);

  /** Find nearest loaded image so canvas never flashes blank during rapid scrubbing */
  const getNearestLoadedImage = useCallback(
    (desired: number): { img: HTMLImageElement; index: number } | null => {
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
    },
    []
  );

  /**
   * Render frame preserving aspect ratio with intelligent contain/zoom framing
   * so the entire exploded human-head sculpture remains sharp and unclipped.
   * Masks out the faint bottom-right source watermark purely in image coordinates.
   */
  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const resolved = getNearestLoadedImage(frameIndex);
      if (!resolved) return;

      const { img, index } = resolved;
      const cssWidth = canvas.clientWidth;
      const cssHeight = canvas.clientHeight;
      if (cssWidth === 0 || cssHeight === 0) return;

      const maxDpr = cssWidth < 640 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const viewRatio = targetW / targetH;

      let drawW: number;
      let drawH: number;

      if (viewRatio < 0.85) {
        // Portrait mobile: keep sculpture large & readable while preserving floating layers
        drawW = targetW * 1.16;
        drawH = drawW / imgRatio;
      } else if (viewRatio > imgRatio) {
        // Widescreen desktop: fit cleanly to height so full exploded panorama never clips
        drawH = targetH * 1.02;
        drawW = drawH * imgRatio;
      } else {
        // Standard laptop / tablet landscape: fit cleanly to width with full head margin
        drawW = targetW * 1.02;
        drawH = drawW / imgRatio;
      }

      const offsetX = (targetW - drawW) * 0.5;
      const offsetY = (targetH - drawH) * 0.5;

      // Pure black backing blends seamlessly into #0B0B0C via mix-blend-lighten
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Surgical pure-black micro-masks covering only the two faint bottom-right
      // source diamond sparkles (well clear of the floating jaw/face mask in all 94 frames)
      const sparkles = [
        { cx: offsetX + drawW * 0.905, cy: offsetY + drawH * 0.828, r: drawW * 0.036 },
        { cx: offsetX + drawW * 0.958, cy: offsetY + drawH * 0.924, r: drawW * 0.046 },
      ];
      for (const s of sparkles) {
        const mask = ctx.createRadialGradient(s.cx, s.cy, s.r * 0.45, s.cx, s.cy, s.r);
        mask.addColorStop(0, "rgba(0, 0, 0, 1)");
        mask.addColorStop(0.68, "rgba(0, 0, 0, 1)");
        mask.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = mask;
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      displayedFrameRef.current = index;

      if (frameReadoutRef.current) {
        const displayNum = Math.round(targetFrameRef.current) + 1;
        frameReadoutRef.current.textContent = `MIND ${String(displayNum).padStart(
          3,
          "0"
        )} / ${TOTAL_FRAMES}`;
      }
    },
    [getNearestLoadedImage]
  );

  // Update stage dots & rail directly in DOM (zero React re-render per scroll tick)
  const updateStageChrome = useCallback((progress: number) => {
    if (railFillRef.current) {
      railFillRef.current.style.transform = `scaleY(${progress})`;
    }
    const stageIdx = getStageIndex(progress);
    if (stageIdx !== activeStageRef.current) {
      activeStageRef.current = stageIdx;
      stageDotRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        btn.dataset.active = idx === stageIdx ? "true" : "false";
        btn.setAttribute("aria-current", idx === stageIdx ? "step" : "false");
      });
    }
  }, []);

  const updateTargetFromScroll = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

    targetFrameRef.current = mapProgressToFrame(progress);
    updateStageChrome(progress);
  }, [updateStageChrome]);

  const startRenderLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const target = targetFrameRef.current;
      let nextFrame: number;

      if (isReducedMotionRef.current) {
        smoothFrameRef.current = target;
        nextFrame = Math.round(target);
      } else {
        const diff = target - smoothFrameRef.current;
        if (Math.abs(diff) < 0.2) {
          smoothFrameRef.current = target;
        } else {
          smoothFrameRef.current += diff * 0.2;
        }
        nextFrame = Math.round(smoothFrameRef.current);
      }

      if (nextFrame !== displayedFrameRef.current || displayedFrameRef.current === -1) {
        drawFrame(nextFrame);
      } else if (frameReadoutRef.current) {
        frameReadoutRef.current.textContent = `MIND ${String(
          Math.round(target) + 1
        ).padStart(3, "0")} / ${TOTAL_FRAMES}`;
      }

      if (Math.abs(target - smoothFrameRef.current) > 0.02) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [drawFrame]);

  // Smooth jump to a chosen stage dot along the runway
  const jumpToStage = (stageIdx: number) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const anchors = [0.06, 0.28, 0.52, 0.77, 0.92];
    const targetProgress = anchors[stageIdx] ?? 0;
    const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: runwayTop + scrollable * targetProgress,
      behavior: isReducedMotionRef.current ? "auto" : "smooth",
    });
  };

  // Start progressive preload slightly before #about enters viewport so hero gets priority
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    isReducedMotionRef.current = mq.matches;
    setReducedMotion(mq.matches);

    let cancelled = false;

    const beginPreload = () => {
      if (preloadStartedRef.current || cancelled) return;
      preloadStartedRef.current = true;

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
          img.src = getAboutFrameSrc(index);

          const done = (ok: boolean) => {
            if (cancelled) {
              resolve();
              return;
            }
            if (ok) {
              imagesRef.current[index] = img;
              const targetRounded = Math.round(targetFrameRef.current);
              if (index === 0 || !firstPainted) {
                firstPainted = true;
                setFirstFrameReady(true);
                displayedFrameRef.current = -1;
                drawFrame(targetRounded);
              } else if (Math.abs(index - targetRounded) <= 2) {
                displayedFrameRef.current = -1;
                drawFrame(targetRounded);
              }
            } else {
              failedRef.current[index] = true;
              const anyLoaded = imagesRef.current.some(Boolean);
              const allFailed = failedRef.current.every(Boolean);
              if (!anyLoaded && allFailed) {
                setLoadFailed(true);
              }
            }
            loadedCount += 1;
            if (!firstPainted || loadedCount % 12 === 0 || loadedCount === TOTAL_FRAMES) {
              setLoadedPercent(Math.round((loadedCount / TOTAL_FRAMES) * 100));
            }
            resolve();
          };

          img.onload = () => done(true);
          img.onerror = () => done(false);
        });

      // Load frame 001 immediately, then gentle 4-worker progressive background pool
      loadOne(0).then(() => {
        if (cancelled) return;
        const concurrency = 4;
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
    };

    // Trigger preload when user is within ~1.4 viewports of #about (or immediately if close)
    const section = sectionRef.current;
    let observer: IntersectionObserver | null = null;
    if (section && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            beginPreload();
            observer?.disconnect();
          }
        },
        { rootMargin: "1400px 0px 1400px 0px" }
      );
      observer.observe(section);
    } else {
      beginPreload();
    }

    const onScroll = () => {
      updateTargetFromScroll();
      startRenderLoop();
    };

    const onResize = () => {
      displayedFrameRef.current = -1;
      updateTargetFromScroll();
      drawFrame(Math.round(targetFrameRef.current));
    };

    updateTargetFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      observer?.disconnect();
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
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      style={{ scrollMarginTop: 0 }}
      className="relative -mt-px bg-obsidian text-ivory"
    >
      {/* Seamless Scroll Runway (no overflow-hidden ancestor so sticky stays rock-solid) */}
      <div
        ref={runwayRef}
        className="relative h-[460vh] sm:h-[520vh] lg:h-[580vh]"
      >
        {/* Sticky Full-Viewport Exhibition Stage */}
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-obsidian">
          {/* Atmospheric Hero Echo — dissolves smoothly as the human mind emerges */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: heroEchoOpacity }}
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_75%_45%_at_50%_0%,rgba(232,160,68,0.14)_0%,rgba(241,90,36,0.06)_38%,rgba(11,11,12,0)_76%)]"
          />

          {/* Subtle Central Core Amber Halo (peaks organically in Stage 4) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: coreGlowOpacity, scale: coreGlowScale }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[62vmin] w-[62vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(241,90,36,0.22)_0%,rgba(232,160,68,0.1)_35%,rgba(11,11,12,0)_72%)] blur-2xl"
          />

          {/* Subtle edge grain */}
          <div
            aria-hidden="true"
            className="grain-overlay absolute inset-0 z-[1] opacity-40"
          />

          {/* Progressive Entry Sculpture Wrapper (opacity / scale / y / de-blur) */}
          <motion.div
            style={{
              opacity: entryOpacity,
              scale: entryScale,
              y: entryY,
              filter: reducedMotion ? "none" : entryFilter,
            }}
            className="absolute inset-0 z-[2] will-change-transform"
          >
            {/* HTML5 Canvas Sequence — mix-blend-lighten melts #000000 seamlessly into #0B0B0C */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`h-full w-full mix-blend-lighten transition-opacity duration-700 ${
                firstFrameReady ? "opacity-100" : "opacity-0"
              }`}
            />
          </motion.div>

          {/* Graceful Loading Indicator (only visible if visitor jumps directly before Frame 001 loads) */}
          {!firstFrameReady && !loadFailed && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
            >
              <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                <div className="h-full w-full rounded-full border border-white/10" />
                <div className="absolute inset-0 animate-spin rounded-full border-t border-signal" />
              </div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-ivory/75 uppercase">
                Initializing Mind Sequence · {String(loadedPercent).padStart(2, "0")}%
              </p>
            </div>
          )}

          {/* Fallback if frames fail completely */}
          {loadFailed && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
            >
              <div className="h-[58vmin] w-[58vmin] rounded-full border border-amber/30 bg-[radial-gradient(circle,rgba(241,90,36,0.18)_0%,transparent_70%)]" />
            </div>
          )}

          {/* Seamless Top & Bottom Edge Vignettes tying Hero and Speakers cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-32 bg-gradient-to-b from-obsidian via-obsidian/70 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-36 bg-gradient-to-t from-obsidian via-obsidian/75 to-transparent"
          />

          {/* Subtle Left/Right Reading Scrims so editorial typography stays razor-sharp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-[4] w-2/5 bg-gradient-to-r from-obsidian/75 via-obsidian/25 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-[4] w-2/5 bg-gradient-to-l from-obsidian/75 via-obsidian/25 to-transparent"
          />

          {/* Top Editorial Metadata Rail */}
          <motion.div
            style={{ opacity: topRailOpacity }}
            className="pointer-events-none absolute inset-x-0 top-20 z-20 px-5 sm:top-24 sm:px-8 lg:px-12"
          >
            <div className="mx-auto flex max-w-[1440px] items-center justify-between border-t border-white/12 pt-3 font-mono text-[10px] tracking-[0.22em] uppercase">
              <span className="inline-flex items-center gap-2.5 text-ivory/90">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
                <span>01 / THE IDEA</span>
              </span>
              <span className="hidden text-muted sm:inline">
                Scroll to dismantle · {SUMMIT.brandMark}
              </span>
              <span
                ref={frameReadoutRef}
                className="tabular-nums text-ivory/65"
              >
                MIND 001 / {TOTAL_FRAMES}
              </span>
            </div>
          </motion.div>

          {/* Subtle Desktop Stage Index Rail (clickable chapter anchors) */}
          <nav
            aria-label="About sequence stages"
            className="absolute top-1/2 left-6 z-30 hidden -translate-y-1/2 flex-col items-start gap-5 xl:left-10 lg:flex"
          >
            <div className="relative flex flex-col gap-5 py-1 pl-4">
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 w-px bg-white/12"
              />
              <div
                ref={railFillRef}
                aria-hidden="true"
                className="absolute top-0 bottom-0 left-0 w-px origin-top bg-signal"
                style={{ transform: "scaleY(0)" }}
              />
              {STAGE_INDEX.map((stage, idx) => (
                <button
                  key={stage.id}
                  ref={(el) => {
                    stageDotRefs.current[idx] = el;
                  }}
                  type="button"
                  data-active={idx === 0 ? "true" : "false"}
                  aria-current={idx === 0 ? "step" : "false"}
                  onClick={() => jumpToStage(idx)}
                  className="group flex cursor-pointer items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-ivory/40 uppercase transition-colors hover:text-ivory data-[active=true]:text-signal"
                >
                  <span className="h-1.5 w-1.5 rounded-full border border-current transition-colors group-data-[active=true]:bg-signal" />
                  <span className="hidden xl:inline">{stage.id}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* ==============================================================
              CHOREOGRAPHED 5-STAGE NARRATIVE OVERLAYS
             ============================================================== */}
          <div className="pointer-events-none absolute inset-0 z-20 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-20 xl:px-24">
            {/* STAGE 1: THE HUMAN MIND */}
            <motion.div
              style={{ opacity: stage1Opacity, y: stage1Y }}
              className="absolute inset-x-5 bottom-20 max-w-md sm:inset-x-auto sm:bottom-auto sm:top-[56%] sm:-translate-y-1/2 sm:left-8 lg:left-24 xl:left-28"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-signal uppercase">
                Stage 01 // Assembled
              </p>
              <h2
                id="about-heading"
                className="mt-3 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-bold leading-[0.92] tracking-[-0.04em] text-ivory drop-shadow-[0_8px_32px_rgba(0,0,0,0.85)]"
              >
                THE HUMAN
                <span className="block">
                  MIND<span className="text-signal">.</span>
                </span>
              </h2>
              <p className="mt-4 max-w-sm border-l border-signal/70 pl-4 font-sans text-base leading-relaxed text-ivory/82 sm:text-lg drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                &ldquo;Every breakthrough begins with a question.&rdquo;
              </p>
            </motion.div>

            {/* STAGE 2: BEYOND THE SURFACE */}
            <motion.div
              style={{ opacity: stage2Opacity, y: stage2Y }}
              className="absolute inset-x-5 bottom-20 max-w-sm sm:inset-x-auto sm:bottom-auto sm:top-[52%] sm:-translate-y-1/2 sm:right-8 sm:text-right lg:right-16 xl:right-24"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-amber uppercase">
                Stage 02 // Beyond the Surface
              </p>
              <p className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.9rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-ivory drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]">
                Look beyond what exists.{" "}
                <span className="text-amber">Discover what could.</span>
              </p>
              <div className="mt-4 flex sm:justify-end">
                <span className="h-px w-12 bg-amber/70" aria-hidden="true" />
              </div>
            </motion.div>

            {/* STAGE 3: THE INNER ARCHITECTURE — Section Marker */}
            <motion.div
              style={{ opacity: stage3TagOpacity }}
              className="absolute top-32 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.28em] text-ivory/65 uppercase sm:top-36"
            >
              Stage 03 // The Inner Architecture
            </motion.div>

            {/* STAGE 3A: BUILD */}
            <motion.div
              style={{ opacity: buildOpacity, y: buildY }}
              className="absolute inset-x-5 bottom-20 max-w-sm sm:inset-x-auto sm:bottom-auto sm:top-[58%] sm:-translate-y-1/2 sm:left-8 lg:left-24 xl:left-28"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-signal uppercase">
                01 / Pillar
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[0.9] tracking-[-0.04em] text-ivory drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]">
                BUILD<span className="text-signal">.</span>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ivory/82 sm:text-lg drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                Turn ambitious ideas into tangible systems.
              </p>
            </motion.div>

            {/* STAGE 3B: QUESTION */}
            <motion.div
              style={{ opacity: questionOpacity, y: questionY }}
              className="absolute inset-x-5 bottom-20 max-w-sm sm:inset-x-auto sm:bottom-auto sm:top-[54%] sm:-translate-y-1/2 sm:right-8 sm:text-right lg:right-16 xl:right-24"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-amber uppercase">
                02 / Pillar
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[0.9] tracking-[-0.04em] text-ivory drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]">
                QUESTION<span className="text-amber">.</span>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ivory/82 sm:text-lg drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                Challenge assumptions. Explore the unknown.
              </p>
            </motion.div>

            {/* STAGE 3C: REIMAGINE */}
            <motion.div
              style={{ opacity: reimagineOpacity, y: reimagineY }}
              className="absolute inset-x-5 bottom-20 max-w-sm sm:inset-x-auto sm:bottom-auto sm:top-[56%] sm:-translate-y-1/2 sm:left-8 lg:left-24 xl:left-28"
            >
              <p className="font-mono text-[10px] tracking-[0.24em] text-signal uppercase">
                03 / Pillar
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-bold leading-[0.9] tracking-[-0.04em] text-ivory drop-shadow-[0_8px_32px_rgba(0,0,0,0.9)]">
                REIMAGINE<span className="text-signal">.</span>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ivory/82 sm:text-lg drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
                Create possibilities that did not exist before.
              </p>
            </motion.div>

            {/* STAGE 4: THE CORE */}
            <motion.div
              style={{ opacity: stage4Opacity, scale: stage4Scale, y: stage4Y }}
              className="absolute inset-x-5 bottom-20 mx-auto max-w-xl text-center sm:bottom-20 lg:bottom-24"
            >
              <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.26em] text-amber uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_12px_#F15A24]" />
                <span>Stage 04 // The Core</span>
              </p>
              <p className="mt-3 font-display text-[clamp(1.6rem,3.4vw,2.7rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-ivory drop-shadow-[0_6px_32px_rgba(0,0,0,0.95)]">
                At the centre of every revolution is an{" "}
                <span className="text-signal">idea.</span>
              </p>
            </motion.div>

            {/* STAGE 5: THE COMPLETE REVEAL */}
            <motion.div
              style={{ opacity: stage5Opacity, y: stage5Y }}
              className="absolute inset-x-5 bottom-20 flex flex-col items-center text-center sm:bottom-20 lg:bottom-20"
            >
              <p className="font-mono text-[10px] tracking-[0.28em] text-signal uppercase">
                Stage 05 // Complete Reveal
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-bold leading-[0.9] tracking-[-0.04em] text-ivory drop-shadow-[0_10px_40px_rgba(0,0,0,0.95)]">
                {SUMMIT.name}
                <span className="text-signal">.</span>
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-ivory/85 sm:text-base lg:text-lg drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]">
                Tomorrow is not something we wait for. It&apos;s something we create.
              </p>
              <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-amber/90 uppercase">
                {SUMMIT.datesFull} · {SUMMIT.venueShort}
              </p>
            </motion.div>
          </div>

          {/* Gentle Obsidian Settle Curtain leading into Speakers */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: exitCurtainOpacity }}
            className="pointer-events-none absolute inset-0 z-[25] bg-obsidian"
          />
        </div>
      </div>

      {/* Subtle Editorial Marquee Transition Ribbon leading smoothly into Speakers */}
      <div
        className="marquee-wrapper relative z-10 overflow-hidden border-y border-line-dark bg-obsidian py-5 text-ivory sm:py-6"
        aria-label="Summit manifesto statement"
      >
        <div className="marquee-track flex items-center">
          {[0, 1, 2, 3].map((copy) => (
            <span
              key={copy}
              aria-hidden={copy > 0 ? "true" : undefined}
              className="flex shrink-0 items-center font-display text-2xl font-bold tracking-[0.04em] uppercase sm:text-3xl lg:text-4xl"
            >
              {MARQUEE_ITEMS.map((segment, i) => (
                <React.Fragment key={`${copy}-${i}`}>
                  <span className="px-6 whitespace-nowrap sm:px-8">
                    {segment}
                  </span>
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-signal"
                    aria-hidden="true"
                  />
                </React.Fragment>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
