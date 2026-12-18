"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Check, Clock, MapPin, Trash2, X, ArrowRight } from "lucide-react";
import { AGENDA_DAYS, ALL_SESSIONS } from "@/data/agenda";
import { useSummit } from "./SummitContext";

export function MySignalPlanner() {
  const {
    isMySignalOpen,
    closeMySignal,
    savedSessionIds,
    removeSession,
    clearSavedSessions,
    toasts,
    dismissToast,
  } = useSummit();

  // Group saved sessions by day and sort chronologically
  const groupedByDay = useMemo(() => {
    const savedSet = new Set(savedSessionIds);
    return AGENDA_DAYS.map((day) => ({
      day,
      sessions: ALL_SESSIONS.filter(
        (s) => s.dayKey === day.key && savedSet.has(s.id)
      ).sort((a, b) => a.startMinutes - b.startMinutes),
    })).filter((group) => group.sessions.length > 0);
  }, [savedSessionIds]);

  return (
    <>
      {/* Slide-over Personal Itinerary Drawer */}
      <AnimatePresence>
        {isMySignalOpen && (
          <div
            className="fixed inset-0 z-[70] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="my-signal-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={closeMySignal}
              className="absolute inset-0 bg-obsidian/75 backdrop-blur-sm"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line-dark bg-obsidian text-ivory shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b border-line-dark px-6 py-5">
                <div>
                  <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-signal uppercase">
                    <Bookmark className="h-3 w-3 fill-signal text-signal" />
                    <span>Personal Itinerary</span>
                  </p>
                  <h2
                    id="my-signal-title"
                    className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-ivory"
                  >
                    MY SIGNAL
                  </h2>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                    {savedSessionIds.length} saved session
                    {savedSessionIds.length === 1 ? "" : "s"} · Stored locally
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeMySignal}
                  aria-label="Close My Signal planner"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-ivory/80 transition-colors hover:border-signal hover:text-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {groupedByDay.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                    <div className="mb-5 flex h-14 w-14 items-center justify-center border border-line-dark text-muted">
                      <Bookmark className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-ivory">
                      Your signal line is clear.
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-relaxed text-ivory/65">
                      Expand any session in the programme and click{" "}
                      <span className="font-mono text-[11px] text-amber">
                        ADD TO MY SIGNAL
                      </span>{" "}
                      to build your personal two-day schedule.
                    </p>
                    <a
                      href="#agenda"
                      onClick={closeMySignal}
                      className="mt-6 inline-flex items-center gap-2 bg-signal px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors hover:bg-amber"
                    >
                      <span>Browse Agenda</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {groupedByDay.map(({ day, sessions }) => (
                      <div key={day.key}>
                        <div className="mb-3 flex items-center justify-between border-b border-line-dark pb-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                          <span className="text-amber">{day.label}</span>
                          <span className="text-muted">
                            {sessions.length} slot{sessions.length === 1 ? "" : "s"}
                          </span>
                        </div>

                        <ul className="space-y-3">
                          {sessions.map((session) => (
                            <li
                              key={session.id}
                              className="group border border-line-dark bg-charcoal p-4 transition-colors hover:border-signal/50"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-signal tabular-nums uppercase">
                                  <Clock className="h-3 w-3" />
                                  {session.timeRange}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeSession(session.id)}
                                  aria-label={`Remove ${session.title} from My Signal`}
                                  className="cursor-pointer p-1 text-muted transition-colors hover:text-signal"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <h4 className="mt-2 font-display text-base font-semibold leading-snug text-ivory">
                                {session.title}
                              </h4>

                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.1em] text-ivory/60 uppercase">
                                {session.speaker && <span>{session.speaker}</span>}
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-amber/80" />
                                  {session.venue}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="border-t border-line-dark px-6 py-4">
                <div className="flex items-center justify-between gap-3">
                  {savedSessionIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={clearSavedSessions}
                      className="cursor-pointer font-mono text-[10px] tracking-[0.16em] text-muted uppercase transition-colors hover:text-signal"
                    >
                      Clear All
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      Saved locally in browser
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={closeMySignal}
                    className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-[10px] tracking-[0.18em] text-ivory uppercase transition-colors hover:border-signal hover:text-signal"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Subtle Toast Notifications */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-20 left-1/2 z-[80] flex w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 flex-col items-center gap-2 sm:bottom-8"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex w-full items-center justify-between gap-3 border border-white/15 bg-obsidian/95 px-4 py-3 text-ivory shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center gap-2.5 text-xs">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    toast.tone === "saved"
                      ? "bg-signal text-obsidian"
                      : toast.tone === "removed"
                      ? "bg-white/15 text-ivory"
                      : "bg-amber text-obsidian"
                  }`}
                >
                  {toast.tone === "saved" ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Bookmark className="h-2.5 w-2.5" />
                  )}
                </span>
                <span className="leading-snug">{toast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="cursor-pointer text-muted transition-colors hover:text-ivory"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
