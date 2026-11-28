"use client";

import { useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        // Keep mobile touch scrolling on the browser's native compositor thread instead of hijacking swipes via JS.
        syncTouch: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
