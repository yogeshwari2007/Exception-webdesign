"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SUMMIT } from "@/data/summit";
import { useSummit } from "./SummitContext";

// Fixed absolute timestamps in Asia/Kolkata (IST = UTC+05:30, no DST)
// Aligns with Day 01 Registration (09:00 AM IST) -> Day 02 Farewell (03:30 PM IST)
const EVENT_START_MS = new Date("2027-11-14T09:00:00+05:30").getTime();
const EVENT_END_MS = new Date("2027-11-15T15:30:00+05:30").getTime();

type CountdownPhase = "upcoming" | "live" | "ended";

interface CountdownSnapshot {
  phase: CountdownPhase;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  istClock: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function formatIstClock(ms: number): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return "--:--:--";
  }
}

function computeSnapshot(nowMs: number): CountdownSnapshot {
  const istClock = formatIstClock(nowMs);

  if (nowMs >= EVENT_END_MS) {
    return {
      phase: "ended",
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      istClock,
    };
  }

  if (nowMs >= EVENT_START_MS) {
    return {
      phase: "live",
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      istClock,
    };
  }

  const diffSec = Math.floor((EVENT_START_MS - nowMs) / 1000);
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  return {
    phase: "upcoming",
    days: String(days).padStart(2, "0"),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
    istClock,
  };
}

const INITIAL_PLACEHOLDER: CountdownSnapshot = {
  phase: "upcoming",
  days: "---",
  hours: "--",
  minutes: "--",
  seconds: "--",
  istClock: "--:--:--",
};

export function EventCountdown() {
  const { openRegister } = useSummit();
  const [snapshot, setSnapshot] = useState<CountdownSnapshot>(INITIAL_PLACEHOLDER);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const update = () => {
      setSnapshot(computeSnapshot(Date.now()));
    };

    update();
    // Sync tick closely to second boundaries for crisp accuracy
    let intervalId: number | null = null;
    const msUntilNextSecond = 1000 - (Date.now() % 1000);
    const timeoutId = window.setTimeout(() => {
      update();
      intervalId = window.setInterval(update, 1000);
    }, msUntilNextSecond);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, []);

  const units = [
    { label: "Days", value: snapshot.days, accent: false },
    { label: "Hours", value: snapshot.hours, accent: false },
    { label: "Minutes", value: snapshot.minutes, accent: false },
    { label: "Seconds", value: snapshot.seconds, accent: true },
  ];

  return (
    <section
      id="countdown"
      aria-labelledby="countdown-heading"
      className="relative overflow-hidden border-y border-line-dark bg-charcoal py-16 text-ivory sm:py-20 lg:py-24"
    >
      {/* Subtle architectural hairline blueprint + ambient warm core */}
      <div
        aria-hidden="true"
        className="grid-hairline-dark pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/[0.055] blur-[120px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Control-Display Telemetry Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-line-dark pb-4 font-mono text-[10px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-ivory/90">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span className="animate-signal-ring absolute inline-flex h-full w-full rounded-full bg-signal" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            <span>
              {snapshot.phase === "live"
                ? "Signal Live // In Progress"
                : snapshot.phase === "ended"
                ? "Signal Archive // Concluded"
                : "T-Minus // Signal Clock"}
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-muted">
            <span>IST (Asia/Kolkata)</span>
            <span className="tabular-nums text-amber/90">{snapshot.istClock}</span>
          </div>
        </motion.div>

        {/* Main Header + CTA */}
        <div className="mt-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-8"
          >
            <h2
              id="countdown-heading"
              className="font-display text-[clamp(2rem,4.6vw,3.9rem)] font-bold leading-[0.96] tracking-[-0.038em] text-ivory"
            >
              {snapshot.phase === "live" ? (
                <>
                  THE SIGNAL IS <span className="text-signal">LIVE.</span>
                </>
              ) : snapshot.phase === "ended" ? (
                <>
                  THE SIGNAL HAS <span className="text-amber">TRANSMITTED.</span>
                </>
              ) : (
                <>
                  THE FUTURE IS{" "}
                  <span className="text-signal">APPROACHING.</span>
                </>
              )}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory/70 sm:text-base">
              {snapshot.phase === "live"
                ? "Doors are open at Bangalore International Exhibition Centre (BIEC), Bengaluru. Join the room shaping what comes next."
                : snapshot.phase === "ended"
                ? "Thank you for joining THE NEXT SIGNAL (TS//27) in Bengaluru on 14–15 November 2027. Stay tuned for the next transmission."
                : "Two days. Infinite possibilities. One signal that changes everything."}
            </p>
          </motion.div>

          <div className="flex flex-col items-start gap-2 lg:col-span-4 lg:items-end">
            <p className="font-mono text-[10px] tracking-[0.18em] text-ivory/70 uppercase">
              {SUMMIT.datesUpper} · 09:00 IST
            </p>
            <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
              {SUMMIT.venueShort}
            </p>
          </div>
        </div>

        {/* Live Mission-Control Countdown Grid */}
        <div
          aria-live="off"
          role="timer"
          aria-label={
            snapshot.phase === "upcoming" && mounted
              ? `${snapshot.days} days, ${snapshot.hours} hours, ${snapshot.minutes} minutes, ${snapshot.seconds} seconds until THE NEXT SIGNAL`
              : "Event status countdown"
          }
          className="mt-10 border border-line-dark bg-obsidian/90"
        >
          {snapshot.phase === "upcoming" ? (
            <div className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] md:items-center">
              {units.map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  <div
                    className={`flex flex-col items-center justify-center border-line-dark px-4 py-7 text-center sm:py-9 lg:py-11 ${
                      idx === 0 || idx === 2 ? "border-r md:border-r-0" : ""
                    } ${idx < 2 ? "border-b md:border-b-0" : ""}`}
                  >
                    <span
                      className={`font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-bold leading-none tracking-[-0.045em] tabular-nums ${
                        unit.accent ? "text-signal" : "text-ivory"
                      }`}
                    >
                      {unit.value}
                    </span>
                    <span className="mt-3 font-mono text-[10px] tracking-[0.26em] text-muted uppercase">
                      {unit.label}
                    </span>
                  </div>

                  {idx < units.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden select-none font-mono text-3xl font-light text-signal/70 md:block lg:text-4xl"
                    >
                      :
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center sm:py-14">
              <p className="font-mono text-[11px] tracking-[0.28em] text-signal uppercase">
                {snapshot.phase === "live"
                  ? "● LIVE BROADCAST // BIEC, BENGALURU"
                  : "ARCHIVE // 14–15 NOVEMBER 2027"}
              </p>
              <p className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-ivory sm:text-4xl">
                {snapshot.phase === "live"
                  ? "THE NEXT SIGNAL is underway right now."
                  : "TS//27 has concluded — thank you, Bengaluru."}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Metadata Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
          <span>
            {SUMMIT.venueFull} · {SUMMIT.coordinates}
          </span>
          <button
            type="button"
            onClick={() => openRegister()}
            className="inline-flex cursor-pointer items-center gap-1.5 text-ivory/85 transition-colors hover:text-signal"
          >
            <span>Reserve your pass before doors open</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-signal" />
          </button>
        </div>
      </div>
    </section>
  );
}
