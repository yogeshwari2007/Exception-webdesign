"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  Bookmark,
  Check,
  Clock,
  MapPin,
  RotateCcw,
  Radio,
} from "lucide-react";
import { ALL_SESSIONS } from "@/data/agenda";
import { SPEAKERS } from "@/data/speakers";
import { SIGNAL_PROFILES, type SignalProfileId } from "@/data/personalise";
import { useSummit } from "./SummitContext";

const STORAGE_KEY = "ts27-personal-signal";
const VALID_PROFILE_IDS = new Set<string>(SIGNAL_PROFILES.map((p) => p.id));

export function PersonaliseSignalSection() {
  const { focusAgendaSession, isSessionSaved, toggleSession } = useSummit();

  const [selectedId, setSelectedId] = useState<SignalProfileId | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const calibrationTimerRef = useRef<number | null>(null);
  const revealPanelRef = useRef<HTMLDivElement | null>(null);

  // Restore previous visitor selection safely from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_PROFILE_IDS.has(saved)) {
        setSelectedId(saved as SignalProfileId);
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    } finally {
      setHydrated(true);
    }

    return () => {
      if (calibrationTimerRef.current !== null) {
        window.clearTimeout(calibrationTimerRef.current);
      }
    };
  }, []);

  // Persist choice cleanly after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (selectedId) {
        window.localStorage.setItem(STORAGE_KEY, selectedId);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore quota / privacy errors
    }
  }, [selectedId, hydrated]);

  const activeProfile = useMemo(
    () => SIGNAL_PROFILES.find((p) => p.id === selectedId) ?? null,
    [selectedId]
  );

  const matchedSpeaker = useMemo(
    () =>
      activeProfile
        ? SPEAKERS.find((s) => s.id === activeProfile.speakerId) ?? null
        : null,
    [activeProfile]
  );

  const primarySession = useMemo(
    () =>
      activeProfile
        ? ALL_SESSIONS.find((s) => s.id === activeProfile.primarySessionId) ?? null
        : null,
    [activeProfile]
  );

  const secondarySession = useMemo(
    () =>
      activeProfile
        ? ALL_SESSIONS.find((s) => s.id === activeProfile.secondarySessionId) ?? null
        : null,
    [activeProfile]
  );

  const handleSelectProfile = (id: SignalProfileId) => {
    if (calibrationTimerRef.current !== null) {
      window.clearTimeout(calibrationTimerRef.current);
      calibrationTimerRef.current = null;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setSelectedId(id);

    if (prefersReduced) {
      setIsCalibrating(false);
    } else {
      // Brief classified calibration scanline beat before identity locks in
      setIsCalibrating(true);
      calibrationTimerRef.current = window.setTimeout(() => {
        setIsCalibrating(false);
        calibrationTimerRef.current = null;
      }, 560);
    }

    // Gently bring reveal panel into view on smaller viewports without jarring scroll
    window.setTimeout(() => {
      const panel = revealPanelRef.current;
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.72 || rect.bottom < 120) {
        panel.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "nearest",
        });
      }
    }, 120);
  };

  const handleRecalibrate = () => {
    if (calibrationTimerRef.current !== null) {
      window.clearTimeout(calibrationTimerRef.current);
      calibrationTimerRef.current = null;
    }
    setIsCalibrating(false);
    setSelectedId(null);
  };

  const handleExploreSessions = () => {
    if (!primarySession) return;
    focusAgendaSession(primarySession.id);
  };

  const savedPrimary = primarySession ? isSessionSaved(primarySession.id) : false;

  return (
    <section
      id="personalise"
      aria-labelledby="personalise-heading"
      className="relative overflow-hidden border-t border-line-dark bg-charcoal py-24 text-ivory sm:py-28 lg:py-32"
    >
      {/* Restrained architectural grid + warm subtle signal halo */}
      <div
        aria-hidden="true"
        className="grid-hairline-dark pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[160px] transition-colors duration-700 ${
          activeProfile?.accent === "amber"
            ? "bg-amber/[0.075]"
            : activeProfile
            ? "bg-signal/[0.08]"
            : "bg-signal/[0.035]"
        }`}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Metadata Header Rail */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-4 pb-10 font-mono text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-ivory">
            <span className="relative flex h-2 w-2 items-center justify-center">
              {activeProfile && (
                <span className="animate-signal-ring absolute inline-flex h-full w-full rounded-full bg-signal" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            <span>PERSONALISE YOUR SIGNAL</span>
          </span>

          <span className="text-muted">
            {activeProfile
              ? `LOCKED // ${activeProfile.code}`
              : "AWAITING FREQUENCY INPUT"}
          </span>
        </motion.div>

        {/* Heading & Intro */}
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <h2
              id="personalise-heading"
              className="font-display text-[clamp(2.4rem,5.8vw,4.9rem)] font-bold leading-[0.93] tracking-[-0.04em] text-ivory"
            >
              WHAT&apos;S YOUR{" "}
              <span className="text-signal">SIGNAL?</span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="max-w-md text-base leading-relaxed text-ivory/72 lg:col-span-4 lg:pb-1"
          >
            Every future is shaped by a different kind of thinker. Find out where
            yours begins.
          </motion.p>
        </div>

        {/* Prompt Label */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] tracking-[0.18em] text-amber uppercase">
            Which field excites you the most?
          </p>
          {activeProfile && (
            <button
              type="button"
              onClick={handleRecalibrate}
              className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition-colors hover:text-signal"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Recalibrate Signal</span>
            </button>
          )}
        </div>

        {/* Four Interactive Selection Cards */}
        <div
          role="radiogroup"
          aria-label="Which field excites you the most?"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {SIGNAL_PROFILES.map((profile, idx) => {
            const isSelected = selectedId === profile.id;
            return (
              <motion.button
                key={profile.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectProfile(profile.id)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  delay: idx * 0.06,
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden border p-6 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal sm:p-7 ${
                  isSelected
                    ? profile.accent === "amber"
                      ? "border-amber bg-obsidian shadow-[0_0_40px_rgba(232,160,68,0.12)]"
                      : "border-signal bg-obsidian shadow-[0_0_40px_rgba(241,90,36,0.14)]"
                    : "border-white/12 bg-obsidian/70 hover:border-signal/60 hover:bg-obsidian"
                }`}
              >
                {/* Top registration line & code */}
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
                    <span
                      className={`transition-colors ${
                        isSelected
                          ? profile.accent === "amber"
                            ? "text-amber"
                            : "text-signal"
                          : "text-muted group-hover:text-signal"
                      }`}
                    >
                      {profile.code}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 items-center justify-center border transition-colors ${
                        isSelected
                          ? profile.accent === "amber"
                            ? "border-amber bg-amber text-obsidian"
                            : "border-signal bg-signal text-obsidian"
                          : "border-white/20 text-transparent group-hover:border-signal/70"
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-lg font-bold leading-tight tracking-[-0.02em] text-ivory sm:text-[1.2rem]">
                    {profile.field}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-ivory/65">
                    {profile.cardTagline}
                  </p>
                </div>

                {/* Bottom frequency indicator & animated underline */}
                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                  <span>{profile.frequency}</span>
                  <span
                    className={`transition-colors ${
                      isSelected ? "text-ivory" : "group-hover:text-signal"
                    }`}
                  >
                    {isSelected ? "ACTIVE" : "TUNE IN →"}
                  </span>
                </div>

                {/* Animated bottom accent bar */}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 bottom-0 left-0 h-[2px] origin-left transition-transform duration-500 ease-out ${
                    profile.accent === "amber" ? "bg-amber" : "bg-signal"
                  } ${isSelected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
              </motion.button>
            );
          })}
        </div>

        {/* ==========================================================
            CINEMATIC CLASSIFIED IDENTITY REVEAL
           ========================================================== */}
        <div ref={revealPanelRef} className="mt-8 scroll-mt-24">
          <AnimatePresence mode="wait">
            {!activeProfile ? (
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col items-center justify-center border border-dashed border-white/15 bg-obsidian/45 px-6 py-12 text-center"
              >
                <Radio className="mb-3 h-5 w-5 text-signal/75" aria-hidden="true" />
                <p className="font-mono text-[10px] tracking-[0.24em] text-ivory/60 uppercase">
                  Select a field above to decode your TS//27 signal identity
                </p>
              </motion.div>
            ) : isCalibrating ? (
              <motion.div
                key={`calibrating-${activeProfile.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                role="status"
                aria-live="polite"
                className="relative overflow-hidden border border-signal/55 bg-obsidian px-6 py-16 text-center sm:py-20"
              >
                {/* Sweeping scanline */}
                <motion.div
                  aria-hidden="true"
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-signal/20 to-transparent"
                />
                <p className="font-mono text-[11px] tracking-[0.3em] text-signal uppercase">
                  Calibrating // {activeProfile.code}
                </p>
                <p className="mt-2 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  Matching {activeProfile.field} · {activeProfile.frequency}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`reveal-${activeProfile.id}`}
                initial={{ opacity: 0, y: 18, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                aria-live="polite"
                className={`relative overflow-hidden border bg-obsidian ${
                  activeProfile.accent === "amber"
                    ? "border-amber/55"
                    : "border-signal/60"
                }`}
              >
                {/* Corner editorial registration ticks */}
                <span aria-hidden="true" className="absolute top-3 left-3 h-3 w-3 border-t border-l border-signal" />
                <span aria-hidden="true" className="absolute top-3 right-3 h-3 w-3 border-t border-r border-signal" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-signal" />
                <span aria-hidden="true" className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-signal" />

                {/* Subtle internal glow */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full blur-[110px] ${
                    activeProfile.accent === "amber"
                      ? "bg-amber/15"
                      : "bg-signal/18"
                  }`}
                />

                {/* Top Identity Dossier Band */}
                <div className="relative grid grid-cols-1 gap-8 border-b border-line-dark p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10">
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.26em] uppercase">
                      <span
                        className={`inline-flex items-center gap-2 border px-2.5 py-1 ${
                          activeProfile.accent === "amber"
                            ? "border-amber/40 bg-amber/10 text-amber"
                            : "border-signal/45 bg-signal/12 text-signal"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        SIGNAL DETECTED
                      </span>
                      <span className="text-muted">{activeProfile.code}</span>
                      <span className="hidden text-white/20 sm:inline">/</span>
                      <span className="text-ivory/65">{activeProfile.field}</span>
                    </div>

                    <p className="mt-6 font-mono text-[11px] tracking-[0.24em] text-ivory/55 uppercase">
                      Your Signal:
                    </p>
                    <h3 className="mt-1.5 font-display text-[clamp(2.1rem,4.6vw,4rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ivory">
                      <span
                        className={
                          activeProfile.accent === "amber"
                            ? "text-amber"
                            : "text-signal"
                        }
                      >
                        {activeProfile.identity}
                      </span>
                    </h3>

                    <p className="mt-5 max-w-xl text-base leading-[1.7] text-ivory/82 sm:text-lg">
                      &ldquo;{activeProfile.description}&rdquo;
                    </p>
                  </div>

                  {/* Right: Signature Animated Signal Waveform Graphic */}
                  <div className="border border-white/10 bg-charcoal/80 p-5 sm:p-6 lg:col-span-5">
                    <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.2em] text-muted uppercase">
                      <span>Waveform Signature</span>
                      <span className="tabular-nums text-ivory/80">
                        {activeProfile.frequency}
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 360 88"
                      className="mt-4 h-24 w-full overflow-visible"
                      aria-hidden="true"
                    >
                      {/* Subtle gridlines */}
                      <line x1="0" y1="22" x2="360" y2="22" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <line x1="0" y1="44" x2="360" y2="44" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="3 4" />
                      <line x1="0" y1="66" x2="360" y2="66" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                      {/* Secondary harmonic echo */}
                      <motion.path
                        d={activeProfile.secondaryWavePath}
                        fill="none"
                        stroke="rgba(232,160,68,0.28)"
                        strokeWidth="1.2"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      />

                      {/* Primary signature path */}
                      <motion.path
                        d={activeProfile.waveformPath}
                        fill="none"
                        stroke={
                          activeProfile.accent === "amber"
                            ? "#E8A044"
                            : "#F15A24"
                        }
                        strokeWidth="2.2"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      />

                      {/* Peak node markers */}
                      {activeProfile.harmonicDots.map((dot, idx) => (
                        <motion.circle
                          key={`${activeProfile.id}-dot-${idx}`}
                          cx={dot.cx}
                          cy={dot.cy}
                          r="3.5"
                          fill="#F2EFE8"
                          stroke={
                            activeProfile.accent === "amber"
                              ? "#E8A044"
                              : "#F15A24"
                          }
                          strokeWidth="1.5"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.38 + idx * 0.1, duration: 0.3 }}
                        />
                      ))}
                    </svg>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
                      <span>Profile Match</span>
                      <span
                        className={
                          activeProfile.accent === "amber"
                            ? "text-amber"
                            : "text-signal"
                        }
                      >
                        CALIBRATED · 100%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Band: YOUR NEXT MOVE (Actual TS//27 Speaker & Agenda Data) */}
                {primarySession && matchedSpeaker && (
                  <div className="relative p-6 sm:p-10">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-amber uppercase">
                        Your Next Move
                      </p>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                        Recommended from the TS//27 Programme
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                      {/* Actual speaker portrait thumbnail + featured Day 01 session */}
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center lg:col-span-8">
                        <div className="h-24 w-20 shrink-0 overflow-hidden border border-white/15 bg-charcoal sm:h-28 sm:w-24">
                          <img
                            src={matchedSpeaker.imageSrc}
                            alt={matchedSpeaker.imageAlt}
                            loading="lazy"
                            style={{ objectPosition: matchedSpeaker.objectPosition }}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div>
                          <p className="font-mono text-[10px] tracking-[0.18em] text-signal uppercase">
                            {primarySession.dayLabel} · {primarySession.dateLabel} ·{" "}
                            {primarySession.category}
                          </p>
                          <h4 className="mt-1.5 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-ivory sm:text-2xl">
                            {primarySession.title}
                          </h4>
                          <p className="mt-1 text-sm text-ivory/78">
                            {matchedSpeaker.name} —{" "}
                            <span className="text-ivory/55">
                              {matchedSpeaker.role}, {matchedSpeaker.organization}
                            </span>
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3 w-3 text-signal" />
                              {primarySession.timeRange}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3 w-3 text-amber" />
                              {primarySession.venue}
                            </span>
                          </div>

                          {secondarySession && (
                            <p className="mt-3 border-l border-white/20 pl-3 font-mono text-[10px] tracking-[0.08em] text-ivory/60">
                              Also on {secondarySession.dayLabel}:{" "}
                              <span className="text-ivory/85">
                                {secondarySession.title}
                              </span>{" "}
                              ({secondarySession.timeRange}, {secondarySession.venue})
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2.5 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                        <button
                          type="button"
                          onClick={handleExploreSessions}
                          className={`group inline-flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-4 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors sm:w-auto lg:w-full ${
                            activeProfile.accent === "amber"
                              ? "bg-amber hover:bg-ivory"
                              : "bg-signal hover:bg-amber"
                          }`}
                        >
                          <span>Explore Your Sessions</span>
                          <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                        </button>

                        <div className="flex w-full gap-2.5 lg:w-full">
                          <button
                            type="button"
                            onClick={() => toggleSession(primarySession.id)}
                            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 border px-4 py-3 font-mono text-[10px] tracking-[0.15em] uppercase transition-colors ${
                              savedPrimary
                                ? "border-signal bg-signal/15 text-signal"
                                : "border-white/15 text-ivory/80 hover:border-signal hover:text-ivory"
                            }`}
                          >
                            {savedPrimary ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Saved</span>
                              </>
                            ) : (
                              <>
                                <Bookmark className="h-3.5 w-3.5" />
                                <span>Save Session</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={handleRecalibrate}
                            className="flex cursor-pointer items-center justify-center gap-1.5 border border-white/15 px-4 py-3 font-mono text-[10px] tracking-[0.15em] text-muted uppercase transition-colors hover:border-white/40 hover:text-ivory"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Recalibrate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
