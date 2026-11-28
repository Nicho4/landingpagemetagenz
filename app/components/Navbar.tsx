"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useBackgroundMusic } from "./BackgroundMusicContext";

const VINYL_COLORS = {
  disc: "#1C1917",
  accent: "#D97757",
  light: "#FDFBF7",
};

const FLOATING_NOTES = [
  { glyph: "♪", left: "18%", delay: 0, driftX: -10, rotateEnd: -14 },
  { glyph: "♫", left: "54%", delay: 0.7, driftX: 8, rotateEnd: 12 },
];

const HINT_AUTO_HIDE_MS = 6000;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { isPlaying, toggle } = useBackgroundMusic();
  const isPlayingRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [showHint, setShowHint] = useState(false);
  const hasShownHintRef = useRef(false);

  useEffect(() => {
    if (!isPlaying || hasShownHintRef.current) return;
    hasShownHintRef.current = true;
    setShowHint(true);
  }, [isPlaying]);

  // Separate timer effect so duck/unduck changes to isPlaying do not cancel auto-hide.
  useEffect(() => {
    if (!showHint) return;
    const timer = setTimeout(() => setShowHint(false), HINT_AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [showHint]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Accumulate rotation in rAF so pausing freezes the disc at its current angle.
  const discRotation = useMotionValue(0);
  useAnimationFrame((_, delta) => {
    if (!isPlayingRef.current || prefersReducedMotion) return;
    discRotation.set(discRotation.get() + (delta / 2400) * 360);
  });

  const handleToggleClick = () => {
    toggle();
    setShowHint(false);
  };

  return (
    <motion.header
      initial={prefersReducedMotion ? false : { y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 w-full z-50 transition-colors duration-300 ${
        scrolled
          ? "bg-[#FDFBF7]/95 backdrop-blur-sm border-b border-[#E2D7C6] shadow-xs"
          : "bg-gradient-to-b from-[#140E0A]/75 to-transparent"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 h-16 md:h-[72px] flex items-center justify-between gap-4">
        <motion.a
          href="#hero"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          className={`font-heading text-2xl font-bold tracking-tight inline-flex items-center min-h-11 px-1 transition-colors ${
            scrolled ? "text-[#1C1917]" : "text-[#FDFBF7]"
          }`}
        >
          Meta
          <span className={scrolled ? "text-[#A84B2E]" : "text-[#E89B7E]"}>
            Genz.
          </span>
        </motion.a>

        <div className="relative">
          <motion.button
            type="button"
            data-music-toggle=""
            onClick={handleToggleClick}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "Matikan musik latar" : "Nyalakan musik latar"}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className={`peer relative flex items-center justify-center w-11 h-11 rounded-full border transition-colors ${
              scrolled
                ? "border-[#6B6055]/45 bg-white hover:bg-[#F6F0E6] active:bg-[#EAE0D0]"
                : "border-white/50 bg-[#140E0A]/55 hover:bg-[#140E0A]/80 active:bg-[#140E0A]"
            }`}
          >
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <motion.g style={{ rotate: discRotation }}>
                <circle cx="20" cy="20" r="15" fill={VINYL_COLORS.disc} />
                <circle cx="20" cy="20" r="11.5" fill="none" stroke={VINYL_COLORS.light} strokeOpacity="0.22" />
                <circle cx="20" cy="20" r="8.5" fill="none" stroke={VINYL_COLORS.light} strokeOpacity="0.22" />
                <circle cx="20" cy="20" r="5.5" fill={VINYL_COLORS.accent} />
                <circle cx="20" cy="20" r="1.4" fill={VINYL_COLORS.light} />
              </motion.g>

              <g
                style={{
                  transformOrigin: "33px 7px",
                  transform: `rotate(${isPlaying ? 6 : -24}deg)`,
                  transition: prefersReducedMotion
                    ? undefined
                    : "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <circle cx="33" cy="7" r="2.1" fill={scrolled ? VINYL_COLORS.disc : VINYL_COLORS.light} />
                <line
                  x1="33"
                  y1="7"
                  x2="19"
                  y2="19"
                  stroke={scrolled ? VINYL_COLORS.disc : VINYL_COLORS.light}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="19" cy="19" r="1.6" fill={VINYL_COLORS.accent} />
              </g>
            </svg>

            {/* Show rising musical notes only while background audio is actively playing. */}
            <AnimatePresence>
              {isPlaying && !prefersReducedMotion && (
                <motion.div
                  key="playing-notes"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  {FLOATING_NOTES.map((note) => (
                    <motion.span
                      key={note.glyph}
                      className="absolute text-[11px] font-bold select-none"
                      style={{ left: note.left, top: "2px", color: VINYL_COLORS.accent }}
                      animate={{
                        y: [0, -16, -32],
                        x: [0, note.driftX * 0.5, note.driftX],
                        opacity: [0, 1, 0],
                        rotate: [0, note.rotateEnd],
                      }}
                      transition={{
                        duration: 2.1,
                        repeat: Infinity,
                        repeatDelay: 1.1,
                        delay: note.delay,
                        ease: "easeOut",
                      }}
                    >
                      {note.glyph}
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          <span
            role="presentation"
            aria-hidden="true"
            className={`pointer-events-none absolute right-0 top-full z-10 mt-2.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium shadow-md transition-opacity duration-200 ${
              showHint
                ? "opacity-100"
                : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100"
            }`}
            style={{ backgroundColor: VINYL_COLORS.disc, color: VINYL_COLORS.light }}
          >
            {isPlaying ? "Matikan musik latar" : "Nyalakan musik latar"}
          </span>
        </div>
      </div>

      {/* Live reading progress indicator synced with page scroll */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="h-[2px] w-full bg-gradient-to-r from-[#D97757] via-[#A84B2E] to-[#8E3D24] origin-left"
        />
      )}
    </motion.header>
  );
}
