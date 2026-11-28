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
import { Fastener, type FastenerType } from "./ui/Fastener";
import { InkUnderline } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface Testimonial {
  quote: string;
  author: string;
  initials: string;
  rotate: number;
  gridClass: string;
  fastener: FastenerType;
  fastenerColor: string;
  fastenerClass: string;
  featured?: boolean;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "Dulu sering merasa alone dan nggak punya tujuan. Di MetaGenz aku ketemu teman-teman yang dengerin keluh kesah tanpa ngehakimi. Truly a second home.",
    author: "Hellen",
    initials: "H",
    rotate: -1.8,
    gridClass: "md:col-span-1 lg:col-span-6",
    fastener: "tape",
    fastenerColor: "#D97757",
    fastenerClass: "-top-3 left-10",
  },
  {
    quote:
      "Ibadahnya asik. Khotbahnya related sama apa yang lagi dihadapin di kampus dan tempat kerja.",
    author: "Grace",
    initials: "G",
    rotate: 1.8,
    gridClass: "md:col-span-1 lg:col-span-6 lg:mt-8",
    fastener: "pin",
    fastenerColor: "#D97757",
    fastenerClass: "-top-3 left-9",
  },
  {
    quote: "MetaGenz ngajarin aku bahwa iman bukan soal kesempurnaan.",
    author: "Nicho",
    initials: "N",
    rotate: -1.1,
    gridClass: "md:col-span-2 lg:col-span-7 lg:col-start-2",
    fastener: "paperclip",
    fastenerColor: "#8C7B6B",
    fastenerClass: "-top-5 left-8",
    featured: true,
  },
];

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const topPhotoY = useTransform(smoothScroll, [0, 1], [18, -20]);
  const bottomPhotoY = useTransform(smoothScroll, [0, 1], [-16, 18]);

  const cardVariants = {
    hidden: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 34, scale: 0.94, rotate: 0 },
    visible: (rotate: number) =>
      shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, rotate },
  };

  const fastenerVariants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.25, y: -14 },
    visible: shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-16 md:py-24 bg-gradient-to-b from-[#FDFBF7] via-[#FAF6EE] to-[#F6F0E6] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6 relative">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          >
            <p className="font-hand text-[#A84B2E] text-2xl mb-2">
              Kata mereka
            </p>
            <h2 className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12]">
              Cerita{" "}
              <span className="relative italic font-normal inline-block">
                Nyata.
                <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.3} />
              </span>
            </h2>
          </motion.div>

          {/* Real pinned fellowship snapshot paired with testimonials */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: topPhotoY }}
            className="hidden md:block will-change-transform"
          >
            <motion.figure
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, rotate: 6 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 3 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ type: "spring", stiffness: 130, damping: 18 }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotate: 0, y: -5, scale: 1.04, transition: { type: "spring", stiffness: 280, damping: 20 } }
              }
              className="relative w-44 lg:w-48 bg-white p-2 pb-4 border border-[#E2D7C6] shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-[#D97757]/45 -rotate-2 z-10"
              />
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE0D0]">
                <Image
                  src="/Images/memories12.webp"
                  alt="Kebersamaan fellowship anak muda MetaGenz GBT Bukit Carmel"
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
              <figcaption className="font-hand text-[#5C5044] text-sm text-center mt-1.5">
                hangout &amp; fellowship
              </figcaption>
            </motion.figure>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 md:gap-8 items-start">
          {testimonials.map((item, index) => (
            <motion.figure
              key={item.author}
              custom={item.rotate}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotate: 0,
                      y: -7,
                      boxShadow: "0 20px 36px -14px rgba(28, 25, 23, 0.2)",
                      transition: { type: "spring", stiffness: 300, damping: 18 },
                    }
              }
              viewport={{ once: true, margin: "-50px" }}
              transition={{ type: "spring", stiffness: 120, damping: 16, delay: index * 0.14 }}
              className={`relative bg-white border border-[#E2D7C6] shadow-md p-6 md:p-8 ${item.gridClass}`}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none mix-blend-multiply"
                style={{ filter: "url(#paper-grain-dark)" }}
              />

              {/* Fastener snaps onto the card one beat after the card lands */}
              <motion.div
                aria-hidden="true"
                className={`absolute z-20 ${item.fastenerClass}`}
                variants={fastenerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{
                  type: "spring",
                  stiffness: 460,
                  damping: 14,
                  delay: index * 0.14 + 0.3,
                }}
              >
                <Fastener type={item.fastener} color={item.fastenerColor} />
              </motion.div>

              <div className="relative z-10">
                <span
                  aria-hidden="true"
                  className="absolute -top-4 -left-1 font-serif text-7xl md:text-8xl leading-none select-none"
                  style={{ color: item.fastenerColor, opacity: 0.16 }}
                >
                  &ldquo;
                </span>

                <blockquote
                  className={`relative font-serif italic leading-relaxed text-[#3D352E] mb-6 ${
                    item.featured ? "text-xl md:text-2xl" : "text-lg md:text-xl"
                  }`}
                >
                  {item.quote}
                </blockquote>

                <figcaption className="flex items-center gap-3 border-t border-[#E2D7C6] pt-4">
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 shrink-0 rounded-full border-2 border-dashed flex items-center justify-center font-hand text-lg"
                    style={{
                      borderColor: `${item.fastenerColor}80`,
                      backgroundColor: `${item.fastenerColor}16`,
                      color: "#1C1917",
                      transform: `rotate(${item.rotate > 0 ? -6 : 6}deg)`,
                    }}
                  >
                    {item.initials}
                  </div>
                  <p className="font-hand text-[#1C1917] text-2xl leading-none">
                    {item.author}
                  </p>
                </figcaption>
              </div>
            </motion.figure>
          ))}

          {/* Second real community polaroid tucked beside the bottom featured quote on desktop */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: bottomPhotoY }}
            className="md:col-span-2 lg:col-span-3 w-full max-w-[240px] mx-auto lg:mx-0 lg:mt-4 will-change-transform"
          >
            <motion.figure
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92, rotate: -6 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -2.5 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ type: "spring", stiffness: 130, damping: 18, delay: 0.12 }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotate: 0, y: -5, scale: 1.04, transition: { type: "spring", stiffness: 280, damping: 20 } }
              }
              className="relative bg-white p-2.5 pb-4 border border-[#E2D7C6] shadow-md"
            >
              <span
                aria-hidden="true"
                className="absolute -top-2.5 right-6 w-11 h-4 bg-[#B8A389]/55 rotate-3 z-10"
              />
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE0D0]">
                <Image
                  src="/Images/memories27.webp"
                  alt="Foto jemaat muda MetaGenz di ruang ibadah GBT Bukit Carmel Surabaya"
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              </div>
              <figcaption className="font-hand text-[#5C5044] text-sm text-center mt-1.5">
                rumah kedua kita
              </figcaption>
            </motion.figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
