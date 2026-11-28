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
import { InkUnderline, PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface Vision {
  num: string;
  title: string;
  description: string;
  rotate: number;
  offsetClass: string;
  fastener: FastenerType;
  fastenerColor: string;
  fastenerClass: string;
}

const visions: Vision[] = [
  {
    num: "01",
    title: "Menemukan Identitas",
    description:
      "Membantu anak muda menemukan identitas sejati mereka di dalam Kristus, bukan dari standar dunia.",
    rotate: -1.2,
    offsetClass: "lg:mr-8",
    fastener: "tape",
    fastenerColor: "#D97757",
    fastenerClass: "-top-3 left-6",
  },
  {
    num: "02",
    title: "Bertumbuh Bersama",
    description:
      "Membangun komunitas yang sehat tempat setiap orang bisa saling menguatkan, mendukung, dan bertumbuh dalam iman.",
    rotate: 1.6,
    offsetClass: "lg:ml-6",
    fastener: "pin",
    fastenerColor: "#8C7B6B",
    fastenerClass: "-top-3 right-10",
  },
  {
    num: "03",
    title: "Berdampak",
    description:
      "Mempersiapkan generasi muda menjadi terang dan garam yang membawa dampak positif di lingkungan mereka.",
    rotate: -1.1,
    offsetClass: "lg:mr-4",
    fastener: "paperclip",
    fastenerColor: "#D97757",
    fastenerClass: "-top-5 left-10",
  },
];

export function Connect() {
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

  // Secondary tucked photo fans out smoothly behind the Pengurus portrait as you scroll.
  const tuckedPhotoRotate = useTransform(smoothScroll, [0, 1], [3, 9]);
  const tuckedPhotoX = useTransform(smoothScroll, [0, 1], [10, 26]);
  const tuckedPhotoY = useTransform(smoothScroll, [0, 1], [18, -14]);
  const stampRotate = useTransform(smoothScroll, [0, 1], [-16, 28]);

  const cardHidden = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, x: 24, y: 20, scale: 0.96 };
  const cardVisible = (rotate: number) =>
    shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, y: 0, scale: 1, rotate };
  const fastenerHidden = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.25, y: -12 };
  const fastenerVisible = shouldReduceMotion
    ? { opacity: 1 }
    : { opacity: 1, scale: 1, y: 0 };

  return (
    <section
      ref={sectionRef}
      className="relative py-16 md:py-24 lg:py-28 bg-gradient-to-tr from-[#EFE5D6] via-[#F6F0E6] to-[#FAF5EC] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6 relative">
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky portrait stack works because parent uses overflow-x-clip instead of overflow-hidden. */}
          <div className="relative lg:col-span-5 w-full max-w-sm mx-auto lg:max-w-none lg:sticky lg:top-24">
            {/* Tucked community snapshot peeking behind the main portrait */}
            <motion.div
              aria-hidden="true"
              style={
                shouldReduceMotion
                  ? { rotate: 5 }
                  : { rotate: tuckedPhotoRotate, x: tuckedPhotoX, y: tuckedPhotoY }
              }
              className="hidden sm:block absolute -right-4 top-8 w-[84%] bg-[#FDFBF7] border border-[#E2D7C6] p-3 pb-7 shadow-md z-0 pointer-events-none will-change-transform"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#EAE0D0]">
                <Image
                  src="/Images/memories41.webp"
                  alt=""
                  fill
                  sizes="300px"
                  className="object-cover"
                />
              </div>
              <p className="font-hand text-[#5C5044] text-base text-center mt-2">
                keluarga MetaGenz
              </p>
            </motion.div>

            <PostalStamp
              text="VISI · MISI · METAGENZ GBT BUKIT CARMEL · "
              centerTop="2026"
              centerBottom="2028"
              color="#A84B2E"
              rotate={stampRotate}
              className="hidden sm:block absolute -left-7 -bottom-7 z-30 w-24 h-24 opacity-80"
            />

            <motion.figure
              initial={shouldReduceMotion ? false : { opacity: 0, y: 32, scale: 0.94, rotate: -4 }}
              whileInView={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, rotate: -1.5 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ type: "spring", stiffness: 115, damping: 16 }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : { rotate: 0, y: -6, transition: { type: "spring", stiffness: 280, damping: 18 } }
              }
              className="relative z-10 bg-white border border-[#E2D7C6] p-3 pb-6 md:p-4 md:pb-7 shadow-lg"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none mix-blend-multiply"
                style={{ filter: "url(#paper-grain-dark)" }}
              />

              <motion.div
                aria-hidden="true"
                initial={fastenerHidden}
                whileInView={fastenerVisible}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 460, damping: 14, delay: 0.3 }}
                className="absolute -top-3 left-10 z-20 w-20 h-6 bg-[#D97757]/45 -rotate-2"
              />

              <div className="relative z-10">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#EAE0D0]">
                  <Image
                    src="/Images/connect.webp"
                    alt="Foto pengurus komunitas youth MetaGenz GBT Bukit Carmel periode 2026-2028"
                    fill
                    sizes="(min-width: 1024px) 38vw, 90vw"
                    className="object-cover"
                  />
                </div>

                <figcaption className="px-4 pt-4 text-center">
                  <p className="font-heading text-lg md:text-xl font-bold text-[#1C1917] mb-0.5">
                    Pengurus MetaGenz
                  </p>
                  <p className="font-hand text-[#5C5044] text-lg">
                    Periode 2026-2028
                  </p>
                </figcaption>
              </div>
            </motion.figure>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-start">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
            >
              <p className="font-hand text-[#A84B2E] text-2xl mb-2">
                Visi &amp; Misi
              </p>

              <h2 className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12] mb-6">
                Membangun Generasi yang{" "}
                <span className="relative italic font-normal inline-block">
                  Berakar &amp; Berbuah.
                  <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.32} />
                </span>
              </h2>

              <p className="font-sans text-base md:text-lg text-[#3D352E] mb-10 leading-relaxed">
                Kami percaya masa muda adalah waktu terbaik untuk menanamkan nilai kebenaran. MetaGenz hadir bukan sekadar sebagai tempat berkumpul, melainkan wadah pembentukan karakter dan iman.
              </p>
            </motion.div>

            <div className="space-y-6">
              {visions.map((item, index) => (
                <motion.article
                  key={item.num}
                  initial={cardHidden}
                  whileInView={cardVisible(item.rotate)}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    type: "spring",
                    stiffness: 130,
                    damping: 16,
                    delay: 0.08 + index * 0.12,
                  }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          rotate: 0,
                          y: -6,
                          boxShadow: "0 18px 34px -14px rgba(28, 25, 23, 0.2)",
                          transition: { type: "spring", stiffness: 300, damping: 18 },
                        }
                  }
                  className={`relative bg-white border border-[#E2D7C6] shadow-sm p-5 md:p-6 ${item.offsetClass}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none mix-blend-multiply"
                    style={{ filter: "url(#paper-grain-dark)" }}
                  />

                  <motion.div
                    aria-hidden="true"
                    className={`absolute z-20 ${item.fastenerClass}`}
                    initial={fastenerHidden}
                    whileInView={fastenerVisible}
                    viewport={{ once: true }}
                    transition={{
                      type: "spring",
                      stiffness: 460,
                      damping: 14,
                      delay: 0.24 + index * 0.12,
                    }}
                  >
                    <Fastener type={item.fastener} color={item.fastenerColor} />
                  </motion.div>

                  <div className="relative z-10">
                    <div
                      aria-hidden="true"
                      className="absolute top-0 right-0 w-9 h-9 rounded-full border-2 border-dashed flex items-center justify-center font-hand text-base"
                      style={{
                        borderColor: `${item.fastenerColor}80`,
                        backgroundColor: `${item.fastenerColor}16`,
                        color: "#1C1917",
                      }}
                    >
                      {item.num}
                    </div>

                    <h3 className="font-heading text-lg md:text-xl font-bold text-[#1C1917] mb-2 pr-12">
                      {item.title}
                    </h3>
                    <p className="font-sans text-sm md:text-base text-[#3D352E] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
