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

    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll"];

    const tryStartOnFirstInteraction = (event: Event) => {
      // Skip if the first interaction hit the toggle button so its own onClick handles playback.
      if ((event.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) {
        return;
      }

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          events.forEach((e) => window.removeEventListener(e, tryStartOnFirstInteraction));
        })
        .catch(() => {
          setIsPlaying(false);
        });
    };

    events.forEach((e) => window.addEventListener(e, tryStartOnFirstInteraction, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, tryStartOnFirstInteraction));
    };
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
