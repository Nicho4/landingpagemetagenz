"use client";

import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";

const GLIDE_EASE = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

function AnchorSmoothScroller() {
  const lenis = useLenis();

  useEffect(() => {
    let glideActive = false;

    const interruptGlide = () => {
      if (!glideActive || !lenis) return;
      glideActive = false;
      lenis.stop();
      lenis.start();
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest?.(
        "a[href^='#']"
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#" || hash === "#main-content") return;

      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      event.preventDefault();
      window.history.replaceState(null, "", hash);

      if (!lenis) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const distance = Math.abs(target.getBoundingClientRect().top);
      const duration = Math.min(2.3, Math.max(1.05, distance / 1700));

      glideActive = true;
      lenis.scrollTo(target, {
        duration,
        easing: GLIDE_EASE,
        onComplete: () => {
          glideActive = false;
        },
      });
    };

    document.addEventListener("click", handleClick);
    window.addEventListener("touchstart", interruptGlide, { passive: true });
    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("touchstart", interruptGlide);
    };
  }, [lenis]);

  return null;
}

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
      <AnchorSmoothScroller />
      {children}
    </ReactLenis>
  );
}
