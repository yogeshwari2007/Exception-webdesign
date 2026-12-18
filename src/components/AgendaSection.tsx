"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { AGENDA_DAYS, ALL_SESSIONS, type AgendaDayKey } from "@/data/agenda";
import { AgendaAccordionItem } from "./AgendaAccordionItem";
import { useSummit } from "./SummitContext";

export function AgendaSection() {
  const { savedSessionIds, openMySignal, focusedAgendaRequest } = useSummit();
  const [activeDay, setActiveDay] = useState<AgendaDayKey>("day1");
  // Allow multiple expanded items smoothly; open the first keynote by default
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "d1-mira": true,
    "d2-aarav": true,
  });
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  // Switch day, expand, highlight & scroll to session when triggered by Personalise Your Signal
  useEffect(() => {
    if (!focusedAgendaRequest) return;
    const target = ALL_SESSIONS.find(
      (s) => s.id === focusedAgendaRequest.sessionId
    );
    if (!target) return;

    setActiveDay(target.dayKey);
    setExpandedIds((prev) => ({ ...prev, [target.id]: true }));
    setHighlightedId(target.id);

    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId(null);
      highlightTimerRef.current = null;
    }, 3800);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scrollTimer = window.setTimeout(() => {
      const row = document.getElementById(`agenda-row-${target.id}`);
      if (row) {
        row.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "center",
        });
      } else {
        document.getElementById("agenda")?.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start",
        });
      }
    }, 340);

    return () => {
      window.clearTimeout(scrollTimer);
    };
  }, [focusedAgendaRequest]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const currentDay =
    AGENDA_DAYS.find((d) => d.key === activeDay) ?? AGENDA_DAYS[0];

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="agenda"
      aria-labelledby="agenda-heading"
      className="relative overflow-hidden bg-ivory py-24 text-obsidian sm:py-32 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="grid-hairline-light pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="grain-overlay-dark pointer-events-none absolute inset-0 opacity-60"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section header rail */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line-light pt-4 pb-10 font-mono text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-obsidian">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>03 / THE PROGRAM</span>
          </span>
          <button
            type="button"
            onClick={openMySignal}
            className="inline-flex cursor-pointer items-center gap-2 text-obsidian/80 transition-colors hover:text-signal"
          >
            <Bookmark className="h-3.5 w-3.5 text-signal" />
            <span>My Signal ({savedSessionIds.length})</span>
          </button>
        </motion.div>

        {/* Title & Subtitle */}
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-8"
          >
            <h2
              id="agenda-heading"
              className="font-display text-[clamp(2.5rem,6vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.04em] text-obsidian"
            >
              <span className="block">YOUR TWO DAYS,</span>
              <span className="block">
                <span className="text-signal">REIMAGINED.</span>
              </span>
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="max-w-md text-base leading-relaxed text-obsidian/75 lg:col-span-4 lg:pb-2"
          >
            A programme designed to challenge assumptions, exchange ideas and turn
            conversations into possibilities.
          </motion.p>
        </div>

        {/* Accessible Day Switcher Tabs */}
        <div className="flex flex-col justify-between gap-4 border-b border-obsidian/20 pb-0 sm:flex-row sm:items-end">
          <div
            role="tablist"
            aria-label="Summit agenda days"
            className="flex flex-wrap gap-2 sm:gap-0"
          >
            {AGENDA_DAYS.map((day) => {
              const selected = day.key === activeDay;
              return (
                <button
                  key={day.key}
                  id={`tab-${day.key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${day.key}`}
                  onClick={() => setActiveDay(day.key)}
                  className={`relative cursor-pointer px-5 py-4 font-mono text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors sm:px-7 ${
                    selected
                      ? "text-ivory"
                      : "text-obsidian/65 hover:text-obsidian"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="agenda-day-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-obsidian"
                    />
                  )}
                  <span className="relative z-10">{day.label}</span>
                </button>
              );
            })}
          </div>

          <p className="pb-3 font-mono text-[10px] tracking-[0.14em] text-obsidian/60 uppercase">
            {currentDay.theme}
          </p>
        </div>

        {/* Table Header (desktop) */}
        <div
          aria-hidden="true"
          className="hidden grid-cols-12 gap-6 border-b border-line-light px-4 py-3 font-mono text-[10px] tracking-[0.2em] text-obsidian/45 uppercase md:grid"
        >
          <span className="col-span-3">Time (IST)</span>
          <span className="col-span-5">Session</span>
          <span className="col-span-3">Speaker / Track</span>
          <span className="col-span-1 text-right">Info</span>
        </div>

        {/* Accordion List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentDay.key}
            id={`panel-${currentDay.key}`}
            role="tabpanel"
            aria-labelledby={`tab-${currentDay.key}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-obsidian/20"
          >
            {currentDay.sessions.map((session) => (
              <AgendaAccordionItem
                key={session.id}
                session={session}
                isOpen={Boolean(expandedIds[session.id])}
                onToggle={() => toggleItem(session.id)}
                isHighlighted={highlightedId === session.id}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Helper Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] text-obsidian/60 uppercase">
          <span>All timings in Indian Standard Time (IST) · BIEC, Bengaluru.</span>
          <button
            type="button"
            onClick={openMySignal}
            className="cursor-pointer border-b border-obsidian/40 pb-0.5 text-obsidian transition-colors hover:border-signal hover:text-signal"
          >
            Review Saved Itinerary ({savedSessionIds.length}) →
          </button>
        </div>
      </div>
    </section>
  );
}
