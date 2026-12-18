"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Check, Clock, MapPin, Plus, User } from "lucide-react";
import type { AgendaSession } from "@/data/agenda";
import { useSummit } from "./SummitContext";

interface AgendaAccordionItemProps {
  session: AgendaSession;
  isOpen: boolean;
  onToggle: () => void;
  isHighlighted?: boolean;
}

export function AgendaAccordionItem({
  session,
  isOpen,
  onToggle,
  isHighlighted = false,
}: AgendaAccordionItemProps) {
  const { isSessionSaved, toggleSession } = useSummit();
  const saved = isSessionSaved(session.id);
  const panelId = `agenda-panel-${session.id}`;
  const buttonId = `agenda-trigger-${session.id}`;

  return (
    <div
      id={`agenda-row-${session.id}`}
      className={`scroll-mt-24 border-b border-line-light transition-all duration-500 ${
        isHighlighted
          ? "border-l-2 border-l-signal bg-signal/[0.11] ring-1 ring-inset ring-signal/45"
          : isOpen
          ? "bg-obsidian/[0.03]"
          : "hover:bg-obsidian/[0.018]"
      }`}
    >
      <h3>
        <button
          id={buttonId}
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="group grid w-full cursor-pointer grid-cols-1 items-center gap-3 px-2 py-5 text-left transition-colors sm:px-4 sm:py-6 md:grid-cols-12 md:gap-6"
        >
          {/* Time Column */}
          <div className="flex items-center gap-3 md:col-span-3">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                isOpen
                  ? "bg-signal"
                  : saved
                  ? "bg-amber"
                  : "bg-obsidian/20 group-hover:bg-signal/70"
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-medium tracking-[0.06em] text-obsidian/85 tabular-nums sm:text-[13px]">
              {session.timeRange}
            </span>
          </div>

          {/* Session Title */}
          <div className="md:col-span-5">
            <span
              className={`font-display text-lg font-semibold leading-snug tracking-[-0.02em] transition-colors sm:text-xl ${
                isOpen ? "text-signal" : "text-obsidian group-hover:text-obsidian"
              }`}
            >
              {session.title}
            </span>
          </div>

          {/* Speaker / Category */}
          <div className="flex flex-wrap items-center gap-2 md:col-span-3">
            {session.speaker ? (
              <span className="font-sans text-sm font-medium text-obsidian/75">
                {session.speaker}
              </span>
            ) : (
              <span className="font-mono text-[10px] tracking-[0.16em] text-obsidian/55 uppercase">
                {session.category}
              </span>
            )}
            {saved && (
              <span
                title="Saved in My Signal"
                className="inline-flex items-center gap-1 border border-signal/35 bg-signal/10 px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.14em] text-signal uppercase"
              >
                <Check className="h-2.5 w-2.5" />
                Saved
              </span>
            )}
          </div>

          {/* Plus / Minus Indicator */}
          <div className="hidden justify-end md:col-span-1 md:flex">
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 items-center justify-center border transition-all duration-300 ${
                isOpen
                  ? "rotate-45 border-signal bg-signal text-obsidian"
                  : "border-obsidian/20 text-obsidian/70 group-hover:border-obsidian group-hover:text-obsidian"
              }`}
            >
              <Plus className="h-4 w-4" />
            </span>
          </div>
        </button>
      </h3>

      {/* Smooth Height Accordion Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={buttonId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 gap-6 px-2 pb-7 pt-1 sm:px-4 md:grid-cols-12 md:gap-6">
              {/* Left metadata rail aligned beneath time */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 md:col-span-3 md:flex-col md:pl-4">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-obsidian/65 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-signal" />
                  {session.venue}
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-obsidian/65 uppercase">
                  <Clock className="h-3.5 w-3.5 text-signal" />
                  {session.duration}
                </span>
                {session.speaker && (
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-obsidian/65 uppercase">
                    <User className="h-3.5 w-3.5 text-signal" />
                    {session.speaker}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="md:col-span-6">
                <span className="inline-block border border-obsidian/15 bg-obsidian/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-obsidian/75 uppercase">
                  {session.category}
                </span>
                <p className="mt-3 max-w-2xl text-sm leading-[1.7] text-obsidian/80 sm:text-[15px]">
                  {session.description}
                </p>
              </div>

              {/* Add to My Signal Control */}
              <div className="flex items-end md:col-span-3 md:justify-end">
                <button
                  type="button"
                  onClick={() => toggleSession(session.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase transition-all ${
                    saved
                      ? "border-obsidian bg-obsidian text-ivory hover:bg-signal hover:border-signal hover:text-obsidian"
                      : "border-obsidian/80 bg-transparent text-obsidian hover:bg-signal hover:border-signal hover:text-obsidian"
                  }`}
                >
                  {saved ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Saved · Remove</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>Add to My Signal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
