"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { TICKET_LIST, TICKET_TIERS, type TicketId } from "@/data/tickets";
import { SUMMIT } from "@/data/summit";
import { useSummit } from "./SummitContext";

const COMPARISON_ROWS = [
  { label: "Summit Days", key: "days" },
  { label: "Hall Seating", key: "seating" },
  { label: "Lounge Access", key: "lounge" },
  { label: "Speaker Meet & Greet", key: "meetAndGreet" },
  { label: "Merchandise", key: "merchandise" },
  { label: "Check-In Desk", key: "checkIn" },
] as const;

export function TicketSection() {
  const { selectedTicket, setSelectedTicket, openRegister } = useSummit();
  const activeTier = TICKET_TIERS[selectedTicket];
  const isVip = selectedTicket === "vip";

  return (
    <section
      id="tickets"
      aria-labelledby="tickets-heading"
      className="relative overflow-hidden bg-obsidian py-24 text-ivory sm:py-32 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="grid-hairline-dark pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-1/2 h-[600px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[160px] transition-colors duration-700 ${
          isVip ? "bg-amber/[0.08]" : "bg-signal/[0.06]"
        }`}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Top Section Header Rail */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-4 pb-10 font-mono text-[11px] tracking-[0.22em] uppercase"
        >
          <span className="inline-flex items-center gap-2.5 text-ivory">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>04 / THE PASSES</span>
          </span>
          <span className="text-muted">All prices in Indian Rupees (INR)</span>
        </motion.div>

        {/* Heading & Toggle Bar */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:mb-16 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
          >
            <h2
              id="tickets-heading"
              className="font-display text-[clamp(2.5rem,6vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.04em] text-ivory"
            >
              <span className="block">YOUR PLACE IN</span>
              <span className="block">
                WHAT&apos;S <span className="text-signal">NEXT.</span>
              </span>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ivory/70">
              Choose the access that matches how you want to experience the summit.
            </p>
          </motion.div>

          {/* Interactive Pass Toggle */}
          <div className="flex flex-col items-start gap-2.5 lg:items-end">
            <span className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              Select Pass Tier
            </span>
            <div
              role="radiogroup"
              aria-label="Select summit pass tier"
              className="relative inline-grid grid-cols-2 border border-white/15 bg-charcoal p-1"
            >
              {TICKET_LIST.map((tier) => {
                const active = selectedTicket === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedTicket(tier.id as TicketId)}
                    className={`relative cursor-pointer px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors sm:px-7 ${
                      active ? "text-obsidian" : "text-ivory/70 hover:text-ivory"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ticket-toggle-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className={`absolute inset-0 ${
                          tier.id === "vip" ? "bg-amber" : "bg-signal"
                        }`}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2 whitespace-nowrap">
                      {tier.id === "vip" && <Sparkles className="h-3.5 w-3.5" />}
                      <span>{tier.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Physical-Credential Inspired Interactive Pass Card */}
        <div
          className={`relative border bg-charcoal transition-colors duration-500 ${
            isVip ? "border-amber/55" : "border-white/15"
          }`}
        >
          {/* Decorative ticket notches */}
          <span aria-hidden="true" className="ticket-notch-left hidden md:block" />
          <span aria-hidden="true" className="ticket-notch-right hidden md:block" />

          <div className="grid grid-cols-1 divide-y divide-line-dark lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left stub: Tier Identity & Animated Price */}
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                  <span className={isVip ? "text-amber" : "text-signal"}>
                    {activeTier.code}
                  </span>
                  <span className="border border-white/15 px-2 py-0.5 text-ivory/75">
                    {activeTier.badge}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTier.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h3 className="mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-ivory sm:text-4xl">
                      {activeTier.name}
                    </h3>
                    <div className="mt-5 flex items-baseline gap-3">
                      <span
                        className={`font-display text-6xl font-bold leading-none tracking-[-0.045em] tabular-nums sm:text-7xl ${
                          isVip ? "text-amber" : "text-ivory"
                        }`}
                      >
                        {activeTier.priceFormatted}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                        / person · Demo
                      </span>
                    </div>
                    <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/70">
                      {activeTier.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Credential barcode & seating metadata */}
              <div className="mt-8 border-t border-dashed border-white/15 pt-5">
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  <span>{activeTier.seatZone}</span>
                  <span>{SUMMIT.datesShort}</span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-4 flex h-7 items-stretch gap-[3px] opacity-55"
                >
                  {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2, 1].map(
                    (w, i) => (
                      <span
                        key={i}
                        className={`block ${
                          isVip && i % 5 === 0 ? "bg-amber" : "bg-ivory"
                        }`}
                        style={{ flexGrow: w }}
                      />
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Right body: Included Benefits & Register Action */}
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between border-b border-line-dark pb-4 font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                  <span>Included Entitlements</span>
                  <span>{activeTier.benefits.length} Items</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.ul
                    key={activeTier.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    {activeTier.benefits.map((benefit, idx) => (
                      <motion.li
                        key={benefit}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04, duration: 0.24 }}
                        className="flex items-start gap-3 border-b border-white/[0.06] pb-3.5 text-sm leading-snug text-ivory/85"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
                            isVip ? "bg-amber/20 text-amber" : "bg-signal/20 text-signal"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{benefit}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </AnimatePresence>
              </div>

              <div className="mt-10 flex flex-col gap-4 border-t border-line-dark pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                  {SUMMIT.venueShort} · Instant demo pass preview
                </p>

                <button
                  type="button"
                  onClick={() => openRegister(activeTier.id)}
                  className={`group inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-4 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors ${
                    isVip
                      ? "bg-amber hover:bg-ivory"
                      : "bg-signal hover:bg-amber"
                  }`}
                >
                  <span>{activeTier.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Side-by-Side Comparison Ledger */}
        <div className="mt-10 overflow-x-auto border border-line-dark bg-obsidian/70">
          <table className="w-full min-w-[540px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line-dark font-mono text-[10px] tracking-[0.2em] uppercase">
                <th className="px-5 py-4 font-medium text-muted">Access Matrix</th>
                <th
                  className={`px-5 py-4 font-semibold transition-colors ${
                    selectedTicket === "standard"
                      ? "bg-signal/12 text-signal"
                      : "text-ivory/65"
                  }`}
                >
                  Standard · ₹2,499
                </th>
                <th
                  className={`px-5 py-4 font-semibold transition-colors ${
                    selectedTicket === "vip"
                      ? "bg-amber/12 text-amber"
                      : "text-ivory/65"
                  }`}
                >
                  VIP · ₹6,999
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="px-5 py-3.5 font-mono text-[11px] tracking-[0.08em] text-ivory/65 uppercase">
                    {row.label}
                  </td>
                  <td
                    className={`px-5 py-3.5 transition-colors ${
                      selectedTicket === "standard"
                        ? "bg-signal/[0.05] text-ivory"
                        : "text-ivory/60"
                    }`}
                  >
                    {TICKET_TIERS.standard.accessSummary[row.key]}
                  </td>
                  <td
                    className={`px-5 py-3.5 transition-colors ${
                      selectedTicket === "vip"
                        ? "bg-amber/[0.05] text-ivory font-medium"
                        : "text-ivory/60"
                    }`}
                  >
                    {TICKET_TIERS.vip.accessSummary[row.key]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
