"use client";

import { useState, useEffect, useRef, memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Loader2, PenLine, Pin, RefreshCw } from "lucide-react";
import type { GuestNote, NoteColor, WashiPos } from "./DindingKenangan";
import { HandDrawnArrow } from "./ui/ScrapbookGraphics";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
const MAX_CHARS = 140;
const MAX_NAME_CHARS = 40;
const INITIAL_SHOW = 9;

const COLOR_CLASSES: Record<NoteColor, string> = {
  cream: "bg-[#FDFBF7]",
  blush: "bg-[#FAF0EB]",
  warm: "bg-[#F6F0E6]",
};

const CORNER_SHADE: Record<NoteColor, string> = {
  cream: "#E5D9C5",
  blush: "#E8D3C4",
  warm: "#E3D4B9",
};

const WASHI_X: Record<WashiPos, string> = {
  left: "left-3",
  center: "left-[40%]",
  right: "right-3",
};

const PIN_X: Record<WashiPos, string> = {
  left: "left-4",
  center: "left-1/2 -translate-x-1/2",
  right: "right-4",
};

const WASHI_TEXTURE = {
  backgroundImage:
    "repeating-linear-gradient(50deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 1.5px, transparent 1.5px, transparent 4px)",
  boxShadow: "0 2px 3px rgba(0,0,0,0.08)",
};

function seedFromId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h << 5) - h + id.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// Deterministic paper crease gradients per note id so cards do not flicker across renders.
function paperTexture(id: string): { backgroundImage: string; backgroundBlendMode: string } {
  const s = seedFromId(id);
  const angle1 = 15 + (s % 50);
  const angle2 = 95 + ((s >> 3) % 55);
  const angle3 = 145 + ((s >> 6) % 60);
  const pos1 = 12 + (s % 20);
  const pos2 = 42 + ((s >> 4) % 22);
  const pos3 = 68 + ((s >> 8) % 20);
  const grainX1 = 15 + (s % 55);
  const grainY1 = 15 + ((s >> 2) % 55);

  const crease = (angle: number, pos: number, strength: number) =>
    `linear-gradient(${angle}deg, transparent ${pos - 1.4}%, rgba(0,0,0,${strength}) ${pos}%, rgba(255,255,255,${strength * 8}) ${pos + 0.6}%, transparent ${pos + 1.8}%)`;

  return {
    backgroundImage: [
      crease(angle1, pos1, 0.045),
      crease(angle2, pos2, 0.04),
      crease(angle3, pos3, 0.03),
      `radial-gradient(ellipse at ${grainX1}% ${grainY1}%, rgba(0,0,0,0.03) 0%, transparent 45%)`,
      `radial-gradient(ellipse at ${100 - grainX1}% ${100 - grainY1}%, rgba(0,0,0,0.025) 0%, transparent 40%)`,
    ].join(", "),
    backgroundBlendMode: "multiply, multiply, multiply, multiply, multiply",
  };
}

// Memoized so keystrokes in the message form below never recompute card textures.
const NoteCard = memo(function NoteCard({
  note,
  index,
  reduceMotion,
}: {
  note: GuestNote;
  index: number;
  reduceMotion: boolean;
}) {
  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { scale: 0.85, opacity: 0, y: 18, rotate: note.rotation - 6 }}
      whileInView={{ scale: 1, opacity: 1, y: 0, rotate: reduceMotion ? 0 : note.rotation }}
      viewport={{ once: true, margin: "-40px" }}
      exit={{ scale: 0.85, opacity: 0 }}
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotate: 0,
              y: -6,
              scale: 1.02,
              boxShadow: "0 16px 28px rgba(0,0,0,0.16)",
            }
      }
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay: Math.min(index * 0.05, 0.35),
      }}
      className={`relative p-4 shadow-sm border border-black/5 ${COLOR_CLASSES[note.colorVariant]}`}
      style={paperTexture(note.id)}
    >
      {note.attachment === "washi" && (
        <div
          aria-hidden="true"
          className={`absolute -top-2.5 ${WASHI_X[note.attachmentPos]} w-11 h-[18px] ${note.attachmentColor} -rotate-1 z-10 pointer-events-none`}
          style={WASHI_TEXTURE}
        />
      )}

      {note.attachment === "pin" && (
        <div aria-hidden="true" className={`absolute -top-3 ${PIN_X[note.attachmentPos]} z-10 pointer-events-none`}>
          <Pin
            className="w-4 h-4 drop-shadow-sm"
            style={{ color: "#A84B2E", transform: "rotate(-25deg)" }}
            fill="#A84B2E"
            strokeWidth={1.5}
          />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 pointer-events-none"
        style={{
          width: 0,
          height: 0,
          borderStyle: "solid",
          borderWidth: "0 0 13px 13px",
          borderColor: `transparent transparent ${CORNER_SHADE[note.colorVariant]} transparent`,
        }}
      />

      <p className="font-hand text-[#1C1917] leading-snug text-lg mb-3 mt-1 break-words">
        {note.message}
      </p>

      <p className="font-sans text-[#5C5044] text-xs font-medium tracking-wide">
        {note.name}
      </p>
    </motion.article>
  );
});

