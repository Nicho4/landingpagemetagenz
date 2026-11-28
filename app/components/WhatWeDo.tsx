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
import { HandDrawnArrow, InkUnderline, PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const supportingPrograms = [
  {
    index: "02",
    title: "Small Groups",
    description:
      "Kelompok kecil tempat kamu bisa cerita jujur, saling mendoakan, dan ngobrol lebih dalam bersama teman sefrekuensi.",
    image: "/Images/whatwedo2.webp",
    alt: "Diskusi kelompok kecil Small Group pemuda MetaGenz",
    caption: "komunitas kecil, dampak nyata",
    colSpan: "md:col-span-5",
    aspect: "aspect-[4/3]",
    tapeBg: "bg-[#B8A389]/55",
    initialRotate: -1.2,
  },
  {
    index: "03",
    title: "Special Events",
    description:
      "Mulai dari Youth Camp, Retreat, Fellowship, sampai Bakti Sosial. Waktunya membangun kebersamaan sekaligus menjadi berkat bagi sesama.",
    image: "/Images/whatwedo3.webp",
    alt: "Kegiatan Youth Camp dan fellowship komunitas MetaGenz",
    caption: "kenangan yang dibuat bersama",
    colSpan: "md:col-span-7",
    aspect: "aspect-[16/10]",
    tapeBg: "bg-[#D97757]/40",
    initialRotate: 1.2,
  },
];

export function WhatWeDo() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const leftCardY = useTransform(smoothScroll, [0, 1], [18, -18]);
  const rightCardY = useTransform(smoothScroll, [0, 1], [-16, 20]);
  const stampRotate = useTransform(smoothScroll, [0, 1], [-14, 24]);

  return (
    <section
      ref={sectionRef}
      className="relative py-16 md:py-24 bg-gradient-to-br from-[#F6F0E6] via-[#F4ECE0] to-[#EFE5D6] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6 relative">
        <div className="mb-12 md:mb-16 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <motion.span
                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                className="h-[2px] w-8 bg-[#D97757] origin-left"
                aria-hidden="true"
              />
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="font-hand text-[#A84B2E] text-2xl"
              >
                Kegiatan Kami
              </motion.p>
            </div>
            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_EDITORIAL }}
              className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12] max-w-xl"
            >
              Lebih dari sekadar{" "}
              <span className="relative italic font-normal inline-block">
                kumpul-kumpul.
                <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.3} />
              </span>
            </motion.h2>
          </div>

          <div className="flex items-end gap-3">
            <HandDrawnArrow
              className="hidden lg:block w-12 h-9 shrink-0 mb-1"
              color="#A84B2E"
              flip
              delay={0.35}
            />
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE_EDITORIAL }}
              className="font-sans text-[#5C5044] text-sm md:text-base max-w-sm leading-relaxed"
            >
              Tiga ruang utama tempat kita beribadah, saling mengenal lebih dekat, dan melayani bersama di Surabaya.
            </motion.p>
          </div>
        </div>

        {/* Flagship feature: Saturday Service */}
        <motion.article
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
          className="group relative bg-white border border-[#E2D7C6] shadow-md hover:shadow-xl transition-shadow duration-300 mb-8 md:mb-10"
        >
          <PostalStamp
            text="SATURDAY SERVICE · OPENGATE 18.00 · WIB · "
            centerTop="SABTU"
            centerBottom="18.30"
            color="#A84B2E"
            rotate={stampRotate}
            className="hidden md:block absolute -top-9 -right-7 z-30 w-20 h-20 opacity-80"
          />
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.7 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.3 }}
            className="absolute -top-2.5 left-8 w-16 h-5 bg-[#D97757]/45 -rotate-2 z-20"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden bg-[#EAE0D0]">
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
                className="relative w-full h-full"
              >
                <Image
                  src="/Images/whatwedo1.webp"
                  alt="Ibadah Saturday Service pemuda MetaGenz di GBT Bukit Carmel Surabaya"
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140E0A]/30 via-transparent to-transparent"
                />
              </motion.div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div>
                <p className="font-sans text-xs font-semibold tracking-widest uppercase text-[#A84B2E] mb-2">
                  01 · Ibadah Mingguan Utama
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] mb-3">
                  Saturday Service
                </h3>
                <p className="font-sans text-[#3D352E] leading-relaxed text-base">
                  Ibadah youth rutin dengan musik pujian penyembahan yang hangat dan firman yang aplikatif buat keseharian Gen Z. Datang sendiri atau bareng teman, selalu ada tempat buat kamu.
                </p>
              </div>

              <div className="pt-5 border-t border-[#E2D7C6] flex flex-col gap-3">
                <p className="font-hand text-[#5C5044] text-lg">
                  Setiap Sabtu, 18.30 WIB (opengate 18.00)
                </p>
                <motion.a
                  href="#countdown"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="inline-flex items-center justify-center self-start min-h-11 px-5 py-2.5 rounded-md bg-gradient-to-r from-[#B05032] to-[#943E24] text-[#FDFBF7] font-sans text-sm font-semibold shadow-xs hover:from-[#9C4428] hover:to-[#7F341D] active:from-[#7A331D] active:to-[#7A331D] transition-colors"
                >
                  Lihat jadwal &amp; lokasi
                </motion.a>
              </div>
            </div>
          </div>
        </motion.article>

        {/* Supporting pillars: asymmetric 5/7 composition with opposing scroll-linked floating depth */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {supportingPrograms.map((program, idx) => (
            <motion.div
              key={program.index}
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: idx === 0 ? leftCardY : rightCardY }
              }
              className={`will-change-transform ${program.colSpan}`}
            >
              <motion.article
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 28, rotate: program.initialRotate }
                }
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -6, transition: { type: "spring", stiffness: 320, damping: 20 } }
                }
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.65, delay: idx * 0.14, ease: EASE_EDITORIAL }}
                className="group relative bg-white border border-[#E2D7C6] shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col"
              >
                <motion.div
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.7 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 18,
                    delay: 0.25 + idx * 0.14,
                  }}
                  className={`absolute -top-2.5 left-6 w-12 h-5 ${program.tapeBg} -rotate-3 z-20`}
                />

                <div className={`relative overflow-hidden bg-[#EAE0D0] ${program.aspect}`}>
                  <Image
                    src={program.image}
                    alt={program.alt}
                    fill
                    sizes={
                      idx === 0
                        ? "(min-width: 768px) 42vw, 100vw"
                        : "(min-width: 768px) 58vw, 100vw"
                    }
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                </div>

                <div className="p-6 flex flex-col gap-2.5">
                  <p className="font-sans text-xs font-semibold tracking-widest uppercase text-[#A84B2E]">
                    {program.index}
                  </p>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#1C1917]">
                    {program.title}
                  </h3>
                  <p className="font-sans text-[#3D352E] leading-relaxed text-sm sm:text-base">
                    {program.description}
                  </p>
                  <p className="font-hand text-[#5C5044] text-base mt-1">
                    {program.caption}
                  </p>
                </div>
              </motion.article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
