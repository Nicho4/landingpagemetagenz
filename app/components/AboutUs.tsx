"use client";

import { useState } from "react";
import { ArrowDown } from "lucide-react";
import {
  motion,
  useTransform,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
import Image from "next/image";
import { useDesktopParallax } from "@/lib/use-desktop-parallax";
import { InkUnderline, PostalStamp } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
const hoverTransition: Transition = { type: "spring", stiffness: 280, damping: 20 };

const photoHover: TargetAndTransition = {
  scale: 1.04,
  rotate: 0,
  y: -6,
  boxShadow: "0 24px 40px -12px rgba(28, 25, 23, 0.28)",
  transition: hoverTransition,
};

export function AboutUs() {
  const [hoveredPhoto, setHoveredPhoto] = useState<number | null>(null);
  const {
    sectionRef,
    scrollYProgress,
    enabled: parallaxEnabled,
    prefersReducedMotion,
  } = useDesktopParallax<HTMLElement>();

  // Gentle opposite scroll parallax between the left and right photo columns so photos stay tight and never collide.
  const leftColY = useTransform(scrollYProgress, [0, 1], [-10, 10]);
  const rightColY = useTransform(scrollYProgress, [0, 1], [10, -10]);
  const stampRotate = useTransform(scrollYProgress, [0, 1], [-18, 28]);

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 lg:py-28 bg-gradient-to-b from-[#FDFBF7] via-[#FBF7F0] to-[#F6F0E6] text-[#3D352E] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Text content leads on mobile so readers get context before the collage. */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col justify-center">
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="font-hand text-[#A84B2E] text-2xl mb-2 tracking-wide"
            >
              Siapa MetaGenz?
            </motion.p>

            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_EDITORIAL }}
              className="font-heading text-[clamp(2rem,4.5vw,3.25rem)] font-bold text-[#1C1917] leading-[1.12] mb-6"
            >
              Bukan Sekadar{" "}
              <span className="relative italic font-normal inline-block">
                Rutinitas.
                <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.32} />
              </span>
            </motion.h2>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_EDITORIAL }}
              className="space-y-4 text-[#3D352E] font-sans text-base md:text-lg leading-relaxed"
            >
              <p>
                <strong className="font-semibold text-[#1C1917]">MetaGenz</strong> adalah komunitas youth dari{" "}
                <strong className="font-semibold text-[#1C1917]">GBT Bukit Carmel, Surabaya</strong>, yang berkumpul setiap Sabtu pukul 18.30 WIB di Jl. Kupang Jaya No.102, Simomulyo. Kami percaya datang ke gereja tidak harus terasa kaku atau membosankan.
              </p>
              <p>
                Di sini, kita membicarakan hal-hal nyata yang dihadapi Gen Z setiap hari: quarter-life crisis, kesehatan mental, relasi, hingga cara menemukan tujuan hidup yang sejalan dengan firman Tuhan.
              </p>
              <p>
                <em className="font-serif text-[#1C1917]">No judgment, just love.</em> Ini rumah buat kamu yang sedang mencari jawaban, atau sekadar butuh tempat bertumbuh bersama teman yang peduli.
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: 0.24, ease: EASE_EDITORIAL }}
              className="mt-7 flex flex-wrap gap-3"
            >
              <motion.a
                href="#program"
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.01 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="group inline-flex items-center gap-2 min-h-11 px-5 py-2.5 rounded-md border border-[#6B6055]/45 text-[#1C1917] font-sans text-sm font-semibold hover:bg-[#F6F0E6] active:bg-[#EAE0D0] transition-colors"
              >
                <span>Lihat kegiatan mingguan</span>
                <ArrowDown
                  className="w-4 h-4 text-[#A84B2E] transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.a>
              <motion.a
                href="#faq"
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="group inline-flex items-center gap-1.5 min-h-11 px-4 py-2.5 font-sans text-sm font-semibold text-[#A84B2E] underline underline-offset-4 hover:text-[#8E3D24] transition-colors"
              >
                <span>Baru pertama kali datang?</span>
                <ArrowDown
                  className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </motion.a>
            </motion.div>
          </div>

          <div className="order-2 lg:order-1 lg:col-span-6 w-full max-w-lg mx-auto lg:max-w-none">
            <div className="grid grid-cols-[1.06fr_0.94fr] gap-0 items-start">
              {/* Left column: primary community photo shifted slightly lower + rotating postal stamp below */}
              <motion.div
                style={parallaxEnabled ? { y: leftColY } : undefined}
                className={`flex flex-col items-start gap-3 sm:gap-5 pt-6 sm:pt-10 lg:pt-12 ${
                  hoveredPhoto === 1 ? "relative z-40" : "relative z-10"
                }`}
              >
                <div
                  onMouseEnter={() => setHoveredPhoto(1)}
                  onMouseLeave={() => setHoveredPhoto((cur) => (cur === 1 ? null : cur))}
                  className="w-full"
                >
                  <motion.figure
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, rotate: -5 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: -2.5 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ type: "spring", stiffness: 130, damping: 18 }}
                    whileHover={prefersReducedMotion ? undefined : photoHover}
                    className="relative bg-white p-2 sm:p-2.5 shadow-md border border-[#E2D7C6]/80"
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={prefersReducedMotion ? false : { scaleY: 0, opacity: 0 }}
                      whileInView={{ scaleY: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: 0.32 }}
                      className="absolute -top-2.5 left-5 w-12 sm:w-14 h-4 sm:h-5 bg-[#D97757]/40 -rotate-3 z-10 origin-top"
                    />
                    <div className="overflow-hidden">
                      <Image
                        src="/Images/aboutus1.webp"
                        alt="Kebersamaan ibadah pemuda MetaGenz GBT Bukit Carmel Surabaya"
                        width={500}
                        height={625}
                        sizes="(min-width: 1024px) 26vw, 52vw"
                        className="w-full h-auto block"
                      />
                    </div>
                  </motion.figure>
                </div>

                <div className="pl-3 sm:pl-6">
                  <PostalStamp
                    text="YOUTH MINISTRY · GBT BUKIT CARMEL · SBY · "
                    centerTop="EST."
                    centerBottom="2021"
                    color="#A84B2E"
                    rotate={parallaxEnabled ? stampRotate : undefined}
                    className="w-20 h-20 sm:w-24 sm:h-24 opacity-80"
                  />
                </div>
              </motion.div>

              {/* Right column: gently tucked inward so white polaroid borders kiss/overlap slightly without covering faces */}
              <motion.div
                style={parallaxEnabled ? { y: rightColY } : undefined}
                className={`flex flex-col -ml-3 sm:-ml-4 ${
                  hoveredPhoto === 2 || hoveredPhoto === 3 ? "relative z-40" : "relative z-20"
                }`}
              >
                <div
                  onMouseEnter={() => setHoveredPhoto(2)}
                  onMouseLeave={() => setHoveredPhoto((cur) => (cur === 2 ? null : cur))}
                  className={hoveredPhoto === 2 ? "relative z-40" : "relative z-10"}
                >
                  <motion.figure
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9, rotate: 6 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: 2.5 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ type: "spring", stiffness: 130, damping: 18, delay: 0.14 }}
                    whileHover={prefersReducedMotion ? undefined : photoHover}
                    className="relative bg-white p-2 sm:p-2.5 shadow-md border border-[#E2D7C6]/80"
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={prefersReducedMotion ? false : { scaleY: 0, opacity: 0 }}
                      whileInView={{ scaleY: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: 0.44 }}
                      className="absolute -top-2 right-4 w-11 sm:w-12 h-4 sm:h-5 bg-[#B8A389]/50 rotate-4 z-10 origin-top"
                    />
                    <div className="overflow-hidden">
                      <Image
                        src="/Images/aboutus3.webp"
                        alt="Tim pelayanan anak muda MetaGenz bekerja sama dalam ibadah"
                        width={500}
                        height={625}
                        sizes="(min-width: 1024px) 22vw, 44vw"
                        className="w-full h-auto block"
                      />
                    </div>
                  </motion.figure>
                </div>

                <div
                  onMouseEnter={() => setHoveredPhoto(3)}
                  onMouseLeave={() => setHoveredPhoto((cur) => (cur === 3 ? null : cur))}
                  className={`-mt-2.5 sm:-mt-4 -ml-1 sm:-ml-2 ${
                    hoveredPhoto === 3 ? "relative z-40" : "relative z-20"
                  }`}
                >
                  <motion.figure
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, rotate: -5 }}
                    whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ type: "spring", stiffness: 130, damping: 18, delay: 0.24 }}
                    whileHover={prefersReducedMotion ? undefined : photoHover}
                    className="relative bg-white p-2 sm:p-2.5 shadow-lg border border-[#E2D7C6]/80"
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={prefersReducedMotion ? false : { scale: 0, y: -8 }}
                      whileInView={{ scale: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 450, damping: 16, delay: 0.52 }}
                      className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#3D352E] rounded-full shadow z-10"
                    />
                    <div className="overflow-hidden">
                      <Image
                        src="/Images/aboutus2.webp"
                        alt="Teman-teman komunitas MetaGenz berbincang hangat setelah ibadah"
                        width={500}
                        height={625}
                        sizes="(min-width: 1024px) 22vw, 44vw"
                        className="w-full h-auto block"
                      />
                    </div>
                    <figcaption className="font-hand text-[#5C5044] text-base mt-1.5 text-center">
                      bareng terus
                    </figcaption>
                  </motion.figure>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
