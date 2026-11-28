"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { HandDrawnArrow, InkUnderline } from "./ui/ScrapbookGraphics";

const rotations = [
  "-rotate-2",
  "rotate-2",
  "-rotate-1",
  "rotate-1",
  "-rotate-2",
  "rotate-2",
];

// Numeric rotation mirror for Framer Motion inline transforms (which override Tailwind rotate classes).
const rotationDegrees = [-2, 2, -1, 1, -2, 2];

interface PhotoItem {
  src: string;
  rotation: string;
  rotationDeg: number;
}

const SPEED_PX_PER_SEC = 75;
const MOMENTUM_TRIGGER_VELOCITY = 80;
const MOMENTUM_MIN_VELOCITY = 40;
const MOMENTUM_FRICTION = 2.2;
const MAX_FLICK_VELOCITY = 3500;
const SWIPE_THRESHOLD = 80;
const DIRECTION_LOCK_THRESHOLD = 10;
const HORIZONTAL_BIAS = 1.15;
const MANUAL_STEP_PX = 340;

function clampVelocity(v: number) {
  const sign = v < 0 ? -1 : 1;
  return sign * Math.min(Math.abs(v), MAX_FLICK_VELOCITY);
}

function getLenis(): { stop?: () => void; start?: () => void } | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { lenis?: { stop?: () => void; start?: () => void } })
    .lenis;
}

function ScrapDecoration({ variant }: { variant: number }) {
  const v = variant % 3;
  if (v === 0) {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-2 w-14 h-5 bg-[#D97757]/40 shadow-xs z-10"
      />
    );
  }
  if (v === 1) {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 right-5 w-11 h-5 rotate-3 bg-[#B8A389]/50 shadow-xs z-10"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-1.5 left-6 w-3 h-3 rounded-full bg-[#3D352E] shadow z-10"
    />
  );
}

function PhotoCard({
  photo,
  photoNumber,
  isDuplicate,
  onOpen,
}: {
  photo: PhotoItem;
  photoNumber: number;
  isDuplicate: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      tabIndex={isDuplicate ? -1 : 0}
      aria-hidden={isDuplicate || undefined}
      aria-label={isDuplicate ? undefined : `Buka foto dokumentasi MetaGenz #${photoNumber}`}
      className={`flex-shrink-0 h-64 sm:h-72 md:h-80 bg-white border border-[#E2D7C6] shadow-md hover:shadow-xl transition-transform duration-200 select-none ${photo.rotation} hover:rotate-0 hover:scale-[1.03] hover:z-10 relative pt-2.5 px-2.5 pb-6 text-left`}
    >
      <ScrapDecoration variant={photoNumber - 1} />
      <div className="h-full w-full overflow-hidden bg-[#EAE0D0]">
        <img
          src={photo.src}
          alt={isDuplicate ? "" : `Dokumentasi kebersamaan MetaGenz #${photoNumber}`}
          width={360}
          height={270}
          loading="lazy"
          decoding="async"
          className="h-full w-auto object-contain block pointer-events-none select-none"
        />
      </div>
    </button>
  );
}

const gridContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.01, delayChildren: 0.04 },
  },
};

const gridItemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.94, rotate: 0 },
  visible: (rotationDeg: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: rotationDeg,
    transition: { type: "tween" as const, duration: 0.28, ease: "easeOut" as const },
  }),
};

