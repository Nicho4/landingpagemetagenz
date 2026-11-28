"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { InkCrossEmblem, InkUnderline } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const milestones = [
  {
    date: "Juni 2018",
    title: "The Loving Heart",
    description:
      'Retreat yang mengangkat tema "The Loving Heart", sekaligus menjadi perpisahan pengurus lama kaum muda GBT Bukit Carmel sebelum diserahterimakan kepada pengurus yang baru.',
    image: "/Images/Journey1.webp",
    alt: "Foto kebersamaan Retreat The Loving Heart kaum muda GBT Bukit Carmel Juni 2018",
    tilt: "-rotate-1",
    tiltDeg: -1.5,
  },
  {
    date: "7 Maret 2020",
    title: "Awal yang Baru",
    description:
      "Titik awal transisi kepengurusan baru di kaum muda GBT Bukit Carmel.",
    image: "/Images/Journey2.webp",
    alt: "Momen serah terima kepengurusan baru kaum muda GBT Bukit Carmel 7 Maret 2020",
    tilt: "rotate-1",
    tiltDeg: 1.5,
  },
  {
    date: "2020",
    title: "Ibadah Daring",
    description:
      "Selama masa pandemi, jarak fisik tidak membatasi semangat kami untuk terus mengadakan ibadah kaum muda lewat sarana daring.",
    image: "/Images/Journey3.webp",
    alt: "Dokumentasi ibadah daring kaum muda GBT Bukit Carmel pada tahun 2020",
    tilt: "-rotate-1",
    tiltDeg: -1.5,
  },
  {
    date: "4 April 2021",
    title: "Kembali Onsite",
    description:
      "Sukacita bertambah saat ibadah onsite mulai diizinkan kembali. Kami memulainya lewat Ibadah Paskah Kaum Muda.",
    image: "/Images/Journey4.webp",
    alt: "Ibadah Paskah Kaum Muda perdana secara onsite pada 4 April 2021",
    tilt: "rotate-1",
    tiltDeg: 1.5,
  },
  {
    date: "11 Desember 2021",
    title: "Lahirnya MetaGenz",
    description:
      'Natal Kaum Muda sekaligus hari lahirnya nama "Metanoia Generationz" yang kini kita kenal sebagai MetaGenz. Lahir dari kerinduan akan pembaruan hati yang berbalik kepada Allah dan semakin serupa dengan Kristus.',
    image: "/Images/Journey5.webp",
    alt: "Perayaan Natal Kaum Muda dan lahirnya nama MetaGenz pada 11 Desember 2021",
    tilt: "-rotate-1",
    tiltDeg: -1.5,
  },
];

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
        className="pointer-events-none absolute -top-2.5 right-5 w-12 h-5 rotate-3 bg-[#B8A389]/50 shadow-xs z-10"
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

