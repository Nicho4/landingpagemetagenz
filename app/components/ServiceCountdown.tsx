"use client";

import { useState, useEffect } from "react";
import { motion, useTransform } from "motion/react";
import { MapPin } from "lucide-react";
import Image from "next/image";
import { useDesktopParallax } from "@/lib/use-desktop-parallax";
import { InkUnderline, PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getNextServiceDiff(): TimeLeft {
  const now = new Date();
  const nextSaturday = new Date(now);
  nextSaturday.setDate(now.getDate() + ((6 - now.getDay() + 7) % 7));

  if (
    now.getDay() === 6 &&
    (now.getHours() > 18 || (now.getHours() === 18 && now.getMinutes() >= 30))
  ) {
    nextSaturday.setDate(now.getDate() + 7);
  }

  nextSaturday.setHours(18, 30, 0, 0);
  const diff = Math.max(0, nextSaturday.getTime() - now.getTime());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function ServiceCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const {
    sectionRef,
    scrollYProgress,
    enabled: parallaxEnabled,
    prefersReducedMotion,
  } = useDesktopParallax<HTMLElement>();

  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const stampRotate = useTransform(scrollYProgress, [0, 1], [-18, 28]);

  // Run the 1s countdown interval only while the countdown section is near the viewport.
  useEffect(() => {
    const section = sectionRef.current;
    const update = () => setTimeLeft(getNextServiceDiff());
    update();

    let timer: ReturnType<typeof setInterval> | null = null;
    const startTicking = () => {
      update();
      if (timer === null) {
        timer = setInterval(update, 1000);
      }
    };
    const stopTicking = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    if (!section || typeof IntersectionObserver === "undefined") {
      startTicking();
      return stopTicking;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startTicking();
        } else {
          stopTicking();
        }
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      stopTicking();
    };
  }, [sectionRef]);

  const units = [
    { label: "Hari", value: timeLeft ? timeLeft.days.toString().padStart(2, "0") : "--" },
    { label: "Jam", value: timeLeft ? timeLeft.hours.toString().padStart(2, "0") : "--" },
    { label: "Menit", value: timeLeft ? timeLeft.minutes.toString().padStart(2, "0") : "--" },
    { label: "Detik", value: timeLeft ? timeLeft.seconds.toString().padStart(2, "0") : "--" },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative py-20 md:py-28 lg:py-32 overflow-hidden flex items-center justify-center bg-[#140E0A]"
    >
      <motion.div
        aria-hidden="true"
        style={parallaxEnabled ? { y: bgY } : undefined}
        className="absolute -inset-y-12 inset-x-0 z-0"
      >
        <Image
          src="/Images/footer.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[center_72%]"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: [
            "linear-gradient(180deg, rgba(20,14,10,0.95) 0%, rgba(34,22,15,0.82) 52%, rgba(20,14,10,0.96) 100%)",
            "linear-gradient(135deg, rgba(168,75,46,0.16) 0%, rgba(168,75,46,0) 55%, rgba(217,119,87,0.12) 100%)",
          ].join(", "),
        }}
      />

      <PostalStamp
        text="GBT BUKIT CARMEL · SURABAYA · METAGENZ · "
        centerTop="SABTU"
        centerBottom="18.30"
        color="#E89B7E"
        rotate={parallaxEnabled ? stampRotate : undefined}
        className="hidden lg:block absolute right-12 bottom-12 z-10 w-24 h-24 opacity-45"
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
        className="relative z-10 container mx-auto px-5 sm:px-6 text-center"
      >
        <p className="font-hand text-[#E89B7E] text-2xl md:text-3xl mb-2">
          Ibadah berikutnya
        </p>

        <h2 className="font-heading text-[clamp(2.4rem,6vw,4.5rem)] font-bold text-[#FDFBF7] leading-[1.06] mb-4">
          <span className="relative inline-block">
            Setiap Sabtu
            <InkUnderline
              color="#E89B7E"
              className="absolute left-0 -bottom-2 w-full h-3"
              delay={0.28}
            />
          </span>
        </h2>

        <p className="font-serif italic text-xl md:text-2xl text-[#D8C9B8] mb-10 md:mb-12">
          Pukul 18.30 WIB (Opengate 18.00 WIB)
        </p>

        <div
          aria-label="Hitung mundur menuju ibadah Sabtu berikutnya"
          className="grid grid-cols-2 sm:flex sm:justify-center sm:items-end gap-y-6 gap-x-6 md:gap-x-10 max-w-sm sm:max-w-none mx-auto mb-12"
        >
          {units.map((item, index) => (
            <motion.div
              key={item.label}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: EASE_EDITORIAL }}
              className="flex items-end justify-center"
            >
              <div className="flex flex-col items-center min-w-[4.5rem] sm:min-w-[5.5rem]">
                <div className="overflow-hidden py-1">
                  <motion.span
                    key={item.value}
                    initial={prefersReducedMotion ? false : { y: -8, opacity: 0.35 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="block font-heading font-bold text-[#FDFBF7] leading-none tabular-nums"
                    style={{ fontSize: "clamp(2.75rem, 8.5vw, 5.75rem)" }}
                  >
                    {item.value}
                  </motion.span>
                </div>

                <span className="mt-2 font-sans text-xs font-semibold tracking-[0.2em] uppercase text-[#D8C9B8]">
                  {item.label}
                </span>
              </div>

              {index !== units.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden sm:block text-[#E89B7E]/60 text-3xl mx-4 md:mx-5 mb-7"
                >
                  :
                </span>
              )}
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col items-center gap-2 mb-8 text-[#F5EFE6]">
          <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-medium">
            <MapPin className="w-4 h-4 shrink-0 text-[#E89B7E]" aria-hidden="true" />
            <span>GBT Bukit Carmel · Jl. Kupang Jaya No.102, Simomulyo, Surabaya</span>
          </div>
          <p className="font-sans text-xs sm:text-sm text-[#D8C9B8]">
            Gratis dan terbuka untuk umum, tanpa perlu mendaftar.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
          <motion.a
            href="https://maps.app.goo.gl/YZFLxaPUyzh1UWrT8?g_st=aw"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="inline-flex items-center justify-center gap-2 min-h-12 rounded-md bg-gradient-to-r from-[#B05032] to-[#943E24] px-6 py-3 font-sans text-sm sm:text-base font-semibold text-[#FDFBF7] shadow-md hover:from-[#9C4428] hover:to-[#7F341D] active:from-[#7A331D] active:to-[#7A331D] transition-colors"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>Buka di Google Maps</span>
          </motion.a>

          <motion.a
            href="https://www.instagram.com/metagenz/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="inline-flex items-center justify-center gap-2 min-h-12 rounded-md border border-[#FDFBF7]/45 bg-[#140E0A]/75 px-6 py-3 font-sans text-sm sm:text-base font-medium text-[#FDFBF7] hover:bg-white/10 hover:border-[#FDFBF7]/75 active:bg-white/15 transition-colors"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-[#E89B7E]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Ikuti @metagenz di Instagram</span>
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
