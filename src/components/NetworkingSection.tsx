"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Users, Clock } from "lucide-react";
import { SIGNAL_CIRCLES } from "@/data/networking";

export function NetworkingSection() {
  const [activeId, setActiveId] = useState<string>(SIGNAL_CIRCLES[0].id);
  const active =
    SIGNAL_CIRCLES.find((c) => c.id === activeId) ?? SIGNAL_CIRCLES[0];

  // Orbital diagram geometry
  const cx = 200;
  const cy = 200;
  const orbitR = 132;

  const nodePosition = (angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + orbitR * Math.cos(rad),
      y: cy + orbitR * Math.sin(rad),
    };
  };

  const activePos = nodePosition(active.angleDeg);

  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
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
        {/* Header Rail */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line-light pt-4 pb-10 font-mono text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-obsidian">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>05 / CONNECTIONS</span>
          </span>
          <span className="text-obsidian/55">Interactive Lounge Map · The Signal Circle</span>
        </motion.div>

        {/* Headline */}
        <div className="mb-14 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <motion.h2
            id="connect-heading"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="font-display text-[clamp(2.4rem,5.8vw,4.9rem)] font-bold leading-[0.94] tracking-[-0.04em] text-obsidian lg:col-span-8"
          >
            <span className="block">THE BEST IDEAS HAPPEN</span>
            <span className="block">
              BETWEEN <span className="text-signal">SESSIONS.</span>
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="max-w-md text-base leading-relaxed text-obsidian/75 lg:col-span-4 lg:pb-2"
          >
            Meet the people who challenge your thinking, share your curiosity and build
            what comes next.
          </motion.p>
        </div>

        {/* Main Interactive Signal Circle Composition */}
        <div className="grid grid-cols-1 items-stretch border border-obsidian/15 bg-obsidian text-ivory lg:grid-cols-12">
          {/* Left: Interactive Orbital SVG Diagram */}
          <div className="relative flex flex-col items-center justify-center border-b border-line-dark p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0">
            <div className="mb-2 flex w-full items-center justify-between font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              <span>The Signal Circle</span>
              <span className="text-amber">{active.coordinates}</span>
            </div>

            <div className="relative w-full max-w-[420px]">
              <svg
                viewBox="0 0 400 400"
                className="h-auto w-full overflow-visible"
                role="img"
                aria-label={`Interactive Signal Circle diagram highlighting ${active.label}`}
              >
                {/* Concentric architectural orbits */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="176"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={orbitR}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="82"
                  fill="none"
                  stroke="rgba(232,160,68,0.18)"
                  strokeWidth="1"
                />

                {/* Crosshair axes */}
                <line
                  x1="16"
                  y1={cy}
                  x2="384"
                  y2={cy}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <line
                  x1={cx}
                  y1="16"
                  x2={cx}
                  y2="384"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />

                {/* Subtle inactive connector lines */}
                {SIGNAL_CIRCLES.map((circle) => {
                  const pos = nodePosition(circle.angleDeg);
                  const isCurrent = circle.id === active.id;
                  return (
                    <line
                      key={`line-${circle.id}`}
                      x1={cx}
                      y1={cy}
                      x2={pos.x}
                      y2={pos.y}
                      stroke={isCurrent ? "#F15A24" : "rgba(255,255,255,0.12)"}
                      strokeWidth={isCurrent ? 2 : 1}
                      style={{ transition: "stroke 0.35s ease, stroke-width 0.35s ease" }}
                    />
                  );
                })}

                {/* Active glowing radar pulse at selected node */}
                <motion.circle
                  animate={{ cx: activePos.x, cy: activePos.y }}
                  transition={{ type: "spring", stiffness: 220, damping: 24 }}
                  r="24"
                  fill="rgba(241,90,36,0.14)"
                  stroke="#F15A24"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {/* Center Hub */}
                <circle
                  cx={cx}
                  cy={cy}
                  r="42"
                  fill="#151516"
                  stroke="#F15A24"
                  strokeWidth="1.5"
                />
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  fill="#F2EFE8"
                  className="font-display text-[13px] font-bold tracking-[-0.02em]"
                >
                  TS//27
                </text>
                <text
                  x={cx}
                  y={cy + 13}
                  textAnchor="middle"
                  fill="#E8A044"
                  className="font-mono text-[8px] tracking-[0.2em]"
                >
                  {active.code}
                </text>

                {/* Interactive Orbital Nodes */}
                {SIGNAL_CIRCLES.map((circle) => {
                  const pos = nodePosition(circle.angleDeg);
                  const isCurrent = circle.id === active.id;
                  const labelOffsetY = pos.y < cy ? -26 : 34;

                  return (
                    <g
                      key={circle.id}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isCurrent}
                      aria-label={`Select ${circle.label}`}
                      onClick={() => setActiveId(circle.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveId(circle.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <circle cx={pos.x} cy={pos.y} r="28" fill="transparent" />
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isCurrent ? 12 : 8}
                        fill={isCurrent ? "#F15A24" : "#151516"}
                        stroke={isCurrent ? "#F2EFE8" : "rgba(255,255,255,0.45)"}
                        strokeWidth={isCurrent ? 2 : 1.5}
                        style={{ transition: "all 0.25s ease" }}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + labelOffsetY}
                        textAnchor="middle"
                        fill={isCurrent ? "#F2EFE8" : "rgba(242,239,232,0.58)"}
                        className="font-mono text-[10px] font-medium tracking-[0.12em] uppercase"
                        style={{ transition: "fill 0.25s ease" }}
                      >
                        {circle.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="mt-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              Select a signal node or topic button to tune in
            </p>
          </div>

          {/* Right: Topic Selector & Live Conversation Prompt */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6">
            {/* Four Interest Selector Buttons */}
            <div>
              <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                Choose Your Signal Interest
              </p>
              <div
                role="tablist"
                aria-label="Signal Circle networking interests"
                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {SIGNAL_CIRCLES.map((circle) => {
                  const isCurrent = circle.id === active.id;
                  return (
                    <button
                      key={circle.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => setActiveId(circle.id)}
                      className={`cursor-pointer border px-4 py-3 text-left transition-all ${
                        isCurrent
                          ? "border-signal bg-signal text-obsidian"
                          : "border-white/12 bg-white/[0.02] text-ivory/80 hover:border-signal/60 hover:text-ivory"
                      }`}
                    >
                      <span
                        className={`block font-mono text-[9px] tracking-[0.2em] uppercase ${
                          isCurrent ? "text-obsidian/75" : "text-signal"
                        }`}
                      >
                        {circle.code}
                      </span>
                      <span className="mt-0.5 block font-display text-sm font-semibold">
                        {circle.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Conversation Card */}
            <div className="mt-8 border-t border-line-dark pt-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="font-mono text-[10px] tracking-[0.22em] text-amber uppercase">
                    Active Frequency · {active.label}
                  </p>

                  <blockquote className="mt-4 font-display text-2xl font-semibold leading-[1.2] tracking-[-0.025em] text-ivory sm:text-[1.75rem]">
                    &ldquo;{active.prompt}&rdquo;
                  </blockquote>

                  <p className="mt-4 text-sm leading-[1.7] text-ivory/75 sm:text-[15px]">
                    {active.description}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 border-t border-line-dark pt-5 sm:grid-cols-2">
                    <div className="border border-white/10 bg-charcoal p-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-signal uppercase">
                        <MapPin className="h-3 w-3" />
                        Suggested Meeting Point
                      </span>
                      <p className="mt-1.5 font-display text-base font-semibold text-ivory">
                        {active.meetingPoint}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted">
                        {active.tableNumber}
                      </p>
                    </div>

                    <div className="border border-white/10 bg-charcoal p-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-amber uppercase">
                        <Users className="h-3 w-3" />
                        Who You&apos;ll Meet
                      </span>
                      <p className="mt-1.5 text-sm font-medium text-ivory/90">
                        {active.attendees}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 font-mono text-[9.5px] text-muted">
                        <Clock className="h-3 w-3" />
                        {active.scheduleHint.replace("Peak activity · ", "")}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
