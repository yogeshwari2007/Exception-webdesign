"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { SPEAKERS } from "@/data/speakers";
import { SpeakerFlipCard } from "./SpeakerFlipCard";

export function SpeakerSection() {
  // Single shared state ensures at most ONE speaker card is flipped open at a time
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null);

  const handleToggleSpeaker = useCallback((speakerId: string) => {
    setActiveSpeakerId((current) => (current === speakerId ? null : speakerId));
  }, []);

  return (
    <section
      id="speakers"
      aria-labelledby="speakers-heading"
      className="relative overflow-hidden bg-obsidian py-24 text-ivory sm:py-32 lg:py-36"
    >
      {/* Subtle architectural dark grid + warm ambient halo */}
      <div
        aria-hidden="true"
        className="grid-hairline-dark pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/[0.045] blur-[140px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section header rail */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-4 pb-10 font-mono text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-ivory">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>02 / THE VOICES</span>
          </span>
          <span className="text-muted">Click or tap any card to flip</span>
        </motion.div>

        {/* Editorial Header */}
        <div className="mb-14 grid grid-cols-1 items-end gap-6 lg:mb-16 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <h2
              id="speakers-heading"
              className="font-display text-[clamp(2.5rem,6.2vw,5.4rem)] font-bold leading-[0.92] tracking-[-0.04em] text-ivory"
            >
              <span className="block">THE MINDS</span>
              <span className="block">
                MOVING US <span className="text-signal">FORWARD.</span>
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="lg:col-span-4 lg:pb-2"
          >
            <p className="max-w-sm text-base leading-relaxed text-ivory/75 sm:text-[17px]">
              Different disciplines. Different perspectives. One conversation about what
              comes next.
            </p>
            <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-amber/90 uppercase">
              04 Confirmed Keynotes · Bengaluru 2027
            </p>
          </motion.div>
        </div>

        {/* Four Interactive 3D Speaker Flip Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 xl:gap-6">
          {SPEAKERS.map((speaker, idx) => (
            <SpeakerFlipCard
              key={speaker.id}
              speaker={speaker}
              index={idx}
              isFlipped={activeSpeakerId === speaker.id}
              onToggle={handleToggleSpeaker}
            />
          ))}
        </div>

        {/* Subtle bottom technical caption */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-5 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
          <span>All four speakers join both main-stage interdisciplinary panels.</span>
          <a
            href="#agenda"
            className="text-ivory/80 transition-colors hover:text-signal"
          >
            View full session times →
          </a>
        </div>
      </div>
    </section>
  );
}
