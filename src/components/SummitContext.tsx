"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ALL_SESSIONS } from "@/data/agenda";
import type { TicketId } from "@/data/tickets";

const STORAGE_KEY = "ts27-my-signal-sessions";

interface ToastMessage {
  id: number;
  text: string;
  tone: "saved" | "removed" | "info";
}

interface SummitContextValue {
  // Personal itinerary (My Signal)
  savedSessionIds: string[];
  isSessionSaved: (id: string) => boolean;
  toggleSession: (id: string) => void;
  addSession: (id: string) => void;
  removeSession: (id: string) => void;
  clearSavedSessions: () => void;

  // Tickets & registration modal
  selectedTicket: TicketId;
  setSelectedTicket: (ticket: TicketId) => void;
  isRegisterOpen: boolean;
  openRegister: (ticket?: TicketId) => void;
  closeRegister: () => void;

  // My Signal panel
  isMySignalOpen: boolean;
  openMySignal: () => void;
  closeMySignal: () => void;

  // Signal Terminal overlay
  isTerminalOpen: boolean;
  openTerminal: () => void;
  closeTerminal: () => void;
  toggleTerminal: () => void;

  // Cross-section agenda session focus (e.g. from Personalise Your Signal)
  focusedAgendaRequest: { sessionId: string; token: number } | null;
  focusAgendaSession: (sessionId: string) => void;

  // Toasts
  toasts: ToastMessage[];
  dismissToast: (id: number) => void;
  pushToast: (text: string, tone?: ToastMessage["tone"]) => void;
}

const SummitContext = createContext<SummitContextValue | null>(null);

const VALID_SESSION_IDS = new Set(ALL_SESSIONS.map((s) => s.id));

export function SummitProvider({ children }: { children: React.ReactNode }) {
  const [savedSessionIds, setSavedSessionIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState<TicketId>("standard");
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isMySignalOpen, setIsMySignalOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [focusedAgendaRequest, setFocusedAgendaRequest] = useState<{
    sessionId: string;
    token: number;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Safely read persisted itinerary from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (id): id is string => typeof id === "string" && VALID_SESSION_IDS.has(id)
          );
          setSavedSessionIds(Array.from(new Set(valid)));
        }
      }
    } catch {
      // localStorage may be unavailable in restricted browsing modes
    } finally {
      setHydrated(true);
    }
  }, []);

  // Safely persist whenever savedSessionIds changes post-hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSessionIds));
    } catch {
      // Ignore quota / privacy errors cleanly
    }
  }, [savedSessionIds, hydrated]);

  const pushToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isSessionSaved = useCallback(
    (id: string) => savedSessionIds.includes(id),
    [savedSessionIds]
  );

  const addSession = useCallback(
    (id: string) => {
      if (!VALID_SESSION_IDS.has(id)) return;
      const session = ALL_SESSIONS.find((s) => s.id === id);
      setSavedSessionIds((prev) => {
        if (prev.includes(id)) {
          pushToast(
            session ? `Already in My Signal: ${session.title}` : "Already saved in My Signal.",
            "info"
          );
          return prev;
        }
        pushToast(
          session ? `Added to My Signal — ${session.title}` : "Added to My Signal.",
          "saved"
        );
        return [...prev, id];
      });
    },
    [pushToast]
  );

  const removeSession = useCallback(
    (id: string) => {
      const session = ALL_SESSIONS.find((s) => s.id === id);
      setSavedSessionIds((prev) => {
        if (!prev.includes(id)) return prev;
        pushToast(
          session ? `Removed from My Signal — ${session.title}` : "Removed from My Signal.",
          "removed"
        );
        return prev.filter((item) => item !== id);
      });
    },
    [pushToast]
  );

  const toggleSession = useCallback(
    (id: string) => {
      if (savedSessionIds.includes(id)) {
        removeSession(id);
      } else {
        addSession(id);
      }
    },
    [savedSessionIds, addSession, removeSession]
  );

  const clearSavedSessions = useCallback(() => {
    setSavedSessionIds([]);
    pushToast("Cleared My Signal itinerary.", "removed");
  }, [pushToast]);

  const openRegister = useCallback((ticket?: TicketId) => {
    if (ticket) setSelectedTicket(ticket);
    setIsMySignalOpen(false);
    setIsTerminalOpen(false);
    setIsRegisterOpen(true);
  }, []);

  const closeRegister = useCallback(() => setIsRegisterOpen(false), []);

  const openMySignal = useCallback(() => {
    setIsRegisterOpen(false);
    setIsTerminalOpen(false);
    setIsMySignalOpen(true);
  }, []);

  const closeMySignal = useCallback(() => setIsMySignalOpen(false), []);

  const openTerminal = useCallback(() => {
    setIsRegisterOpen(false);
    setIsMySignalOpen(false);
    setIsTerminalOpen(true);
  }, []);

  const closeTerminal = useCallback(() => setIsTerminalOpen(false), []);

  const toggleTerminal = useCallback(() => {
    setIsRegisterOpen(false);
    setIsMySignalOpen(false);
    setIsTerminalOpen((prev) => !prev);
  }, []);

  const focusAgendaSession = useCallback((sessionId: string) => {
    if (!VALID_SESSION_IDS.has(sessionId)) return;
    setFocusedAgendaRequest({ sessionId, token: Date.now() });
  }, []);

  // Global ESC key handler for active overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsRegisterOpen(false);
        setIsMySignalOpen(false);
        setIsTerminalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo<SummitContextValue>(
    () => ({
      savedSessionIds,
      isSessionSaved,
      toggleSession,
      addSession,
      removeSession,
      clearSavedSessions,
      selectedTicket,
      setSelectedTicket,
      isRegisterOpen,
      openRegister,
      closeRegister,
      isMySignalOpen,
      openMySignal,
      closeMySignal,
      isTerminalOpen,
      openTerminal,
      closeTerminal,
      toggleTerminal,
      focusedAgendaRequest,
      focusAgendaSession,
      toasts,
      dismissToast,
      pushToast,
    }),
    [
      savedSessionIds,
      isSessionSaved,
      toggleSession,
      addSession,
      removeSession,
      clearSavedSessions,
      selectedTicket,
      isRegisterOpen,
      openRegister,
      closeRegister,
      isMySignalOpen,
      openMySignal,
      closeMySignal,
      isTerminalOpen,
      openTerminal,
      closeTerminal,
      toggleTerminal,
      focusedAgendaRequest,
      focusAgendaSession,
      toasts,
      dismissToast,
      pushToast,
    ]
  );

  return <SummitContext.Provider value={value}>{children}</SummitContext.Provider>;
}

export function useSummit() {
  const ctx = useContext(SummitContext);
  if (!ctx) {
    throw new Error("useSummit must be used within SummitProvider");
  }
  return ctx;
}
