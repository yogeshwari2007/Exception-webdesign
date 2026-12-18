"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Terminal, X, CornerDownLeft } from "lucide-react";
import {
  TERMINAL_CHIPS,
  TERMINAL_WELCOME,
  evaluateTerminalInput,
  type TerminalCommandResult,
} from "@/data/terminal";
import { useSummit } from "./SummitContext";

interface LogEntry {
  id: number;
  kind: "system" | "user" | "response";
  lines: string[];
  accent?: TerminalCommandResult["accent"];
}

function makeWelcomeEntry(): LogEntry {
  return {
    id: 1,
    kind: "system",
    lines: TERMINAL_WELCOME,
    accent: "amber",
  };
}

export function SignalTerminal() {
  const {
    isTerminalOpen,
    toggleTerminal,
    closeTerminal,
    openRegister,
    openMySignal,
  } = useSummit();

  const [entries, setEntries] = useState<LogEntry[]>([makeWelcomeEntry()]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isTerminalOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
  }, [isTerminalOpen]);

  // Auto-scroll output to latest line
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries, isTerminalOpen]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = evaluateTerminalInput(trimmed);
    setHistory((prev) => [trimmed, ...prev.slice(0, 20)]);
    setHistoryIdx(-1);
    setInput("");

    if (result.action === "clear") {
      setEntries([makeWelcomeEntry()]);
      return;
    }

    const now = Date.now();
    setEntries((prev) => [
      ...prev,
      { id: now, kind: "user", lines: [trimmed] },
      { id: now + 1, kind: "response", lines: result.lines, accent: result.accent },
    ]);

    if (result.action === "open-register") {
      window.setTimeout(() => openRegister(), 450);
    } else if (result.action === "open-my-signal") {
      window.setTimeout(() => openMySignal(), 450);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setInput(history[next] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
        return;
      }
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setInput(history[next] ?? "");
    }
  };

  return (
    <>
      {/* Floating Signal Terminal Trigger Button */}
      <button
        type="button"
        onClick={toggleTerminal}
        aria-expanded={isTerminalOpen}
        aria-controls="signal-terminal-panel"
        aria-label={isTerminalOpen ? "Close Signal Terminal" : "Open Signal Terminal"}
        className="group fixed right-5 bottom-5 z-50 flex cursor-pointer items-center gap-2.5 border border-white/20 bg-obsidian/92 px-3.5 py-2.5 font-mono text-[10px] font-medium tracking-[0.18em] text-ivory uppercase shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:border-signal hover:text-signal sm:right-6 sm:bottom-6 sm:px-4"
      >
        <span className="relative flex h-2 w-2 items-center justify-center">
          <span className="animate-signal-ring absolute inline-flex h-full w-full rounded-full bg-signal" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
        </span>
        <Terminal className="h-3.5 w-3.5 text-signal" />
        <span className="hidden sm:inline">Signal Terminal</span>
        <span className="sm:hidden">&gt;_</span>
      </button>

      {/* Terminal Panel / Overlay */}
      <AnimatePresence>
        {isTerminalOpen && (
          <div
            className="fixed inset-0 z-[72] flex items-end justify-end p-0 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Signal Terminal interactive summit guide"
          >
            {/* Mobile subtle backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeTerminal}
              className="absolute inset-0 bg-obsidian/65 backdrop-blur-[2px] sm:bg-obsidian/45"
            />

            <motion.div
              id="signal-terminal-panel"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-[78svh] w-full flex-col border border-signal/40 bg-obsidian text-ivory shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:mb-14 sm:h-[520px] sm:max-w-[560px]"
            >
              {/* Refined Terminal Chrome */}
              <div className="flex items-center justify-between border-b border-line-dark bg-charcoal px-4 py-3">
                <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase">
                  <span className="h-2 w-2 rounded-full bg-signal" />
                  <span className="text-ivory">Signal Terminal</span>
                  <span className="hidden text-muted sm:inline">// TS27 Guide</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => runCommand("clear")}
                    className="cursor-pointer font-mono text-[9px] tracking-[0.16em] text-muted uppercase transition-colors hover:text-ivory"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={closeTerminal}
                    aria-label="Close terminal"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 text-ivory/75 transition-colors hover:border-signal hover:text-ivory"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Command Chips */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.08] bg-obsidian px-4 py-2.5">
                <span className="mr-1 shrink-0 font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                  Quick:
                </span>
                {TERMINAL_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => runCommand(chip)}
                    className="shrink-0 cursor-pointer border border-white/12 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-ivory/80 transition-colors hover:border-signal hover:bg-signal/15 hover:text-signal"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Output Feed */}
              <div
                onClick={() => inputRef.current?.focus()}
                className="flex-1 overflow-y-auto px-4 py-4 font-mono text-[12px] leading-[1.65]"
              >
                <div className="space-y-4">
                  {entries.map((entry) => (
                    <div key={entry.id}>
                      {entry.kind === "user" ? (
                        <p className="flex items-start gap-2 text-ivory">
                          <span className="shrink-0 text-signal">&gt;</span>
                          <span className="break-words">{entry.lines[0]}</span>
                        </p>
                      ) : (
                        <div
                          className={`whitespace-pre-wrap break-words border-l-2 pl-3 ${
                            entry.accent === "orange"
                              ? "border-signal text-ivory/90"
                              : entry.accent === "amber"
                              ? "border-amber text-amber/95"
                              : entry.accent === "error"
                              ? "border-signal/60 text-signal"
                              : "border-white/20 text-ivory/80"
                          }`}
                        >
                          {entry.lines.join("\n")}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={scrollEndRef} />
                </div>
              </div>

              {/* Command Input Line with Blinking Cursor */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-line-dark bg-charcoal px-4 py-3"
              >
                <span className="font-mono text-xs text-signal" aria-hidden="true">
                  TS27&gt;
                </span>
                <div className="relative flex flex-1 items-center">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a command or ask a question..."
                    aria-label="Terminal command input"
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full bg-transparent pr-4 font-mono text-xs text-ivory placeholder:text-muted/70 focus:outline-none"
                  />
                  {!input && (
                    <span
                      aria-hidden="true"
                      className="animate-cursor-blink pointer-events-none absolute left-0 h-3.5 w-[7px] bg-signal"
                    />
                  )}
                </div>
                <button
                  type="submit"
                  aria-label="Send terminal command"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center bg-signal text-obsidian transition-colors hover:bg-amber"
                >
                  <CornerDownLeft className="h-3.5 w-3.5" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
