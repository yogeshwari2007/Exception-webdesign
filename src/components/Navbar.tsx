"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Menu, X, ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SUMMIT } from "@/data/summit";
import { useSummit } from "./SummitContext";
import { AmbientAudioControl } from "./AmbientAudioControl";

export function Navbar() {
  const { savedSessionIds, openMySignal, openRegister, openTerminal } = useSummit();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Transition navbar background on scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track active section for hairline nav highlight
  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.chapterId)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        } else if (window.scrollY < 400) {
          setActiveId("");
        }
      },
      {
        rootMargin: "-25% 0px -50% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const savedCount = savedSessionIds.length;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? "bg-obsidian/95 backdrop-blur-md border-b border-line-dark"
            : "bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-[74px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          {/* Left: Brand Mark */}
          <a
            href="#hero"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-3 focus-visible:outline-signal"
            aria-label="The Next Signal home"
          >
            <span className="font-display text-lg font-bold tracking-[-0.04em] text-ivory transition-colors group-hover:text-signal">
              {SUMMIT.brandMark}
            </span>
            <span className="hidden h-4 w-px bg-white/20 sm:inline-block" aria-hidden="true" />
            <span className="hidden font-mono text-[10px] tracking-[0.22em] text-ivory/65 uppercase sm:inline-block group-hover:text-ivory/90 transition-colors">
              {SUMMIT.name}
            </span>
          </a>

          {/* Center: Navigation Links */}
          <ul className="hidden items-center gap-5 lg:flex xl:gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.chapterId;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-2 font-mono text-[11px] tracking-[0.18em] whitespace-nowrap uppercase transition-colors ${
                      isActive ? "text-ivory" : "text-ivory/65 hover:text-ivory"
                    }`}
                  >
                    <span className="mr-1.5 text-[9px] text-signal/90">{link.index}</span>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-signal"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right: Ambient Audio + My Signal + Register CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            <AmbientAudioControl />

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openMySignal();
              }}
              aria-label={`Open My Signal planner, ${savedCount} saved session${savedCount === 1 ? "" : "s"}`}
              className="group relative flex items-center gap-2 border border-white/15 bg-white/[0.03] px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-ivory/85 uppercase transition-colors hover:border-signal/70 hover:text-ivory sm:px-3.5 cursor-pointer"
            >
              <Bookmark
                className={`h-3.5 w-3.5 transition-colors ${
                  savedCount > 0 ? "fill-signal text-signal" : "text-ivory/70 group-hover:text-signal"
                }`}
              />
              <span className="hidden sm:inline">My Signal</span>
              <span
                className={`inline-flex h-4 min-w-4 items-center justify-center px-1 font-mono text-[10px] font-medium transition-colors ${
                  savedCount > 0 ? "bg-signal text-obsidian" : "bg-white/10 text-ivory/75"
                }`}
              >
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openRegister();
              }}
              className="hidden items-center gap-1.5 bg-signal px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-all hover:bg-amber sm:inline-flex cursor-pointer"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-ivory transition-colors hover:border-signal lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 top-[74px] z-40 flex flex-col justify-between bg-obsidian px-6 py-8 lg:hidden overflow-y-auto"
          >
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-line-dark pb-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                <span>Index // TS27</span>
                <span>{SUMMIT.datesShort}</span>
              </div>

              <ul className="divide-y divide-line-dark">
                {NAV_LINKS.map((link, idx) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.32 }}
                  >
                    <a
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-baseline justify-between py-5 group"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-signal">{link.index}</span>
                        <span className="font-display text-3xl font-semibold tracking-[-0.03em] text-ivory group-hover:text-signal transition-colors">
                          {link.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                        {link.title}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-3 border-t border-line-dark pt-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openRegister();
                }}
                className="flex w-full items-center justify-center gap-2 bg-signal px-5 py-4 font-mono text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition-colors hover:bg-amber cursor-pointer"
              >
                <span>Register Now</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openTerminal();
                }}
                className="flex w-full items-center justify-center gap-2 border border-white/15 px-5 py-3.5 font-mono text-[11px] tracking-[0.18em] text-ivory/80 uppercase transition-colors hover:border-signal hover:text-ivory cursor-pointer"
              >
                <span>&gt;_ Open Signal Terminal</span>
              </button>

              <p className="pt-2 text-center font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                {SUMMIT.venueShort} · {SUMMIT.datesFull}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
