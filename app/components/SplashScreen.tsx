"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { InkCrossEmblem } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

// Persist per browser tab session so returning within the same tab skips the splash.
const SPLASH_SEEN_KEY = "metagenz-splash-seen";

export function SplashScreen() {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const markSeen = useCallback(() => {
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // Ignore storage errors in restricted private browsing modes.
    }
  }, []);

  const handleSkip = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    setStep(2);

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const exitDuration = reduced ? 120 : 900;

    const tDone = setTimeout(() => {
      setStep(3);
      markSeen();
    }, exitDuration);

    timersRef.current = [tDone];
  }, [markSeen]);

  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      let active = true;
      Promise.resolve().then(() => {
        if (active) setStep(3);
      });
      return () => {
        active = false;
      };
    }

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showDelay = reduced ? 50 : 350;
    const exitStart = reduced ? 3200 : 6000;
    const removeAt = reduced ? 3350 : 6950;

    const t1 = setTimeout(() => setStep(1), showDelay);
    const t2 = setTimeout(() => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      setStep(2);
    }, exitStart);
    const t3 = setTimeout(() => {
      setStep(3);
      markSeen();
    }, removeAt);

    timersRef.current = [t1, t2, t3];

    return () => {
      timersRef.current.forEach(clearTimeout);
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [markSeen]);

  useEffect(() => {
    if (step === 3) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, handleSkip]);

  if (step === 3) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Ayat pembuka MetaGenz"
      initial={{ y: 0, opacity: 1 }}
      animate={
        prefersReducedMotion
          ? { opacity: step === 2 ? 0 : 1 }
          : { y: step === 2 ? "-100%" : 0 }
      }
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.9, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[100] flex items-center justify-center px-6 sm:px-8 overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 85% 75% at 50% 45%, #FDFBF7 0%, #FAF5EC 58%, #F3EADF 100%)",
      }}
    >
      {step !== 2 && (
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: EASE_EDITORIAL }}
          className="absolute top-7 sm:top-10 left-1/2 -translate-x-1/2 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5C5044] whitespace-nowrap"
        >
          MetaGenz · GBT Bukit Carmel
        </motion.p>
      )}

      {step !== 2 && (
        <motion.button
          type="button"
          onClick={handleSkip}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { delay: prefersReducedMotion ? 0 : 0.45, duration: 0.55 } }}
          whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          className="absolute bottom-6 right-6 md:bottom-10 md:right-10 z-20 inline-flex items-center justify-center min-h-11 px-4 rounded-md font-sans text-sm font-semibold text-[#5C5044] border border-[#D4C5B0] bg-white/90 hover:text-[#A84B2E] hover:border-[#A84B2E] active:bg-[#F6F0E6] transition-colors"
        >
          Lewati
        </motion.button>
      )}

      <div className="relative z-10 max-w-3xl text-center">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="verse1"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: prefersReducedMotion ? 0.1 : 0.9, ease: "easeOut" },
              }}
              exit={{
                opacity: 0,
                y: prefersReducedMotion ? 0 : -14,
                transition: { duration: prefersReducedMotion ? 0.1 : 0.6, ease: "easeIn" },
              }}
              className="flex flex-col items-center gap-6"
            >
              <InkCrossEmblem
                animateOnMount
                className="w-12 h-12 sm:w-14 sm:h-14"
                color="#A84B2E"
              />

              <motion.blockquote
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, delay: 0.25, ease: EASE_EDITORIAL }}
                className="font-serif italic text-[clamp(1.3rem,3.3vw,2.05rem)] text-[#1C1917] leading-[1.7] md:leading-[1.8]"
              >
                &ldquo;Janganlah seorang pun menganggap engkau rendah karena engkau muda. Jadilah teladan bagi orang-orang percaya, dalam perkataanmu, dalam tingkah lakumu, dalam kasihmu, dalam kesetiaanmu dan dalam kesucianmu.&rdquo;
              </motion.blockquote>

              <div className="flex flex-col items-center gap-2.5">
                <motion.div
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 0.55, ease: EASE_EDITORIAL }}
                  className="h-px w-12 bg-[#D97757] origin-center"
                />
                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.7, ease: EASE_EDITORIAL }}
                  className="font-serif text-base md:text-lg font-medium tracking-wide text-[#A84B2E]"
                >
                  1 Timotius 4:12
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Real timed loading progress synced to the opening sequence duration */}
      {step !== 2 && (
        <div
          aria-hidden="true"
          className="absolute bottom-8 sm:bottom-11 left-6 sm:left-10 right-28 sm:right-32 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-56 flex flex-col items-start md:items-center gap-1.5"
        >
          <span className="font-hand text-sm text-[#5C5044]">
            Membuka halaman MetaGenz...
          </span>
          <div className="w-full h-[2px] bg-[#E2D7C6] overflow-hidden rounded-full">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 2.9 : 5.65,
                ease: "linear",
              }}
              className="h-full w-full bg-gradient-to-r from-[#D97757] via-[#A84B2E] to-[#8E3D24] origin-left"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
