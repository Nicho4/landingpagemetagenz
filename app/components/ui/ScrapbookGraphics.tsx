"use client";

import { useId } from "react";
import { motion, useReducedMotion, type MotionValue } from "motion/react";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function InkUnderline({
  className = "w-full h-3",
  color = "#D97757",
  delay = 0.28,
}: {
  className?: string;
  color?: string;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 14"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <motion.path
        d="M3 9.5 C 36 2.5, 74 12.5, 112 6.5 S 154 3.5, 177 8.5"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.85, delay, ease: EASE_EDITORIAL }}
      />
    </svg>
  );
}

export function HandDrawnArrow({
  className = "w-14 h-10",
  color = "#A84B2E",
  flip = false,
  delay = 0.35,
}: {
  className?: string;
  color?: string;
  flip?: boolean;
  delay?: number;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 48"
      fill="none"
      className={`pointer-events-none select-none ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <motion.path
        d="M6 10 C 24 6, 44 16, 56 36"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="1 0"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 0.85 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.75, delay, ease: EASE_EDITORIAL }}
      />
      <motion.path
        d="M44 33 L 57 38 L 58 24"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 0.85 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.35, delay: delay + 0.5, ease: "easeOut" }}
      />
    </svg>
  );
}

export function InkCrossEmblem({
  className = "w-11 h-11",
  color = "#A84B2E",
  animateOnMount = false,
}: {
  className?: string;
  color?: string;
  animateOnMount?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  const motionProps = (delay: number, duration = 0.7) =>
    prefersReducedMotion
      ? {}
      : animateOnMount
        ? {
            initial: { pathLength: 0, opacity: 0 },
            animate: { pathLength: 1, opacity: 1 },
            transition: { duration, delay, ease: EASE_EDITORIAL },
          }
        : {
            initial: { pathLength: 0, opacity: 0 },
            whileInView: { pathLength: 1, opacity: 1 },
            viewport: { once: true, margin: "-40px" },
            transition: { duration, delay, ease: EASE_EDITORIAL },
          };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Hand-inked outer broken seal circle */}
      <motion.path
        d="M28 5 C 41 5, 51 15, 51 28 C 51 41, 41 51, 28 51 C 15 51, 5 41, 5 28 C 5 16, 14 7, 25 5.3"
        stroke={color}
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="4 4"
        {...motionProps(0.05, 0.9)}
      />
      {/* Vertical beam of cross */}
      <motion.path
        d="M28 13 L 28 43"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        {...motionProps(0.18, 0.55)}
      />
      {/* Horizontal beam of cross */}
      <motion.path
        d="M17 24 L 39 24"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        {...motionProps(0.38, 0.45)}
      />
      {/* Small organic leaf sprig at base symbolizing growth ("Berakar & Berbuah") */}
      <motion.path
        d="M28 38 C 32 37, 36 34, 37 30 C 33 31, 30 34, 28 38 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        {...motionProps(0.56, 0.45)}
      />
    </svg>
  );
}

export function PostalStamp({
  text = "METAGENZ · GBT BUKIT CARMEL · SURABAYA · ",
  centerTop = "EST.",
  centerBottom = "2021",
  color = "#A84B2E",
  rotate,
  className = "w-24 h-24",
}: {
  text?: string;
  centerTop?: string;
  centerBottom?: string;
  color?: string;
  rotate?: MotionValue<number> | number;
  className?: string;
}) {
  const pathId = useId();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      style={prefersReducedMotion || rotate === undefined ? undefined : { rotate }}
      className={`pointer-events-none select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible">
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <circle
          cx="60"
          cy="60"
          r="55"
          fill="none"
          stroke={color}
          strokeWidth="1.4"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        <circle
          cx="60"
          cy="60"
          r="31"
          fill="none"
          stroke={color}
          strokeWidth="1"
          opacity="0.55"
        />
        <text
          fill={color}
          fontSize="7.4"
          fontWeight="600"
          letterSpacing="2.1"
          opacity="0.88"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
        <text
          x="60"
          y="55"
          textAnchor="middle"
          fill={color}
          fontSize="8"
          fontWeight="700"
          letterSpacing="1.6"
        >
          {centerTop}
        </text>
        <text
          x="60"
          y="69"
          textAnchor="middle"
          fill={color}
          fontSize="12"
          fontWeight="700"
          letterSpacing="1"
        >
          {centerBottom}
        </text>
      </svg>
    </motion.div>
  );
}

export function EditorialTicket() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18, rotate: -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: -1 }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              rotate: 0,
              y: -4,
              transition: { type: "spring", stiffness: 320, damping: 20 },
            }
      }
      transition={{ duration: 0.65, delay: 0.18, ease: EASE_EDITORIAL }}
      className="relative bg-gradient-to-br from-[#FFFFFF] via-[#FDFBF7] to-[#F7F0E4] border border-[#D4C5B0] shadow-sm px-5 py-4 max-w-sm"
    >
      {/* Left & right ticket punch notches blending with section parchment surface */}
      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-2.5 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F4ECDF] border-r border-[#D4C5B0]"
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 -right-2.5 -translate-y-1/2 w-5 h-5 rounded-full bg-[#F3EADF] border-l border-[#D4C5B0]"
      />

      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-dashed border-[#C9B8A0]">
        <span className="font-sans text-[11px] font-bold tracking-[0.16em] uppercase text-[#A84B2E]">
          Saturday Service Pass
        </span>
        <span className="font-sans text-[11px] font-semibold tracking-wider text-[#5C5044] tabular-nums">
          GRATIS · TERBUKA
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-bold text-[#1C1917] leading-tight">
            Setiap Sabtu, 18.30 WIB
          </p>
          <p className="font-sans text-xs text-[#5C5044] mt-0.5">
            Opengate 18.00 · Jl. Kupang Jaya No.102
          </p>
        </div>
        <span className="font-hand text-base text-[#A84B2E] shrink-0">
          tanpa daftar
        </span>
      </div>
    </motion.div>
  );
}
