"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

const AUDIO_CONFIG = {
  src: "/audio/kau123.mp3",
  volume: 0.5,
};

interface BackgroundMusicContextValue {
  isPlaying: boolean;
  toggle: () => void;
  duck: () => void;
  unduck: () => void;
}

const BackgroundMusicContext = createContext<BackgroundMusicContextValue | null>(null);

export function BackgroundMusicProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const isPlayingRef = useRef(false);
  const wasPlayingBeforeDuckRef = useRef(false);
  const duckCountRef = useRef(0);
  const manualControlRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = AUDIO_CONFIG.volume;
    }
  }, []);

  const play = useCallback(() => {
    if (isAdminRoute) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [isAdminRoute]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    manualControlRef.current = true;
    if (isPlayingRef.current) {
      pause();
    } else {
      play();
    }
  }, [play, pause]);

  const duck = useCallback(() => {
    duckCountRef.current += 1;
    if (duckCountRef.current === 1) {
      wasPlayingBeforeDuckRef.current = isPlayingRef.current;
      if (isPlayingRef.current) pause();
    }
  }, [pause]);

  const unduck = useCallback(() => {
    duckCountRef.current = Math.max(0, duckCountRef.current - 1);
    if (duckCountRef.current === 0 && wasPlayingBeforeDuckRef.current) {
      play();
    }
  }, [play]);

  useEffect(() => {
    if (isAdminRoute) {
      audioRef.current?.pause();
    }
  }, [isAdminRoute]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || isAdminRoute) return;

    let disposed = false;
    let attempting = false;
    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "touchend",
      "click",
      "keydown",
      "scroll",
    ];

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      events.forEach((e) => window.removeEventListener(e, tryStartOnFirstInteraction));
    };

    const tryStartOnFirstInteraction = (event: Event) => {
      if (disposed || manualControlRef.current || attempting || !audio.paused || isPlayingRef.current) {
        if (manualControlRef.current || !audio.paused || isPlayingRef.current) cleanup();
        return;
      }

      // On touchscreens, pointerdown starts before scroll/tap disambiguation; let touchend/click unlock audio cleanly.
      if (event.type === "pointerdown" && (event as PointerEvent).pointerType === "touch") {
        return;
      }

      // Skip if the interaction hit the toggle button so its own onClick handles playback.
      if ((event.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) {
        return;
      }

      const isScrollEvent = event.type === "scroll";
      if (isScrollEvent && window.scrollY < 24) {
        return;
      }

      attempting = true;

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          cleanup();
        })
        .catch(() => {
          setIsPlaying(false);
          // Detach scroll after one rejected attempt so continuous swiping never spams play().
          if (isScrollEvent) {
            window.removeEventListener("scroll", tryStartOnFirstInteraction);
          }
        })
        .finally(() => {
          attempting = false;
        });
    };

    events.forEach((e) => window.addEventListener(e, tryStartOnFirstInteraction, { passive: true }));
    return cleanup;
  }, [isAdminRoute]);

  return (
    <BackgroundMusicContext.Provider value={{ isPlaying, toggle, duck, unduck }}>
      <audio
        ref={audioRef}
        src={AUDIO_CONFIG.src}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {children}
    </BackgroundMusicContext.Provider>
  );
}

export function useBackgroundMusic() {
  const ctx = useContext(BackgroundMusicContext);
  if (!ctx) {
    throw new Error("useBackgroundMusic harus dipakai di dalam BackgroundMusicProvider");
  }
  return ctx;
}
