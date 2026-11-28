"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Play, X } from "lucide-react";
import Image from "next/image";
import { useBackgroundMusic } from "./BackgroundMusicContext";
import { PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const CONFIG = {
  youtubeId: "6AsZGKh5qcw",
  eyebrow: "Rewind: Youth Camp 2026",
  titleMain: "Highlight",
  titleItalic: "Reel",
  filmLabel: "Youth Camp 2026 · GBT MetaGenz",
  duration: "00:47",
  ctaText: "Putar Highlight Youth Camp",
};

const THUMBNAIL = `https://img.youtube.com/vi/${CONFIG.youtubeId}/maxresdefault.jpg`;
const THUMBNAIL_FALLBACK = `https://img.youtube.com/vi/${CONFIG.youtubeId}/hqdefault.jpg`;
const WATCH_URL = `https://youtu.be/${CONFIG.youtubeId}`;

// Keep vertical scroll working when a mobile touch gesture starts on top of the video frame.
const PAN_Y = { touchAction: "pan-y" as const };

export function HighlightReel() {
  const [playing, setPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { duck, unduck } = useBackgroundMusic();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  // Scroll-linked floating parallax on the two pinned polaroid props and postal seal (zero idle loop).
  const leftPolaroidY = useTransform(smoothScroll, [0, 1], [42, -42]);
  const leftPolaroidRotate = useTransform(smoothScroll, [0, 1], [-12, -3]);
  const rightPolaroidY = useTransform(smoothScroll, [0, 1], [-36, 38]);
  const rightPolaroidRotate = useTransform(smoothScroll, [0, 1], [11, 2]);
  const stampRotate = useTransform(smoothScroll, [0, 1], [-20, 26]);

  // Do not force mute=1 because playback starts from an explicit Play click gesture.
  const buildSrc = () =>
    `https://www.youtube.com/embed/${CONFIG.youtubeId}?autoplay=1&loop=1&playlist=${CONFIG.youtubeId}&controls=1&modestbranding=1&playsinline=1&rel=0`;

  const handlePlay = () => {
    setPlaying(true);
    duck();
  };

  const handleStop = () => {
    setPlaying(false);
    unduck();
  };

  // Stop the embedded video and restore background music if the visitor scrolls past it.
  useEffect(() => {
    if (!playing) return;
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setPlaying(false);
          unduck();
        }
      },
      { threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [playing, unduck]);

  const videoSrc = playing ? buildSrc() : null;

  return (
    <section
      ref={sectionRef}
      className="relative py-16 md:py-24 bg-gradient-to-br from-[#F6F0E6] via-[#F3EADF] to-[#EFE5D6] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6 relative">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-center">
          <div className="md:col-span-6 lg:col-span-6">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="font-hand text-[#A84B2E] text-2xl mb-2"
            >
              {CONFIG.eyebrow}
            </motion.p>

            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_EDITORIAL }}
              className="font-heading text-[clamp(2.25rem,5vw,3.6rem)] font-bold text-[#1C1917] leading-[1.1]"
            >
              {CONFIG.titleMain}{" "}
              <span className="relative inline-block italic font-normal">
                {CONFIG.titleItalic}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 160 14"
                  className="absolute left-0 -bottom-2 w-full h-3 text-[#D97757]"
                  initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.3, ease: "easeInOut" }}
                >
                  <motion.path
                    d="M2 9 C 30 2, 60 12, 80 6 S 130 2, 158 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>
            </motion.h2>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE_EDITORIAL }}
              className="mt-9 flex flex-col items-start gap-2"
            >
              <motion.button
                type="button"
                onClick={playing ? handleStop : handlePlay}
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="inline-flex items-center justify-center gap-2.5 min-h-12 bg-[#1C1917] text-[#FDFBF7] font-sans text-sm sm:text-base font-semibold px-6 py-3 rounded-md hover:bg-[#332D29] active:bg-black transition-colors shadow-sm"
              >
                {playing ? (
                  <>
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Berhenti memutar reel</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>{CONFIG.ctaText}</span>
                  </>
                )}
              </motion.button>

              <a
                href={WATCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-11 font-sans text-sm text-[#5C5044] underline underline-offset-4 hover:text-[#A84B2E] transition-colors"
              >
                Video tidak muncul? Tonton langsung di YouTube
              </a>
            </motion.div>
          </div>

          <div className="md:col-span-6 lg:col-span-6 relative mx-auto w-full max-w-[300px] sm:max-w-[320px] px-4 sm:px-0">
            {/* Scroll-parallax polaroids on sm+ */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: leftPolaroidY, rotate: leftPolaroidRotate }
              }
              className="hidden sm:block absolute -left-12 lg:-left-16 top-6 w-24 lg:w-28 bg-white p-2 pb-3.5 border border-[#E2D7C6] shadow-md z-0 pointer-events-none will-change-transform"
            >
              <div
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-2.5 -rotate-3"
                style={{ backgroundColor: "#D9775770" }}
              />
              <div className="relative w-full h-20 overflow-hidden bg-[#EAE0D0]">
                <Image src="/Images/footer.webp" alt="" fill sizes="112px" className="object-cover" />
              </div>
              <p className="font-hand text-[#5C5044] text-sm mt-1 text-center">God</p>
            </motion.div>

            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: rightPolaroidY, rotate: rightPolaroidRotate }
              }
              className="hidden sm:block absolute -right-12 lg:-right-14 top-1/3 w-24 lg:w-28 bg-white p-2 pb-3.5 border border-[#E2D7C6] shadow-md z-0 pointer-events-none will-change-transform"
            >
              <div
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-2.5 -rotate-3"
                style={{ backgroundColor: "#B8A38970" }}
              />
              <div className="relative w-full h-20 overflow-hidden bg-[#EAE0D0]">
                <Image src="/Images/aboutus1.webp" alt="" fill sizes="112px" className="object-cover" />
              </div>
              <p className="font-hand text-[#5C5044] text-sm mt-1 text-center">Bless</p>
            </motion.div>

            <PostalStamp
              text="YOUTH CAMP · REWIND 2026 · METAGENZ SBY · "
              centerTop="CAMP"
              centerBottom="2026"
              color="#A84B2E"
              rotate={stampRotate}
              className="hidden sm:block absolute -right-12 -bottom-8 z-20 w-24 h-24 opacity-80"
            />

            {/* 35mm dark film frame */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              className="relative z-10 bg-gradient-to-b from-[#2C231C] via-[#241C16] to-[#18120D] p-3.5 sm:p-4 shadow-xl transition-shadow duration-300"
              style={PAN_Y}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ filter: "url(#paper-grain-light)" }}
              />

              <div
                aria-hidden="true"
                className="absolute -left-4 top-0 bottom-0 w-3.5 flex flex-col justify-around py-2 pointer-events-none"
              >
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-2.5 h-2.5 bg-[#140E0A] border border-[#3A2D25] rounded-[2px] mx-auto"
                  />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="absolute -right-4 top-0 bottom-0 w-3.5 flex flex-col justify-around py-2 pointer-events-none"
              >
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-2.5 h-2.5 bg-[#140E0A] border border-[#3A2D25] rounded-[2px] mx-auto"
                  />
                ))}
              </div>

              <div
                className="relative overflow-hidden aspect-[9/16] bg-[#140E0A]"
                style={PAN_Y}
              >
                {playing && videoSrc ? (
                  <>
                    <iframe
                      ref={iframeRef}
                      src={videoSrc}
                      width={320}
                      height={568}
                      title="Highlight Reel Youth Camp 2026 MetaGenz"
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-0"
                      style={PAN_Y}
                    />
                    <motion.button
                      type="button"
                      onClick={handleStop}
                      aria-label="Berhenti memutar highlight reel"
                      whileHover={prefersReducedMotion ? undefined : { scale: 1.08, rotate: 90 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                      style={PAN_Y}
                      className="absolute top-2.5 right-2.5 z-10 w-11 h-11 flex items-center justify-center rounded-full bg-[#140E0A]/90 border border-white/30 text-[#FDFBF7] hover:bg-black transition-colors"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </motion.button>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-[#140E0A]">
                    <img
                      src={THUMBNAIL}
                      alt="Cuplikan video Highlight Reel Youth Camp 2026 MetaGenz"
                      width={540}
                      height={960}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== THUMBNAIL_FALLBACK) {
                          img.src = THUMBNAIL_FALLBACK;
                        }
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/35"
                    />
                    <button
                      type="button"
                      onClick={handlePlay}
                      className="absolute inset-0 flex items-center justify-center group"
                      style={PAN_Y}
                      aria-label="Putar video Highlight Reel Youth Camp 2026"
                    >
                      <motion.span
                        whileHover={prefersReducedMotion ? undefined : { scale: 1.1 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                        transition={{ type: "spring", stiffness: 360, damping: 18 }}
                        className="w-16 h-16 md:w-[72px] md:h-[72px] bg-[#A84B2E] border-2 border-[#FDFBF7] rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Play className="w-7 h-7 text-[#FDFBF7] fill-[#FDFBF7] ml-1" aria-hidden="true" />
                      </motion.span>
                    </button>
                  </div>
                )}
              </div>

              <div className="relative mt-3 flex items-center justify-between gap-2 px-1">
                <p className="font-hand text-[#D8C9B8] text-base">
                  {CONFIG.filmLabel}
                </p>
                <p className="font-sans text-[#E89B7E] text-xs font-semibold tabular-nums">
                  {CONFIG.duration}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
