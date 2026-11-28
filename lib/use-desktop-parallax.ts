"use client";

import { useEffect, useRef, useState } from "react";
import {
  scroll,
  useMotionValue,
  useReducedMotion,
  type UseScrollOptions,
} from "motion/react";

type ParallaxOffset = UseScrollOptions["offset"];

// Attach target-based scroll tracking only on non-reduced desktop fine pointers so mobile touch swiping stays native and stutter-free.
export function useDesktopParallax<T extends HTMLElement = HTMLElement>(
  offset: ParallaxOffset = ["start end", "end start"]
) {
  const sectionRef = useRef<T>(null);
  const scrollYProgress = useMotionValue(0);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [finePointer, setFinePointer] = useState(false);

  const offsetStart = offset?.[0];
  const offsetEnd = offset?.[1];

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const enabled = finePointer && !prefersReducedMotion;

  useEffect(() => {
    if (!enabled) {
      scrollYProgress.set(0);
      return;
    }

    const target = sectionRef.current;
    if (!target) return;

    const resolvedOffset =
      offsetStart !== undefined && offsetEnd !== undefined
        ? ([offsetStart, offsetEnd] as ParallaxOffset)
        : undefined;

    return scroll(
      (progress: number) => {
        scrollYProgress.set(progress);
      },
      {
        target,
        offset: resolvedOffset,
      }
    );
  }, [enabled, offsetStart, offsetEnd, scrollYProgress]);

  return { sectionRef, scrollYProgress, enabled, prefersReducedMotion };
}
