"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import type { Speaker } from "@/data/speakers";

interface SpeakerFlipCardProps {
  speaker: Speaker;
  index: number;
  isFlipped: boolean;
  onToggle: (speakerId: string) => void;
}

/**
 * Interactive 3D editorial speaker flip card.
 * - Controlled by shared `activeSpeakerId` state in SpeakerSection so only one
 *   card can remain open at a time.
 * - Taller consistent responsive heights keep back-face details spacious and legible.
 * - Back face uses a fixed header (name/role) and footer (Return to Portrait button)
 *   framing an internally scrollable body (`overflow-y: auto` + `overscroll-behavior: contain`)
 *   that appears only when content overflows — never inside a giant <button>.
 */
export function SpeakerFlipCard({
  speaker,
  index,
  isFlipped,
  onToggle,
}: SpeakerFlipCardProps) {
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const frontButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const restoreFocusOnCloseRef = useRef(false);

  const backRegionId = `speaker-back-${speaker.id}`;

  // Reset internal scroll position after closing so the next open starts from the top
  useEffect(() => {
    if (!isFlipped) {
      const timer = window.setTimeout(() => {
        if (scrollBodyRef.current) {
          scrollBodyRef.current.scrollTop = 0;
        }
      }, 360);
      return () => window.clearTimeout(timer);
    }
  }, [isFlipped]);

  const handleFrontClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // e.detail === 0 indicates keyboard activation (Enter/Space)
    if (e.detail === 0) {
      restoreFocusOnCloseRef.current = true;
      window.setTimeout(() => {
        closeButtonRef.current?.focus({ preventScroll: true });
      }, 120);
    } else {
      restoreFocusOnCloseRef.current = false;
    }
    onToggle(speaker.id);
  };

  const handleClose = (e?: React.MouseEvent<HTMLButtonElement>) => {
    const viaKeyboard = e ? e.detail === 0 : restoreFocusOnCloseRef.current;
    onToggle(speaker.id);
    if (viaKeyboard) {
      window.setTimeout(() => {
        frontButtonRef.current?.focus({ preventScroll: true });
      }, 120);
    }
    restoreFocusOnCloseRef.current = false;
  };

  const handleBackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && isFlipped) {
      e.preventDefault();
      handleClose();
    }
  };

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  // Allow clicking the non-scrolling header strip to close, while ignoring drags/selections
  const handleHeaderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const selection = window.getSelection()?.toString();
    if (selection && selection.length > 0) return;

    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (start) {
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (dx > 6 || dy > 6) return;
    }
    onToggle(speaker.id);
  };

  // Prevent mouse-wheel events from chaining out to the page whenever the bio container can scroll
  const handleBodyWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollBodyRef.current;
    if (!el) return;
    if (el.scrollHeight > el.clientHeight + 1) {
      e.stopPropagation();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        delay: index * 0.09,
        duration: 0.68,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative"
    >
      {/* Consistent, taller responsive height across all four cards */}
      <div className="flip-perspective relative h-[500px] w-full sm:h-[520px] lg:h-[540px]">
        <div className={`flip-card-inner ${isFlipped ? "is-flipped" : ""}`}>
          {/* ================= FRONT FACE ================= */}
          <button
            ref={frontButtonRef}
            type="button"
            onClick={handleFrontClick}
            tabIndex={isFlipped ? -1 : 0}
            aria-hidden={isFlipped}
            aria-expanded={isFlipped}
            aria-controls={backRegionId}
            aria-label={`${speaker.name}, ${speaker.role} at ${speaker.organization}. Activate to flip card and read biography and session details.`}
            className={`flip-face flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden border border-line-dark bg-charcoal text-left transition-colors duration-300 group-hover:border-signal/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${
              isFlipped ? "pointer-events-none" : ""
            }`}
          >
            {/* Actual uploaded speaker portrait */}
            <img
              src={speaker.imageSrc}
              alt={speaker.imageAlt}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: speaker.objectPosition }}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />

            {/* Subtle editorial gradient scrim for legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/15 opacity-95"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-obsidian/70 to-transparent"
            />

            {/* Top technical index bar */}
            <div className="relative z-10 flex w-full items-center justify-between px-4 pt-4 font-mono text-[10px] tracking-[0.2em] uppercase">
              <span className="border border-white/20 bg-obsidian/70 px-2 py-1 text-ivory backdrop-blur-sm">
                {speaker.number}
              </span>
              <span className="bg-obsidian/55 px-2 py-1 text-amber/95 backdrop-blur-sm">
                {speaker.category}
              </span>
            </div>

            {/* Bottom identity panel */}
            <div className="relative z-10 w-full px-5 pb-5 pt-10">
              <div className="h-px w-8 bg-signal transition-all duration-300 group-hover:w-14" />
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.05] tracking-[-0.03em] text-ivory sm:text-[1.65rem]">
                {speaker.name}
              </h3>
              <p className="mt-1.5 text-sm text-ivory/80">
                {speaker.role},{" "}
                <span className="text-ivory/60">{speaker.organization}</span>
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-[10px] tracking-[0.2em] text-ivory/85 uppercase transition-colors group-hover:text-signal">
                <span>Explore Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </button>

          {/* ================= BACK FACE ================= */}
          <div
            id={backRegionId}
            role="region"
            aria-label={`${speaker.name} biography and session details`}
            aria-hidden={!isFlipped}
            onKeyDown={handleBackKeyDown}
            className={`flip-face flip-face-back flex h-full w-full flex-col overflow-hidden border border-signal/70 bg-charcoal text-ivory ${
              isFlipped ? "" : "pointer-events-none"
            }`}
          >
            {/* Subtle corner crosshair accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full border border-signal/20"
            />

            {/* Fixed Back Header (stays visible while body scrolls) */}
            <div
              onPointerDown={handleHeaderPointerDown}
              onClick={handleHeaderClick}
              className="relative z-10 shrink-0 cursor-pointer px-5 pt-5 pb-4 sm:px-6 sm:pt-6"
            >
              <div className="flex items-center justify-between gap-2 border-b border-line-dark pb-3 font-mono text-[10px] tracking-[0.18em] uppercase">
                <span className="text-signal">{speaker.category}</span>
                <span className="shrink-0 text-muted">{speaker.number}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-ivory">
                {speaker.name}
              </h3>
              <p className="mt-1 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-amber/90 uppercase">
                {speaker.role} · {speaker.organization}
              </p>
            </div>

            {/* Internally Scrollable Content Body (scrolls only when content overflows) */}
            <div
              ref={scrollBodyRef}
              onWheel={handleBodyWheel}
              className="speaker-card-scroll relative z-10 min-h-0 flex-1 overflow-y-auto px-5 pb-4 sm:px-6"
            >
              <p className="text-sm leading-[1.68] text-ivory/82">
                {speaker.bio}
              </p>

              <div className="mt-5 border-t border-line-dark pt-4">
                <p className="font-mono text-[9px] tracking-[0.22em] text-muted uppercase">
                  Keynote Session
                </p>
                <p className="mt-1.5 font-display text-[15px] font-semibold leading-snug text-ivory">
                  {speaker.sessionTitle}
                </p>
                <div className="mt-3 space-y-1 font-mono text-[10px] tracking-[0.1em] text-ivory/60 uppercase">
                  <p>
                    {speaker.day} · {speaker.venue}
                  </p>
                  <p className="text-ivory/45">{speaker.slot}</p>
                </div>
                {speaker.accentNote && (
                  <p className="mt-3 border-l border-signal/50 pl-2.5 text-[12px] leading-snug text-ivory/55">
                    {speaker.accentNote}
                  </p>
                )}
              </div>
            </div>

            {/* Fixed Bottom Action Bar (dedicated accessible flip-back button) */}
            <div className="relative z-10 shrink-0 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                tabIndex={isFlipped ? 0 : -1}
                aria-label={`Return to ${speaker.name} portrait`}
                className="flex w-full cursor-pointer items-center justify-between border-t border-white/15 pt-3 font-mono text-[10px] tracking-[0.2em] text-signal uppercase transition-colors hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span>Return to Portrait</span>
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
