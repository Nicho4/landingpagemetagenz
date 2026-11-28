"use client";

import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { EditorialTicket, InkUnderline } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const faqs = [
  {
    id: "faq-jadwal",
    question: "Kapan dan di mana ibadah youth MetaGenz diadakan?",
    answer:
      "Ibadah youth MetaGenz diadakan setiap hari Sabtu pukul 18.30 WIB dengan opengate pukul 18.00 WIB di GBT Bukit Carmel, Jl. Kupang Jaya No.102, Simomulyo, Kec. Sukomanunggal, Surabaya.",
  },
  {
    id: "faq-sendiri",
    question: "Apakah boleh datang sendiri atau baru pertama kali ke MetaGenz?",
    answer:
      "Boleh. Kamu bisa datang sendiri maupun mengajak teman tanpa harus sudah mengenal siapa pun sebelumnya. Tim dan jemaat MetaGenz siap menyambut dari pintu masuk saat opengate pukul 18.00 WIB.",
  },
  {
    id: "faq-siapa",
    question: "Siapa saja yang bisa ikut komunitas MetaGenz?",
    answer:
      "MetaGenz terbuka bagi generasi muda dan Gen Z di Surabaya, baik pelajar, mahasiswa, maupun pekerja muda yang ingin bertumbuh dalam iman dan menemukan komunitas yang mendukung.",
  },
  {
    id: "faq-gratis",
    question: "Apakah ibadah Sabtu MetaGenz perlu mendaftar atau berbayar?",
    answer:
      "Ibadah rutin Sabtu MetaGenz gratis dan tidak memerlukan pendaftaran sebelumnya. Kamu cukup langsung hadir di GBT Bukit Carmel, Jl. Kupang Jaya No.102, Surabaya.",
  },
  {
    id: "faq-smallgroup",
    question: "Bagaimana cara ikut Small Group atau menghubungi pengurus MetaGenz?",
    answer:
      "Kamu bisa langsung berkenalan dengan pengurus setelah ibadah Sabtu selesai atau mengirim pesan langsung lewat Instagram resmi @metagenz.",
  },
];

export function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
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

  const polaroidY = useTransform(smoothScroll, [0, 1], [14, -14]);

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 bg-gradient-to-br from-[#F6F0E6] via-[#F4ECDF] to-[#EFE5D6] border-t border-[#E2D7C6] overflow-x-clip"
    >
      <div className="container mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
            >
              <p className="font-hand text-[#A84B2E] text-2xl mb-2">
                Info untuk pendatang baru
              </p>
              <h2 className="font-heading text-[clamp(1.9rem,4vw,2.75rem)] font-bold text-[#1C1917] leading-[1.15] mb-5">
                Hal yang Sering{" "}
                <span className="relative italic font-normal inline-block">
                  Ditanyakan.
                  <InkUnderline className="absolute left-0 -bottom-2 w-full h-3" delay={0.3} />
                </span>
              </h2>
              <p className="font-sans text-[#5C5044] text-base leading-relaxed">
                Masih ragu sebelum datang ke ibadah Sabtu? Jawaban singkat di sini membantu kamu menyiapkan kunjungan pertama ke GBT Bukit Carmel.
              </p>
            </motion.div>

            {/* Real pinned MetaGenz snapshot + perforated service pass ticket */}
            <motion.div
              style={prefersReducedMotion ? undefined : { y: polaroidY }}
              className="max-w-[260px] will-change-transform"
            >
              <motion.figure
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, rotate: -4 }}
                whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: -1.5 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ type: "spring", stiffness: 130, damping: 18 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { rotate: 0, y: -4, scale: 1.03, transition: { type: "spring", stiffness: 280, damping: 20 } }
                }
                className="relative bg-white p-2.5 pb-4 border border-[#E2D7C6] shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#D97757]/45 -rotate-2 z-10"
                />
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE0D0]">
                  <Image
                    src="/Images/memories34.webp"
                    alt="Suasana penuh tawa komunitas youth MetaGenz di GBT Bukit Carmel Surabaya"
                    fill
                    sizes="260px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="font-hand text-[#5C5044] text-base text-center mt-2">
                  Sampai jumpa Sabtu ini!
                </figcaption>
              </motion.figure>
            </motion.div>

            <EditorialTicket />
          </div>

          <div className="lg:col-span-8 divide-y divide-[#D9CEBC] border-y border-[#D9CEBC]">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_EDITORIAL }}
                  className="py-1"
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`${item.id}-panel`}
                      className="w-full flex items-center justify-between gap-4 min-h-14 py-3.5 text-left font-heading text-lg sm:text-xl font-bold text-[#1C1917] hover:text-[#A84B2E] transition-colors"
                    >
                      <span>{item.question}</span>
                      <motion.span
                        aria-hidden="true"
                        animate={prefersReducedMotion ? undefined : { rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.22 }}
                        className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center font-sans text-base font-semibold transition-colors ${
                          isOpen
                            ? "bg-[#A84B2E] border-[#A84B2E] text-[#FDFBF7]"
                            : "border-[#6B6055]/45 text-[#3D352E]"
                        }`}
                      >
                        +
                      </motion.span>
                    </button>
                  </h3>

                  {/* Keep answers mounted in CSS grid rows so crawlers see full SSR HTML while animating smoothly. */}
                  <div
                    id={`${item.id}-panel`}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-8 font-sans text-sm sm:text-base text-[#3D352E] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
