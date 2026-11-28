"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const bgY = useTransform(smoothScroll, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(smoothScroll, [0, 1], [1, 1.09]);
  const contentY = useTransform(smoothScroll, [0, 1], [0, -40]);
  const contentOpacity = useTransform(smoothScroll, [0, 0.85], [1, 0.25]);

  // Outer-margin polaroid snapshots & stamp float smoothly outward as the visitor scrolls.
  const leftCardY = useTransform(smoothScroll, [0, 1], [0, -90]);
  const leftCardX = useTransform(smoothScroll, [0, 1], [0, -34]);
  const leftCardRotate = useTransform(smoothScroll, [0, 1], [-7, -14]);

  const rightCardY = useTransform(smoothScroll, [0, 1], [0, -65]);
  const rightCardX = useTransform(smoothScroll, [0, 1], [0, 34]);
  const rightCardRotate = useTransform(smoothScroll, [0, 1], [6, 13]);

  const stampRotate = useTransform(smoothScroll, [0, 1], [-12, 32]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[86svh] md:min-h-[90svh] w-full flex items-center justify-center overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28"
    >
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src="/Images/hero.webp"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Directional warm dusk scrim preserves photo warmth while guaranteeing headline contrast. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: [
            "linear-gradient(180deg, rgba(20,14,10,0.82) 0%, rgba(36,24,16,0.58) 46%, rgba(20,14,10,0.92) 100%)",
            "linear-gradient(125deg, rgba(168,75,46,0.22) 0%, rgba(168,75,46,0) 48%, rgba(20,14,10,0.38) 100%)",
          ].join(", "),
        }}
      />

      {/* Pinned community polaroids in the outer desktop margins float smoothly on scroll */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? { rotate: -7 }
            : { y: leftCardY, x: leftCardX, rotate: leftCardRotate }
        }
        className="hidden xl:block absolute left-8 2xl:left-14 bottom-20 z-10 w-40 pointer-events-none will-change-transform"
      >
        <motion.figure
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 0.94, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.48 }}
          className="relative bg-[#FDFBF7] p-2 pb-4 shadow-xl border border-white/40"
        >
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#D97757]/55 -rotate-2" />
          <div className="relative aspect-[4/3] overflow-hidden bg-[#241C16]">
            <Image
              src="/Images/memories5.webp"
              alt=""
              fill
              sizes="160px"
              className="object-cover"
            />
          </div>
          <p className="font-hand text-[#5C5044] text-sm text-center mt-1.5">
            outing bareng
          </p>
        </motion.figure>
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? { rotate: 6 }
            : { y: rightCardY, x: rightCardX, rotate: rightCardRotate }
        }
        className="hidden xl:block absolute right-8 2xl:right-14 top-28 z-10 w-40 pointer-events-none will-change-transform"
      >
        <motion.figure
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 0.94, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.6 }}
          className="relative bg-[#FDFBF7] p-2 pb-4 shadow-xl border border-white/40"
        >
          <span className="absolute -top-2.5 right-6 w-11 h-4 bg-[#B8A389]/65 rotate-3" />
          <div className="relative aspect-[4/3] overflow-hidden bg-[#241C16]">
            <Image
              src="/Images/memories18.webp"
              alt=""
              fill
              sizes="160px"
              className="object-cover"
            />
          </div>
          <p className="font-hand text-[#5C5044] text-sm text-center mt-1.5">
            fellowship
          </p>
        </motion.figure>
      </motion.div>

      <PostalStamp
        text="METAGENZ · GBT BUKIT CARMEL · SURABAYA · "
        centerTop="SABTU"
        centerBottom="18.30"
        color="#E89B7E"
        rotate={stampRotate}
        className="hidden xl:block absolute right-12 2xl:right-20 bottom-20 z-10 w-24 h-24 opacity-60"
      />

      <motion.div
        style={prefersReducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 container mx-auto px-5 sm:px-6 text-center flex flex-col items-center will-change-transform"
      >
        <h1 className="font-heading text-[clamp(2.6rem,7vw,5.4rem)] font-bold text-[#FDFBF7] tracking-tight mb-6 max-w-4xl leading-[1.06]">
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
            className="block font-hand text-[#E89B7E] text-[clamp(1.35rem,3vw,1.85rem)] font-normal tracking-wide mb-3"
          >
            MetaGenz · Youth GBT Bukit Carmel, Surabaya
          </motion.span>
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_EDITORIAL }}
            className="inline-block"
          >
            Welcome Home,{" "}
            <span className="italic font-normal whitespace-nowrap">Gen Z.</span>
          </motion.span>
        </h1>

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22, ease: EASE_EDITORIAL }}
          className="font-sans text-base sm:text-lg md:text-xl text-[#F5EFE6] max-w-2xl mb-8 leading-relaxed"
        >
          Komunitas pemuda GBT Bukit Carmel di Surabaya. Datang setiap Sabtu pukul 18.30 WIB untuk ibadah, small group, dan teman bertumbuh tanpa jaim.
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.34 }}
          className="flex items-center justify-center gap-3 text-[#F2E9DC]"
        >
          <motion.span
            initial={prefersReducedMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE_EDITORIAL }}
            className="hidden sm:block w-8 h-px bg-[#E89B7E]/70 origin-right"
            aria-hidden="true"
          />
          <p className="font-sans text-sm sm:text-base font-medium">
            Setiap Sabtu, 18.30 WIB · Jl. Kupang Jaya No.102, Surabaya
          </p>
          <motion.span
            initial={prefersReducedMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE_EDITORIAL }}
            className="hidden sm:block w-8 h-px bg-[#E89B7E]/70 origin-left"
            aria-hidden="true"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ duration: 0.7, delay: 0.65 }}
          className="mt-12 flex flex-col items-center gap-2"
        >
          <span className="font-hand text-sm text-[#D8C9B8]">
            gulir ke bawah
          </span>
          <motion.span
            initial={prefersReducedMotion ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.7, delay: 0.75, ease: EASE_EDITORIAL }}
            className="w-px h-7 bg-[#E89B7E]/75 origin-top"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