function GalleryOverlay({
  photos,
  selectedIndex,
  setSelectedIndex,
  cameFromGrid,
  setCameFromGrid,
  onClose,
}: {
  photos: PhotoItem[];
  selectedIndex: number | null;
  setSelectedIndex: (index: number | null) => void;
  cameFromGrid: boolean;
  setCameFromGrid: (value: boolean) => void;
  onClose: () => void;
}) {
  const [direction, setDirection] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const stopBubble = (e: Event) => e.stopPropagation();
    const overlay = overlayRef.current;
    overlay?.addEventListener("wheel", stopBubble, { passive: true });
    overlay?.addEventListener("touchmove", stopBubble, { passive: true });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && overlay) {
        const focusable = Array.from(
          overlay.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      } else if (selectedIndex !== null) {
        if (e.key === "ArrowRight") {
          setDirection(1);
          setSelectedIndex((selectedIndex + 1) % photos.length);
        } else if (e.key === "ArrowLeft") {
          setDirection(-1);
          setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
        }
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      overlay?.removeEventListener("wheel", stopBubble);
      overlay?.removeEventListener("touchmove", stopBubble);
      window.removeEventListener("keydown", handleKey);
    };
  }, [selectedIndex, onClose, setSelectedIndex, photos.length]);

  const goToNext = () => {
    if (selectedIndex === null) return;
    setDirection(1);
    setSelectedIndex((selectedIndex + 1) % photos.length);
  };

  const goToPrev = () => {
    if (selectedIndex === null) return;
    setDirection(-1);
    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  return (
    <motion.div
      ref={overlayRef}
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label="Galeri foto MetaGenz"
      className="fixed inset-0 z-[70] bg-[#140E0A]/97 flex flex-col overscroll-none"
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Tutup galeri"
        className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>

      {selectedIndex !== null && (
        cameFromGrid ? (
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Kembali ke semua foto"
            className="absolute top-4 left-4 md:top-6 md:left-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            className="absolute top-4 left-4 md:top-6 md:left-6 z-20 inline-flex items-center gap-2 min-h-11 px-4 rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors font-sans text-sm font-medium"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Semua Foto</span>
          </button>
        )
      )}

      {selectedIndex === null ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 md:px-10 py-16 md:py-20">
          <div className="container mx-auto">
            <div className="text-center mb-10 md:mb-14">
              <p className="font-hand text-[#E89B7E] text-xl mb-1">
                {photos.length} foto tersimpan
              </p>
              <h3 className="font-heading text-2xl md:text-3xl font-bold text-[#FDFBF7]">
                Semua Foto MetaGenz
              </h3>
            </div>

            {photos.length === 0 ? (
              <p className="text-center font-sans text-[#D8C9B8] py-12">
                Belum ada foto dokumentasi yang tersedia saat ini.
              </p>
            ) : (
              <motion.div
                variants={prefersReducedMotion ? undefined : gridContainerVariants}
                initial={prefersReducedMotion ? false : "hidden"}
                animate="visible"
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6"
              >
                {photos.map((photo, i) => (
                  <motion.button
                    key={photo.src}
                    type="button"
                    custom={prefersReducedMotion ? 0 : photo.rotationDeg}
                    variants={prefersReducedMotion ? undefined : gridItemVariants}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { rotate: 0, scale: 1.04, zIndex: 10, transition: { duration: 0.2 } }
                    }
                    onClick={() => {
                      setDirection(0);
                      setCameFromGrid(true);
                      setSelectedIndex(i);
                    }}
                    aria-label={`Buka foto dokumentasi MetaGenz #${i + 1}`}
                    className="group relative block w-full bg-white border border-black/10 shadow-md hover:shadow-xl transition-shadow pt-2.5 px-2.5 pb-6"
                  >
                    <ScrapDecoration variant={i} />
                    <div className="aspect-square overflow-hidden bg-[#EAE0D0]">
                      <img
                        src={photo.src}
                        alt={`Dokumentasi kebersamaan MetaGenz #${i + 1}`}
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 bottom-6 flex items-center justify-center bg-black/0 group-hover:bg-black/25 transition-colors duration-200"
                    >
                      <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center relative px-16 md:px-24">
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Foto sebelumnya"
            className="absolute left-3 md:left-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={selectedIndex}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  opacity: 0,
                  x: prefersReducedMotion ? 0 : dir >= 0 ? 48 : -48,
                  scale: prefersReducedMotion ? 1 : 0.95,
                  rotate: 0,
                }),
                center: {
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  rotate: prefersReducedMotion ? 0 : photos[selectedIndex].rotationDeg,
                },
                exit: (dir: number) => ({
                  opacity: 0,
                  x: prefersReducedMotion ? 0 : dir >= 0 ? -48 : 48,
                  scale: prefersReducedMotion ? 1 : 0.95,
                  rotate: 0,
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_e: unknown, info: { offset: { x: number } }) => {
                if (info.offset.x < -SWIPE_THRESHOLD) goToNext();
                else if (info.offset.x > SWIPE_THRESHOLD) goToPrev();
              }}
              className="relative bg-white shadow-2xl pt-3 px-3 pb-10 md:pt-4 md:px-4 md:pb-12 cursor-grab active:cursor-grabbing max-w-[88vw]"
            >
              <ScrapDecoration variant={selectedIndex} />
              <img
                src={photos[selectedIndex].src}
                alt={`Dokumentasi kebersamaan MetaGenz #${selectedIndex + 1}`}
                width={1200}
                height={900}
                draggable={false}
                className="block max-h-[60vh] md:max-h-[66vh] max-w-[76vw] md:max-w-[66vw] w-auto h-auto select-none pointer-events-none"
              />
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={goToNext}
            aria-label="Foto berikutnya"
            className="absolute right-3 md:right-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>

          <div
            aria-live="polite"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#2A211A] border border-white/25"
          >
            <p className="font-sans text-[#FDFBF7] text-sm font-medium tabular-nums">
              {selectedIndex + 1} / {photos.length}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function MemoriesGallery({ photos }: { photos: string[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const openAllBtnRef = useRef<HTMLButtonElement>(null);
  const [setWidth, setSetWidth] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [cameFromGrid, setCameFromGrid] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const photoItems = useMemo<PhotoItem[]>(
    () =>
      photos.map((src, i) => ({
        src,
        rotation: rotations[i % rotations.length],
        rotationDeg: rotationDegrees[i % rotationDegrees.length],
      })),
    [photos]
  );

  const repeatedPhotos = useMemo(
    () => [...photoItems, ...photoItems],
    [photoItems]
  );

  const x = useMotionValue(0);
  const isDraggingRef = useRef(false);
  const momentumActiveRef = useRef(false);
  const momentumVelocityRef = useRef(0);
  // Keep pointer pause in a ref so touch events never trigger a 100-card re-render mid-scroll.
  const pointerPausedRef = useRef(false);
  const userPausedRef = useRef(false);

  const dragControls = useDragControls();
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null);
  const gestureDecidedRef = useRef(false);
  const isSectionVisibleRef = useRef(false);
  const holdPauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  // Pause the marquee rAF tick automatically whenever the gallery is scrolled well off-screen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      isSectionVisibleRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isSectionVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let measureRaf = 0;
    const runMeasure = () => {
      measureRaf = 0;
      const half = track.scrollWidth / 2;
      setSetWidth((prev) => (Math.abs(prev - half) > 1 ? half : prev));
    };

    const scheduleMeasure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(runMeasure);
    };

    const onCaptureLoad = (e: Event) => {
      if ((e.target as HTMLElement)?.tagName === "IMG") {
        scheduleMeasure();
      }
    };

    runMeasure();
    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(track);
    track.addEventListener("load", onCaptureLoad, true);

    return () => {
      if (measureRaf) cancelAnimationFrame(measureRaf);
      resizeObserver.disconnect();
      track.removeEventListener("load", onCaptureLoad, true);
    };
  }, []);

  // Stop touchmove propagation only during confirmed horizontal drag so vertical page scroll stays native.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const stopIfDragging = (e: TouchEvent) => {
      if (isDraggingRef.current) e.stopPropagation();
    };
    track.addEventListener("touchmove", stopIfDragging, { passive: true });
    return () => track.removeEventListener("touchmove", stopIfDragging);
  }, []);

  // Delay touch hold-to-pause slightly so quick vertical touch swipes never hitch the marquee.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const clearHoldTimer = () => {
      if (holdPauseTimerRef.current !== null) {
        clearTimeout(holdPauseTimerRef.current);
        holdPauseTimerRef.current = null;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      clearHoldTimer();
      gestureStartRef.current = { x: e.clientX, y: e.clientY };
      gestureDecidedRef.current = false;
      momentumActiveRef.current = false;

      if (e.pointerType === "mouse") {
        pointerPausedRef.current = true;
      } else {
        holdPauseTimerRef.current = setTimeout(() => {
          holdPauseTimerRef.current = null;
          pointerPausedRef.current = true;
        }, 140);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (gestureDecidedRef.current || !gestureStartRef.current) return;
      const absDx = Math.abs(e.clientX - gestureStartRef.current.x);
      const absDy = Math.abs(e.clientY - gestureStartRef.current.y);
      if (absDx > 6 || absDy > 6) {
        clearHoldTimer();
      }
      if (absDx < DIRECTION_LOCK_THRESHOLD && absDy < DIRECTION_LOCK_THRESHOLD) return;

      gestureDecidedRef.current = true;
      if (absDx > absDy * HORIZONTAL_BIAS) {
        dragControls.start(e);
      }
      gestureStartRef.current = null;
    };

    const resetGesture = () => {
      clearHoldTimer();
      gestureStartRef.current = null;
      gestureDecidedRef.current = false;
      if (!isDraggingRef.current && !momentumActiveRef.current) {
        pointerPausedRef.current = false;
      }
    };

    track.addEventListener("pointerdown", handlePointerDown, { passive: true });
    track.addEventListener("pointermove", handlePointerMove, { passive: true });
    track.addEventListener("pointerup", resetGesture, { passive: true });
    track.addEventListener("pointercancel", resetGesture, { passive: true });

    return () => {
      clearHoldTimer();
      track.removeEventListener("pointerdown", handlePointerDown);
      track.removeEventListener("pointermove", handlePointerMove);
      track.removeEventListener("pointerup", resetGesture);
      track.removeEventListener("pointercancel", resetGesture);
    };
  }, [dragControls]);

  useEffect(() => {
    return () => {
      getLenis()?.start?.();
    };
  }, []);

  useAnimationFrame((_, delta) => {
    if (!isSectionVisibleRef.current || galleryOpen || setWidth === 0 || prefersReducedMotion) {
      return;
    }
    if (isDraggingRef.current) return;

    if (momentumActiveRef.current) {
      const dt = delta / 1000;
      let next = x.get() + momentumVelocityRef.current * dt;
      const decayed = momentumVelocityRef.current * Math.exp(-MOMENTUM_FRICTION * dt);

      if (next <= -setWidth) next += setWidth;
      if (next > 0) next -= setWidth;
      x.set(next);

      if (Math.abs(decayed) < MOMENTUM_MIN_VELOCITY) {
        momentumActiveRef.current = false;
        momentumVelocityRef.current = 0;
        pointerPausedRef.current = false;
      } else {
        momentumVelocityRef.current = decayed;
      }
      return;
    }

    if (pointerPausedRef.current || userPausedRef.current) return;

    let next = x.get() - (SPEED_PX_PER_SEC * delta) / 1000;
    if (next <= -setWidth) next += setWidth;
    x.set(next);
  });

  const stepTrack = (deltaX: number) => {
    if (setWidth === 0) return;
    let next = (x.get() + deltaX) % setWidth;
    if (next > 0) next -= setWidth;
    x.set(next);
  };

  const openGalleryGrid = () => {
    setCameFromGrid(false);
    setSelectedIndex(null);
    setGalleryOpen(true);
  };

  const openPhotoAt = (index: number) => {
    if (isDraggingRef.current) return;
    setCameFromGrid(false);
    setSelectedIndex(index);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
    requestAnimationFrame(() => openAllBtnRef.current?.focus());
  };

  return (
    <section ref={sectionRef} className="py-16 md:py-24 bg-gradient-to-b from-[#FDFBF7] via-[#FCF9F3] to-[#F6F0E6] overflow-x-clip">
      <div className="container mx-auto px-5 sm:px-6 mb-10 md:mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-end gap-2 mb-2">
            <p className="font-hand text-[#A84B2E] text-2xl">
              Foto-foto kita
            </p>
            <HandDrawnArrow
              className="hidden sm:block w-11 h-7 -mb-1"
              color="#A84B2E"
              delay={0.35}
            />
          </div>
          <h2 className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12]">
            Galeri{" "}
            <span className="relative italic font-normal inline-block">
              Kenangan
              <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.3} />
            </span>
          </h2>
          <p className="font-sans text-[#5C5044] mt-4 text-base md:text-lg max-w-md">
            Setiap momen ibadah, fellowship, dan retreat yang kami simpan bersama.
          </p>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center gap-2.5"
        >
          {!prefersReducedMotion && (
            <motion.button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-2 min-h-11 px-4 rounded-md border border-[#6B6055]/45 bg-white text-[#1C1917] font-sans text-sm font-medium hover:bg-[#F6F0E6] active:bg-[#EAE0D0] transition-colors"
            >
              {userPaused ? (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Putar Animasi</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  <span>Jeda Animasi</span>
                </>
              )}
            </motion.button>
          )}

          {/* Single-pointer alternatives to horizontal dragging (WCAG 2.5.7) */}
          <div className="inline-flex items-center gap-1.5">
            <motion.button
              type="button"
              onClick={() => stepTrack(MANUAL_STEP_PX)}
              aria-label="Geser galeri ke kiri"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#6B6055]/45 bg-white text-[#1C1917] hover:bg-[#F6F0E6] active:bg-[#EAE0D0] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              onClick={() => stepTrack(-MANUAL_STEP_PX)}
              aria-label="Geser galeri ke kanan"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#6B6055]/45 bg-white text-[#1C1917] hover:bg-[#F6F0E6] active:bg-[#EAE0D0] transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </motion.button>
          </div>

          <motion.button
            ref={openAllBtnRef}
            type="button"
            onClick={openGalleryGrid}
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="inline-flex items-center gap-2 min-h-11 bg-[#1C1917] text-[#FDFBF7] font-sans text-sm font-semibold px-5 py-2.5 rounded-md shadow-xs hover:bg-[#332D29] active:bg-black transition-colors"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Lihat Semua Foto ({photoItems.length})</span>
          </motion.button>
        </motion.div>
      </div>

      {photoItems.length === 0 ? (
        <div className="container mx-auto px-5 sm:px-6">
          <p className="font-sans text-[#5C5044] text-center py-12 bg-[#F6F0E6] border border-[#E2D7C6]">
            Belum ada foto dokumentasi yang tersedia saat ini.
          </p>
        </div>
      ) : (
        <>
          <div className="relative w-full flex overflow-hidden">
            <motion.div
              ref={trackRef}
              // Keep touchAction pan-y so vertical page scrolling never stalls over the track.
              style={{ x, touchAction: "pan-y" }}
              drag="x"
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ left: -setWidth * 1.4, right: setWidth * 0.4 }}
              dragElastic={0.08}
              dragMomentum={false}
              onDragStart={() => {
                isDraggingRef.current = true;
                momentumActiveRef.current = false;
                pointerPausedRef.current = true;
                getLenis()?.stop?.();
              }}
              onDragEnd={(_e: unknown, info: { velocity: { x: number } }) => {
                if (setWidth > 0) {
                  let wrapped = x.get() % setWidth;
                  if (wrapped > 0) wrapped -= setWidth;
                  x.set(wrapped);
                }

                const velocity = clampVelocity(info.velocity.x);
                if (!prefersReducedMotion && Math.abs(velocity) > MOMENTUM_TRIGGER_VELOCITY) {
                  momentumVelocityRef.current = velocity;
                  momentumActiveRef.current = true;
                } else {
                  pointerPausedRef.current = false;
                }

                getLenis()?.start?.();
                setTimeout(() => {
                  isDraggingRef.current = false;
                }, 100);
              }}
              className="flex gap-5 md:gap-7 w-max px-4 py-8 cursor-grab active:cursor-grabbing select-none"
            >
              {repeatedPhotos.map((photo, index) => (
                <PhotoCard
                  key={`${photo.src}-${index}`}
                  photo={photo}
                  photoNumber={(index % photoItems.length) + 1}
                  isDuplicate={index >= photoItems.length}
                  onOpen={() => openPhotoAt(index % photoItems.length)}
                />
              ))}
            </motion.div>
          </div>

          <p className="text-center font-hand text-[#5C5044] text-base mt-1 px-5">
            Tahan foto untuk jeda, geser untuk menjelajah, atau klik untuk memperbesar.
          </p>
        </>
      )}

      <AnimatePresence>
        {galleryOpen && (
          <GalleryOverlay
            photos={photoItems}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            cameFromGrid={cameFromGrid}
            setCameFromGrid={setCameFromGrid}
            onClose={closeGallery}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