function HandDrawnUnderline({ animate }: { animate: boolean }) {
  return (
    <svg viewBox="0 0 160 14" className="w-28 md:w-36 h-auto mt-1.5" aria-hidden="true">
      <motion.path
        d="M3 8.5C28 3 55 2 82 6C110 10 132 4 157 7"
        fill="none"
        stroke="#D97757"
        strokeWidth={3}
        strokeLinecap="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        whileInView={animate ? { pathLength: 1, opacity: 1 } : undefined}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: "easeInOut", delay: 0.2 }}
      />
    </svg>
  );
}

const CONFETTI_PIECES = [
  { x: -38, y: -22, rotate: -40, color: "#D97757" },
  { x: 34, y: -24, rotate: 24, color: "#B8A389" },
  { x: -24, y: 18, rotate: 65, color: "#E7B896" },
  { x: 38, y: 16, rotate: -55, color: "#A84B2E" },
  { x: -10, y: -36, rotate: 14, color: "#C9B896" },
  { x: 14, y: -38, rotate: -18, color: "#E7B896" },
];

function SuccessConfetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-8 w-0 h-0">
      {CONFETTI_PIECES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block w-1.5 h-2.5 rounded-[1px]"
          style={{ backgroundColor: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 0.85, delay: i * 0.03, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

function StampButton({
  disabled,
  loading,
  reduceMotion,
}: {
  disabled: boolean;
  loading: boolean;
  reduceMotion: boolean;
}) {
  return (
    <motion.button
      type="submit"
      disabled={disabled}
      whileHover={disabled || reduceMotion ? undefined : { rotate: 0, scale: 1.03, y: -1 }}
      whileTap={disabled || reduceMotion ? undefined : { scale: 0.93, rotate: -2 }}
      transition={{ type: "spring", stiffness: 420, damping: 18 }}
      className="group self-start min-h-11 -rotate-1 rounded-xs transition-colors disabled:opacity-45"
    >
      <span className="block border-2 border-[#A84B2E] p-0.5">
        <span className="flex items-center justify-center gap-2 border border-[#A84B2E]/50 px-5 py-2.5 bg-white group-hover:bg-[#FDF5F1] group-active:bg-[#F7E7DF] transition-colors">
          {loading && <Loader2 className="w-4 h-4 animate-spin text-[#A84B2E]" aria-hidden="true" />}
          <span className="font-heading uppercase tracking-[0.14em] text-[#A84B2E] text-xs font-bold">
            {loading ? "Mengirim..." : "Tempel Catatanku"}
          </span>
        </span>
      </span>
    </motion.button>
  );
}

function LoadMoreButton({
  count,
  onClick,
  reduceMotion,
}: {
  count: number;
  onClick: () => void;
  reduceMotion: boolean;
}) {
  return (
    <div className="flex justify-center mt-7">
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={reduceMotion ? undefined : { y: -2, scale: 1.03 }}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 20 }}
        className="relative inline-flex items-center justify-center min-h-11 bg-[#FDFBF7] px-6 py-2.5 shadow-sm border border-[#6B6055]/45 hover:bg-white active:bg-[#F6F0E6] transition-colors"
      >
        <span
          aria-hidden="true"
          className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3.5 bg-[#D97757]/35"
        />
        <span className="font-sans text-[#A84B2E] text-sm font-semibold">
          Lihat kenangan lainnya (+{count})
        </span>
      </motion.button>
    </div>
  );
}

export function DindingKenanganBoard({
  initialNotes,
  initialLoadFailed = false,
}: {
  initialNotes: GuestNote[];
  initialLoadFailed?: boolean;
}) {
  const prefersReducedMotion = !!useReducedMotion();
  const [notes, setNotes] = useState<GuestNote[]>(initialNotes);
  const [boardLoading, setBoardLoading] = useState(false);
  const [boardError, setBoardError] = useState(
    initialLoadFailed ? "Gagal memuat catatan dari server. Coba muat ulang." : ""
  );

  const [showAll, setShowAll] = useState(false);
  const [formName, setFormName] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formWebsite, setFormWebsite] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const successTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sectionRef = useRef<HTMLElement>(null);
  const dummyHistoryPushed = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(successTimer.current);
    };
  }, []);

  // Absorb Android Chrome/WebView accidental back navigation triggered when dismissing the keyboard.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let blurCheckId: ReturnType<typeof setTimeout> | undefined;

    const isFieldElement = (el: EventTarget | null): el is HTMLElement =>
      el instanceof HTMLElement && (el.tagName === "TEXTAREA" || el.tagName === "INPUT");

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target;
      if (!isFieldElement(target) || !section.contains(target)) return;
      if (blurCheckId) clearTimeout(blurCheckId);
      if (dummyHistoryPushed.current) return;

      window.history.pushState({ guestbookGuard: true }, "", window.location.href);
      dummyHistoryPushed.current = true;
    };

    const handleFocusOut = () => {
      blurCheckId = setTimeout(() => {
        const active = document.activeElement;
        if (isFieldElement(active) && section.contains(active)) return;
        dummyHistoryPushed.current = false;
      }, 0);
    };

    const handlePopState = () => {
      if (!dummyHistoryPushed.current) return;
      dummyHistoryPushed.current = false;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    window.addEventListener("popstate", handlePopState);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      window.removeEventListener("popstate", handlePopState);
      if (blurCheckId) clearTimeout(blurCheckId);
    };
  }, []);

  const handleReloadBoard = async () => {
    setBoardLoading(true);
    setBoardError("");
    try {
      const res = await fetch("/api/notes");
      if (!res.ok) throw new Error("Gagal memuat catatan.");
      const data = await res.json();
      setNotes(Array.isArray(data?.notes) ? data.notes : []);
    } catch {
      setBoardError("Gagal memuat catatan dari server. Periksa koneksi lalu coba lagi.");
    } finally {
      setBoardLoading(false);
    }
  };

  const visibleNotes = showAll ? notes : notes.slice(0, INITIAL_SHOW);
  const extraCount = notes.length - INITIAL_SHOW;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formMessage.trim()) {
      setSubmitError("Tulis dulu cerita singkatmu sebelum mengirim.");
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          message: formMessage,
          website: formWebsite,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gagal mengirim pesan. Coba lagi sebentar.");
      }

      setFormName("");
      setFormMessage("");
      setSubmitted(true);
      successTimer.current = setTimeout(() => setSubmitted(false), 7000);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim pesan. Coba lagi sebentar."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} className="relative py-16 md:py-24 bg-gradient-to-b from-[#F6F0E6]/75 via-[#FDFBF7] to-[#F6F0E6]/85 overflow-x-clip">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "url('/Images/background.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.1,
          mixBlendMode: "multiply",
        }}
      />

      <div className="container mx-auto px-5 sm:px-6 relative z-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          className="mb-10 md:mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="font-hand text-[#A84B2E] text-2xl mb-2">
              Giliran kamu
            </p>
            <h2 className="font-heading text-[clamp(2rem,4.5vw,3.15rem)] font-bold text-[#1C1917] leading-[1.12]">
              Dinding <span className="italic font-normal">Kenangan</span>
            </h2>
            <HandDrawnUnderline animate={!prefersReducedMotion} />
            <p className="font-sans text-[#5C5044] mt-3 text-base md:text-lg max-w-lg leading-relaxed">
              Bukan cuma tim dokumentasi yang menyimpan cerita. Tulis juga kenangan atau doamu untuk komunitas MetaGenz di papan ini.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 pb-1">
            <span className="font-hand text-base text-[#5C5044]">
              tempel ceritamu di sini
            </span>
            <HandDrawnArrow className="w-12 h-9" color="#A84B2E" delay={0.4} />
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
          className="relative rounded-sm p-4 sm:p-6 md:p-7"
          style={{
            backgroundColor: "#D9C9AE",
            backgroundImage: [
              "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.2), transparent 55%)",
              "radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.14), transparent 60%)",
              "linear-gradient(160deg, #E1D3BC 0%, #D9C9AE 48%, #CCB99B 100%)",
            ].join(", "),
            boxShadow:
              "inset 0 3px 14px rgba(0,0,0,0.16), inset 0 0 0 1px rgba(0,0,0,0.1), 0 18px 40px -20px rgba(56,42,24,0.3)",
          }}
        >
          {boardLoading ? (
            <div role="status" aria-live="polite" className="py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-5">
                {[-2, 1.5, -1].map((rot, i) => (
                  <div
                    key={i}
                    style={{ transform: `rotate(${rot}deg)` }}
                    className="bg-[#FDFBF7]/90 border border-black/5 p-5 shadow-xs space-y-3"
                  >
                    <div className="h-3.5 w-4/5 bg-[#E2D7C6] rounded-xs animate-pulse" />
                    <div className="h-3.5 w-3/5 bg-[#E2D7C6] rounded-xs animate-pulse" />
                    <div className="h-2.5 w-1/3 bg-[#EAE0D0] rounded-xs animate-pulse mt-4" />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2.5 font-sans text-sm font-medium text-[#3D352E]">
                <Loader2 className="w-4 h-4 animate-spin text-[#A84B2E]" aria-hidden="true" />
                <span>Memuat catatan Dinding Kenangan...</span>
              </div>
            </div>
          ) : boardError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 py-10 px-4 text-center bg-[#FDFBF7] border border-[#E2D7C6]"
            >
              <div className="flex items-center gap-2 text-[#9B1C1C] font-sans text-sm font-semibold">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{boardError}</span>
              </div>
              <button
                type="button"
                onClick={handleReloadBoard}
                className="inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-md bg-[#A84B2E] text-[#FDFBF7] font-sans text-sm font-semibold hover:bg-[#8E3D24] transition-colors"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Muat ulang catatan</span>
              </button>
            </div>
          ) : notes.length === 0 ? (
            <div className="py-10 px-4 text-center bg-[#FDFBF7]/90 border border-[#E2D7C6]">
              <p className="font-sans text-[#3D352E] text-base font-medium">
                Belum ada kenangan yang tampil di papan.
              </p>
              <p className="font-sans text-[#5C5044] text-sm mt-1">
                Gunakan formulir di bawah untuk menjadi yang pertama menulis catatan.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                <AnimatePresence>
                  {visibleNotes.map((note, idx) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      index={idx}
                      reduceMotion={prefersReducedMotion}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {!showAll && extraCount > 0 && (
                <LoadMoreButton
                  count={extraCount}
                  onClick={() => setShowAll(true)}
                  reduceMotion={prefersReducedMotion}
                />
              )}
            </>
          )}
        </motion.div>

        {!boardError && (
          <p className="font-sans text-[#5C5044] text-sm font-medium text-right mt-3 mb-12 md:mb-16 pr-1 tabular-nums">
            {notes.length} kenangan terkumpul
          </p>
        )}

        {/* Keep this container transform-free so iOS Safari does not break scroll-into-view on keyboard open. */}
        <div className="max-w-lg mx-auto">
          <div className="relative bg-white border border-[#E2D7C6] shadow-md p-6 md:p-8">
            <div
              aria-hidden="true"
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-[#D97757]/35 rotate-1"
            />

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative py-8 text-center flex flex-col items-center gap-3"
                >
                  {!prefersReducedMotion && <SuccessConfetti />}
                  <div className="w-12 h-12 bg-[#F6F0E6] border border-[#E2D7C6] flex items-center justify-center relative z-10">
                    <Check className="w-5 h-5 text-[#A84B2E]" strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <p className="font-heading text-xl font-bold text-[#1C1917]">
                    Terima kasih sudah menulis
                  </p>
                  <p className="font-sans text-[#3D352E] text-sm leading-relaxed max-w-xs">
                    Pesan kamu sudah masuk dan akan tampil di papan setelah ditinjau tim MetaGenz.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 min-h-11 px-4 py-2 font-sans text-sm font-semibold text-[#A84B2E] underline underline-offset-4 hover:text-[#8E3D24]"
                  >
                    Tulis pesan lain
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-5"
                >
                  <div className="flex items-center gap-2">
                    <PenLine className="w-4 h-4 text-[#A84B2E]" strokeWidth={2} aria-hidden="true" />
                    <h3 className="font-heading text-lg font-bold text-[#1C1917]">
                      Tulis kenangan kamu
                    </h3>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="memory-message"
                        className="font-sans text-sm font-semibold text-[#3D352E]"
                      >
                        Pesan atau cerita singkat <span className="text-[#A84B2E]">*</span>
                      </label>
                      <span
                        id="memory-char-count"
                        className={`font-sans text-xs font-medium tabular-nums ${
                          formMessage.length >= MAX_CHARS * 0.85
                            ? "text-[#A84B2E]"
                            : "text-[#5C5044]"
                        }`}
                      >
                        {formMessage.length} / {MAX_CHARS}
                      </span>
                    </div>
                    <textarea
                      id="memory-message"
                      name="message"
                      value={formMessage}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_CHARS) {
                          setFormMessage(e.target.value);
                          if (submitError) setSubmitError("");
                        }
                      }}
                      placeholder="Tulis cerita singkat atau kesanmu di MetaGenz..."
                      rows={4}
                      required
                      aria-invalid={Boolean(submitError)}
                      aria-describedby={submitError ? "memory-char-count memory-error" : "memory-char-count"}
                      className="w-full scroll-mb-24 bg-[#FDFBF7] font-hand text-[#1C1917] text-lg placeholder:text-[#6B6055] border border-[#D4C5B0] rounded-xs px-3.5 py-2.5 resize-none focus:border-[#A84B2E] transition-colors leading-relaxed"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="memory-name"
                      className="block font-sans text-sm font-semibold text-[#3D352E] mb-1.5"
                    >
                      Nama panggilan (opsional)
                    </label>
                    {/* Keep text-base (16px) on mobile so iOS Safari does not auto-zoom on focus. */}
                    <input
                      id="memory-name"
                      name="name"
                      type="text"
                      maxLength={MAX_NAME_CHARS}
                      autoComplete="given-name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value.slice(0, MAX_NAME_CHARS))}
                      placeholder="Kosongkan jika ingin tampil sebagai Anonim"
                      className="w-full scroll-mb-24 bg-[#FDFBF7] font-sans text-base md:text-sm text-[#1C1917] placeholder:text-[#6B6055] border border-[#D4C5B0] rounded-xs px-3.5 py-2.5 focus:border-[#A84B2E] transition-colors"
                    />
                  </div>

                  {/* Off-screen honeypot field to catch automated spam bots without bothering visitors. */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
                  >
                    <label htmlFor="memory-website">Jangan diisi</label>
                    <input
                      id="memory-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formWebsite}
                      onChange={(e) => setFormWebsite(e.target.value)}
                    />
                  </div>

                  {submitError && (
                    <motion.div
                      id="memory-error"
                      role="alert"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-2 rounded-xs bg-[#FBEAE8] border border-[#E5B4AE] text-[#9B1C1C] px-3.5 py-2.5 font-sans text-sm"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </motion.div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                    <StampButton
                      disabled={isSubmitting}
                      loading={isSubmitting}
                      reduceMotion={prefersReducedMotion}
                    />
                    <p className="font-sans text-[#5C5044] text-xs leading-relaxed">
                      Pesanmu akan tampil di papan setelah ditinjau tim MetaGenz.
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