function JourneyLightbox({
  item,
  index,
  onClose,
}: {
  item: (typeof milestones)[number];
  index: number;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const stopBubble = (e: Event) => e.stopPropagation();
    const overlay = overlayRef.current;
    overlay?.addEventListener("wheel", stopBubble, { passive: true });
    overlay?.addEventListener("touchmove", stopBubble, { passive: true });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        closeButtonRef.current?.focus();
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
  }, [onClose]);

  return (
    <motion.div
      ref={overlayRef}
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      role="dialog"
      aria-modal="true"
      aria-label={`Foto perjalanan: ${item.title}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-[#140E0A]/96 flex items-center justify-center overscroll-none px-4 sm:px-6"
    >
      <motion.button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Tutup tampilan foto"
        whileHover={prefersReducedMotion ? undefined : { scale: 1.08, rotate: 90 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        transition={{ type: "spring", stiffness: 360, damping: 20 }}
        className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-11 h-11 flex items-center justify-center rounded-full bg-[#2A211A] border border-white/30 text-[#FDFBF7] hover:bg-[#3A2E25] active:bg-[#1C1612] transition-colors"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </motion.button>

      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: prefersReducedMotion ? 0 : item.tiltDeg }}
        exit={
          prefersReducedMotion
            ? { opacity: 0, transition: { duration: 0.14 } }
            : { opacity: 0, scale: 0.92, y: 10, transition: { duration: 0.18, ease: EASE_EDITORIAL } }
        }
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white shadow-2xl pt-3 px-3 pb-6 md:pt-4 md:px-4 md:pb-7 max-w-[92vw] flex flex-col items-center"
      >
        <ScrapDecoration variant={index} />
        <img
          src={item.image}
          alt={item.alt}
          width={960}
          height={720}
          draggable={false}
          className="block max-h-[60vh] md:max-h-[68vh] max-w-[82vw] md:max-w-[64vw] w-auto h-auto select-none pointer-events-none"
        />
        <div className="mt-4 text-center px-2 max-w-md">
          <p className="font-hand text-[#A84B2E] text-lg md:text-xl">
            {item.date}
          </p>
          <h3 className="font-heading text-lg md:text-xl font-bold text-[#1C1917]">
            {item.title}
          </h3>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function OurJourney() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastOpenedIndexRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });
  const spineProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const handleOpen = (index: number) => {
    lastOpenedIndexRef.current = index;
    setSelectedIndex(index);
  };

  const handleClose = useCallback(() => {
    setSelectedIndex(null);
    const prevIdx = lastOpenedIndexRef.current;
    if (prevIdx !== null) {
      requestAnimationFrame(() => triggerRefs.current[prevIdx]?.focus());
    }
  }, []);

  return (
    <section className="relative py-16 md:py-24 lg:py-28 bg-gradient-to-b from-[#F4ECDF]/70 via-[#FDFBF7] to-[#FDFBF7] overflow-x-clip">
      <div className="container relative z-10 mx-auto px-5 sm:px-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
          className="text-center max-w-xl mx-auto mb-14 md:mb-20"
        >
          <p className="font-hand text-[#A84B2E] text-2xl mb-2">
            Sejak 2018
          </p>
          <h2 className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12]">
            Perjalanan yang{" "}
            <span className="relative italic font-normal inline-block">
              Membentuk Kami.
              <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.3} />
            </span>
          </h2>
          <p className="font-sans text-[#5C5044] mt-4 text-base md:text-lg leading-relaxed">
            Dari sebuah retreat kaum muda sampai lahirnya nama MetaGenz yang kita bawa hari ini.
          </p>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <div ref={timelineRef} className="relative">
            {/* Base dashed timeline guide */}
            <div
              className="absolute top-0 bottom-0 left-4 sm:left-6 md:left-1/2 w-px md:-translate-x-1/2 border-l-2 border-dashed border-[#D97757]/35 z-0"
              aria-hidden="true"
            />
            {/* Live terracotta ink spine drawn downward as the visitor scrolls */}
            {!prefersReducedMotion && (
              <motion.div
                style={{ scaleY: spineProgress }}
                className="absolute top-0 bottom-0 left-4 sm:left-6 md:left-1/2 w-[2px] md:-translate-x-1/2 bg-gradient-to-b from-[#D97757] via-[#A84B2E] to-[#7A331D] origin-top z-10"
                aria-hidden="true"
              />
            )}

            <div className="space-y-14 md:space-y-12">
              {milestones.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <article
                    key={item.date}
                    className="relative grid grid-cols-1 md:grid-cols-2 gap-x-16 lg:gap-x-20 gap-y-5 items-center pl-12 sm:pl-16 md:pl-0 md:py-8"
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={prefersReducedMotion ? false : { scale: 0.3, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ type: "spring", stiffness: 380, damping: 18 }}
                      className="absolute left-4 sm:left-6 md:left-1/2 top-7 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#FDFBF7] border-2 border-[#A84B2E] flex items-center justify-center shadow-xs"
                    >
                      <svg className="w-3.5 h-3.5 text-[#3D352E]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M11 2v9H2v2h9v9h2v-9h9v-2h-9V2z" />
                      </svg>
                    </motion.div>

                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, x: isEven ? -28 : 28, scale: 0.95 }
                      }
                      whileInView={{ opacity: 1, x: 0, scale: 1 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                      className={`${isEven ? "md:order-1 md:justify-end" : "md:order-2 md:justify-start"} flex justify-start`}
                    >
                      <motion.button
                        ref={(el) => {
                          triggerRefs.current[index] = el;
                        }}
                        type="button"
                        onClick={() => handleOpen(index)}
                        aria-label={`Perbesar foto ${item.title} (${item.date})`}
                        whileHover={
                          prefersReducedMotion
                            ? undefined
                            : { rotate: 0, y: -5, scale: 1.02 }
                        }
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 320, damping: 20 }}
                        className={`group relative bg-white border border-[#E2D7C6] shadow-md hover:shadow-xl ${item.tilt} transition-shadow duration-300 w-full max-w-[340px] appearance-none p-0 m-0 text-left`}
                      >
                        <svg
                          aria-hidden="true"
                          className="absolute -top-2.5 left-0 w-full h-2.5 text-[#FDFBF7]"
                          fill="currentColor"
                          viewBox="0 0 100 8"
                        >
                          {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map((cx) => (
                            <circle key={cx} cx={cx} cy="4" r="3" />
                          ))}
                        </svg>
                        <svg
                          aria-hidden="true"
                          className="absolute -bottom-2.5 left-0 w-full h-2.5 text-[#FDFBF7]"
                          fill="currentColor"
                          viewBox="0 0 100 8"
                        >
                          {[5, 15, 25, 35, 45, 55, 65, 75, 85, 95].map((cx) => (
                            <circle key={cx} cx={cx} cy="4" r="3" />
                          ))}
                        </svg>

                        <div className="relative aspect-[4/3] overflow-hidden m-3.5 bg-[#EAE0D0]">
                          <Image
                            src={item.image}
                            alt={item.alt}
                            fill
                            sizes="(min-width: 768px) 340px, 85vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/25 transition-colors duration-300"
                          >
                            <Maximize2 className="w-6 h-6 text-white opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300" />
                          </div>
                        </div>
                      </motion.button>
                    </motion.div>

                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, x: isEven ? 24 : -24 }
                      }
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.65, delay: 0.1, ease: EASE_EDITORIAL }}
                      className={`${isEven ? "md:order-2 md:text-left" : "md:order-1 md:text-right"} text-left`}
                    >
                      <p className="font-hand text-[#A84B2E] text-xl mb-1">
                        {item.date}
                      </p>
                      <h3 className="font-heading text-xl md:text-2xl font-bold text-[#1C1917] mb-2">
                        {item.title}
                      </h3>
                      <p className="font-sans text-sm md:text-base text-[#3D352E] leading-relaxed">
                        {item.description}
                      </p>
                    </motion.div>
                  </article>
                );
              })}
            </div>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center gap-3 mt-12 md:mt-16 pl-12 sm:pl-16 md:pl-0"
          >
            <InkCrossEmblem className="w-10 h-10" color="#A84B2E" />
            <p className="font-hand text-[#5C5044] text-xl text-center">
              ...dan cerita ini terus berlanjut, bersama kamu.
            </p>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {selectedIndex !== null && (
          <JourneyLightbox
            item={milestones[selectedIndex]}
            index={selectedIndex}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
