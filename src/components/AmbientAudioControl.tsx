"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, Volume2, VolumeX, AlertCircle } from "lucide-react";
import { useAmbientAudio } from "./AmbientAudioContext";

const WAVE_BARS = [
  { delay: "0s", peak: "12px" },
  { delay: "0.18s", peak: "15px" },
  { delay: "0.34s", peak: "9px" },
  { delay: "0.12s", peak: "14px" },
];

export function AmbientAudioControl() {
  const {
    isPlaying,
    status,
    volume,
    statusMessage,
    togglePlayback,
    setVolume,
    assetPath,
  } = useAmbientAudio();

  const [panelOpen, setPanelOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // Close volume popover when clicking outside
  useEffect(() => {
    if (!panelOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanelOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [panelOpen]);

  // Open info popover briefly if playback cannot find the asset
  useEffect(() => {
    if (status === "unavailable" || status === "blocked") {
      setPanelOpen(true);
    }
  }, [status]);

  const volPercent = Math.round(volume * 100);
  const statusLabel = isPlaying
    ? "SOUND ON"
    : status === "loading"
    ? "LOADING"
    : "SOUND OFF";

  return (
    <div ref={wrapperRef} className="relative flex items-center">
      {/* Split minimal header control: Sound toggle + volume drawer button */}
      <div
        className={`flex items-center border transition-colors ${
          isPlaying
            ? "border-signal/60 bg-signal/[0.08]"
            : "border-white/15 bg-white/[0.03] hover:border-white/30"
        }`}
      >
        <button
          type="button"
          onClick={togglePlayback}
          aria-pressed={isPlaying}
          title={isPlaying ? "Turn ambient sound off (SOUND ON)" : "Turn ambient sound on (SOUND OFF)"}
          aria-label={isPlaying ? "Mute ambient soundscape" : "Play ambient soundscape"}
          className="flex cursor-pointer items-center gap-2 px-2.5 py-2 font-mono text-[10px] tracking-[0.14em] text-ivory/85 uppercase transition-colors hover:text-ivory xl:px-3"
        >
          {isPlaying ? (
            <Volume2 className="h-3.5 w-3.5 text-signal" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-ivory/65" />
          )}

          {/* Subtle 4-bar waveform indicator */}
          <span
            aria-hidden="true"
            className="flex h-3.5 items-end gap-[2px]"
          >
            {WAVE_BARS.map((bar, i) => (
              <span
                key={i}
                style={{
                  animationDelay: bar.delay,
                  ["--wave-peak" as string]: bar.peak,
                }}
                className={`block w-[2px] rounded-full transition-colors ${
                  isPlaying
                    ? "ambient-wave-bar bg-signal"
                    : "h-[3px] bg-white/30"
                }`}
              />
            ))}
          </span>

          <span className="hidden xl:inline">{statusLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((prev) => !prev)}
          aria-expanded={panelOpen}
          aria-controls="ambient-audio-popover"
          aria-label="Adjust ambient audio volume"
          title="Audio controls & volume"
          className="flex cursor-pointer items-center border-l border-white/12 px-2 py-2 text-ivory/60 transition-colors hover:text-signal"
        >
          <SlidersHorizontal className="h-3 w-3" />
        </button>
      </div>

      {/* Compact Volume & Status Popover */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            id="ambient-audio-popover"
            role="region"
            aria-label="Ambient audio settings"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-[calc(100%+10px)] right-0 z-[65] w-64 border border-white/15 bg-obsidian/96 p-4 text-ivory shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
              <span className={isPlaying ? "text-signal" : "text-ivory/80"}>
                {statusLabel}
              </span>
              <span className="tabular-nums text-muted">{volPercent}%</span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <VolumeX className="h-3.5 w-3.5 shrink-0 text-muted" />
              <input
                type="range"
                min={0}
                max={100}
                value={volPercent}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                aria-label="Ambient music volume"
                className="ts-volume-slider flex-1"
              />
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-ivory/75" />
            </div>

            <p className="mt-3 border-t border-white/10 pt-2.5 font-mono text-[9.5px] leading-relaxed text-muted">
              {statusMessage ? (
                <span className="flex items-start gap-1.5 text-amber">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{statusMessage}</span>
                </span>
              ) : (
                <>
                  TS//27 Ambient Soundscape · Muted by default. Track path:{" "}
                  <code className="text-ivory/75">{assetPath}</code>
                </>
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
