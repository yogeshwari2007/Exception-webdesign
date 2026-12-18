"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AMBIENT_AUDIO_CONFIG } from "@/data/audio";
import { useSummit } from "./SummitContext";

const VOLUME_STORAGE_KEY = "ts27-ambient-volume";
const PREF_STORAGE_KEY = "ts27-ambient-pref";

export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "unavailable" | "blocked";

interface AmbientAudioContextValue {
  isPlaying: boolean;
  status: AudioStatus;
  volume: number;
  statusMessage: string | null;
  togglePlayback: () => void;
  setVolume: (next: number) => void;
  assetPath: string;
}

const AmbientAudioContext = createContext<AmbientAudioContextValue | null>(null);

/**
 * Persistent singleton ambient audio controller.
 * - Mounted at layout root so playback never restarts across section navigation/re-renders.
 * - Always starts OFF / muted by default; never autoplays.
 * - Uses `preload="none"` so a missing audio file never triggers 404 console spam on load.
 * - Smooth requestAnimationFrame volume fade-in / fade-out.
 */
export function AmbientAudioProvider({ children }: { children: React.ReactNode }) {
  const { pushToast } = useSummit();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const volumeRef = useRef<number>(AMBIENT_AUDIO_CONFIG.defaultVolume);
  const errorNotifiedRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [volume, setVolumeState] = useState<number>(AMBIENT_AUDIO_CONFIG.defaultVolume);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Restore saved volume preference safely (never autoplays even if previously ON)
  useEffect(() => {
    try {
      const savedVol = window.localStorage.getItem(VOLUME_STORAGE_KEY);
      if (savedVol !== null) {
        const parsed = Number.parseFloat(savedVol);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          volumeRef.current = parsed;
          setVolumeState(parsed);
        }
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolume = useCallback(
    (audio: HTMLAudioElement, from: number, to: number, durationMs: number, onDone?: () => void) => {
      cancelFade();
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = 1 - Math.pow(1 - progress, 2);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  // Lazily create a single shared HTMLAudioElement on first user activation
  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;

    const audio = new Audio();
    audio.src = AMBIENT_AUDIO_CONFIG.src;
    audio.loop = AMBIENT_AUDIO_CONFIG.loop;
    audio.preload = "none";
    audio.volume = 0;

    audio.addEventListener("error", () => {
      cancelFade();
      setIsPlaying(false);
      setStatus("unavailable");
      const msg = `No audio file found at ${AMBIENT_AUDIO_CONFIG.displayPath}.`;
      setStatusMessage(msg);
      if (!errorNotifiedRef.current) {
        errorNotifiedRef.current = true;
        pushToast(
          `Ambient audio unavailable — place a track at ${AMBIENT_AUDIO_CONFIG.displayPath}`,
          "info"
        );
      }
    });

    audio.addEventListener("pause", () => {
      if (!audio.ended) {
        setIsPlaying(false);
      }
    });

    audioRef.current = audio;
    return audio;
  }, [cancelFade, pushToast]);

  // Clean up on root unmount
  useEffect(() => {
    return () => {
      cancelFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, [cancelFade]);

  const setVolume = useCallback((nextRaw: number) => {
    const next = Math.max(0, Math.min(1, nextRaw));
    volumeRef.current = next;
    setVolumeState(next);

    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }

    const audio = audioRef.current;
    if (audio && !audio.paused) {
      cancelFade();
      audio.volume = next;
    }
  }, [cancelFade]);

  const togglePlayback = useCallback(() => {
    const audio = ensureAudioElement();

    if (isPlaying && !audio.paused) {
      try {
        window.localStorage.setItem(PREF_STORAGE_KEY, "off");
      } catch {
        // Ignore
      }
      setStatus("paused");
      fadeVolume(
        audio,
        audio.volume,
        0,
        AMBIENT_AUDIO_CONFIG.fadeOutMs,
        () => {
          audio.pause();
          setIsPlaying(false);
        }
      );
      return;
    }

    setStatus("loading");
    setStatusMessage(null);
    errorNotifiedRef.current = false;
    audio.volume = 0;

    // Reload only if a prior load failed so replacing the file works without refresh issues
    if (audio.error) {
      audio.src = AMBIENT_AUDIO_CONFIG.src;
      audio.load();
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setStatus("playing");
          setStatusMessage(null);
          try {
            window.localStorage.setItem(PREF_STORAGE_KEY, "on");
          } catch {
            // Ignore
          }
          fadeVolume(audio, 0, volumeRef.current, AMBIENT_AUDIO_CONFIG.fadeInMs);
        })
        .catch((err: unknown) => {
          cancelFade();
          setIsPlaying(false);
          const name = err instanceof DOMException ? err.name : "";
          if (name === "NotAllowedError") {
            setStatus("blocked");
            setStatusMessage("Playback blocked by browser settings.");
          } else {
            setStatus("unavailable");
            setStatusMessage(
              `No audio file found at ${AMBIENT_AUDIO_CONFIG.displayPath}.`
            );
            if (!errorNotifiedRef.current) {
              errorNotifiedRef.current = true;
              pushToast(
                `Ambient audio unavailable — add ${AMBIENT_AUDIO_CONFIG.displayPath} to enable sound.`,
                "info"
              );
            }
          }
        });
    }
  }, [cancelFade, ensureAudioElement, fadeVolume, isPlaying, pushToast]);

  const value = useMemo<AmbientAudioContextValue>(
    () => ({
      isPlaying,
      status,
      volume,
      statusMessage,
      togglePlayback,
      setVolume,
      assetPath: AMBIENT_AUDIO_CONFIG.displayPath,
    }),
    [isPlaying, status, volume, statusMessage, togglePlayback, setVolume]
  );

  return (
    <AmbientAudioContext.Provider value={value}>
      {children}
    </AmbientAudioContext.Provider>
  );
}

export function useAmbientAudio() {
  const ctx = useContext(AmbientAudioContext);
  if (!ctx) {
    throw new Error("useAmbientAudio must be used within AmbientAudioProvider");
  }
  return ctx;
}
