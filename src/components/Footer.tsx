"use client";

import React from "react";
import { ArrowUpRight, Terminal } from "lucide-react";
import { SUMMIT } from "@/data/summit";
import { useSummit } from "./SummitContext";

const DEMO_SOCIALS = [
  { label: "X / Twitter", handle: "@thenextsignal27" },
  { label: "LinkedIn", handle: "/company/the-next-signal" },
  { label: "Instagram", handle: "@ts27.bengaluru" },
  { label: "YouTube", handle: "@thenextsignal" },
];

export function Footer() {
  const { openRegister, openTerminal, openMySignal, pushToast } = useSummit();

  return (
    <footer
      id="footer"
      className="relative overflow-hidden border-t border-line-dark bg-obsidian pt-20 pb-24 text-ivory sm:pt-28 lg:pb-16"
    >
      <div
        aria-hidden="true"
        className="grid-hairline-dark pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Closing Manifesto Poster */}
        <div className="grid grid-cols-1 items-end gap-10 border-b border-line-dark pb-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-4 font-mono text-[10px] tracking-[0.26em] text-signal uppercase">
              06 / Sign Off · {SUMMIT.brandMark}
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5.8vw,5rem)] font-bold leading-[0.94] tracking-[-0.04em] text-ivory">
              THE FUTURE IS A DIRECTION.{" "}
              <span className="block text-ivory/50">
                NOT A DESTINATION<span className="text-signal">.</span>
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
            <button
              type="button"
              onClick={() => openRegister()}
              className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-signal px-6 py-4 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors hover:bg-amber sm:w-auto lg:min-w-[240px]"
            >
              <span>Register Now</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={openTerminal}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-white/20 px-6 py-3.5 font-mono text-[11px] tracking-[0.18em] text-ivory/85 uppercase transition-colors hover:border-signal hover:text-signal sm:w-auto lg:min-w-[240px]"
            >
              <Terminal className="h-3.5 w-3.5 text-signal" />
              <span>Launch Terminal</span>
            </button>
          </div>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-2 gap-10 border-b border-line-dark py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <p className="font-display text-2xl font-bold tracking-[-0.04em] text-ivory">
              {SUMMIT.brandMark}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.22em] text-ivory/65 uppercase">
              {SUMMIT.name}
            </p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/65">
              {SUMMIT.venueFull}
              <br />
              {SUMMIT.location}
            </p>
            <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-amber uppercase">
              {SUMMIT.datesFull}
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="mb-4 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              Navigate
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <a href="#hero" className="transition-colors hover:text-signal">
                  Home Sequence
                </a>
              </li>
              <li>
                <a href="#about" className="transition-colors hover:text-signal">
                  About
                </a>
              </li>
              <li>
                <a href="#speakers" className="transition-colors hover:text-signal">
                  Speakers
                </a>
              </li>
              <li>
                <a href="#agenda" className="transition-colors hover:text-signal">
                  Agenda
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="mb-4 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              Experience
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <a href="#tickets" className="transition-colors hover:text-signal">
                  Passes &amp; Pricing
                </a>
              </li>
              <li>
                <a href="#connect" className="transition-colors hover:text-signal">
                  The Signal Circle
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openMySignal}
                  className="cursor-pointer transition-colors hover:text-signal"
                >
                  My Signal Itinerary
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openTerminal}
                  className="cursor-pointer transition-colors hover:text-signal"
                >
                  Signal Terminal
                </button>
              </li>
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-3">
            <p className="mb-4 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              Social Channels (Demo)
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              {DEMO_SOCIALS.map((social) => (
                <li key={social.label}>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast(
                        `Demo channel: ${social.label} (${social.handle})`,
                        "info"
                      )
                    }
                    className="group inline-flex cursor-pointer items-center gap-2 transition-colors hover:text-signal"
                  >
                    <span>{social.label}</span>
                    <span className="font-mono text-[10px] text-muted transition-colors group-hover:text-amber">
                      {social.handle}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Oversized Subtle Wordmark + Legal Line */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <p
            aria-hidden="true"
            className="select-none font-display text-[clamp(3.2rem,11vw,8.8rem)] font-bold leading-[0.8] tracking-[-0.055em] text-ivory/[0.06]"
          >
            {SUMMIT.brandMark}
          </p>
          <div className="text-left font-mono text-[10px] tracking-[0.18em] text-muted uppercase sm:text-right">
            <p>{SUMMIT.copyright}</p>
            <p className="mt-1 text-ivory/45">
              Fictional summit concept · Frontend experience
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
