"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeftRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const FOUNDER_SLIDES = [
  {
    id: "apresentacao",
    tabLabel: "Diretoria",
    imageUrl: "/images/equipe/socios-apresentacao.jpg",
    alt: "Diretoria da S.Paulo Construtora no escritório em Teresina",
    objectPosition: "55% 18%",
    eyebrow: "Diretoria · S.Paulo Construtora",
    title: "Gestão próxima & engenharia de excelência",
    caption:
      "Atendimento acolhedor, transparência em cada decisão e acompanhamento técnico do projeto às chaves.",
  },
  {
    id: "projetos",
    tabLabel: "Nos Projetos",
    imageUrl: "/images/equipe/socios-projetos.jpg",
    alt: "Diretoria da S.Paulo Construtora analisando plantas e projetos arquitetônicos",
    objectPosition: "52% 18%",
    eyebrow: "Planejamento & Execução · Teresina",
    title: "Cada planta revisada nos mínimos detalhes",
    caption:
      "Alinhamos estética, viabilidade financeira e precisão estrutural antes mesmo de iniciar a fundação.",
  },
] as const;

export function FoundersHeroStage({
  scrollProgress,
}: {
  scrollProgress: MotionValue<number>;
}) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState<0 | 1>(0);

  const primary = FOUNDER_SLIDES[activeIdx];
  const secondary = FOUNDER_SLIDES[activeIdx === 0 ? 1 : 0];

  // Subtle 3D cursor tilt (applied without preserve-3d on overflow-hidden to avoid Safari WebKit blank-layer bug)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4, -4]), {
    stiffness: 180,
    damping: 22,
  });
  const floatShiftX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 160,
    damping: 20,
  });
  const floatShiftY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-8, 8]), {
    stiffness: 160,
    damping: 20,
  });

  // Layered GTA-VI-style depth separation while scrolling out of Act 1
  const mainScrollY = useTransform(
    scrollProgress,
    [0, 0.44],
    prefersReduced ? [0, 0] : [0, -54],
  );
  const secondaryScrollY = useTransform(
    scrollProgress,
    [0, 0.44],
    prefersReduced ? [0, 0] : [0, -118],
  );
  const secondaryScrollX = useTransform(
    scrollProgress,
    [0, 0.44],
    prefersReduced ? [0, 0] : [0, -26],
  );

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  function toggleSlide() {
    setActiveIdx((prev) => (prev === 0 ? 1 : 0));
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto w-full max-w-[370px] sm:max-w-[420px] lg:ml-auto lg:mr-0 lg:max-w-[440px]"
      style={{ perspective: 1100 }}
    >
      {/* Warm golden studio aura emphasizing her presence */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[40px] bg-gradient-to-tr from-[#d97f12]/28 via-[#f5a623]/12 to-[#7cc0ff]/18 opacity-85 blur-3xl"
      />

      {/* Primary Hero Portrait Frame (outer 3D tilt wrapper, inner clipped frame — 100% Safari-safe) */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        style={{
          y: mainScrollY,
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
        }}
        className="relative"
      >
        <div className="relative isolate overflow-hidden rounded-[28px] border border-[#f5a623]/40 bg-[#07162e] shadow-[0_32px_90px_rgba(0,0,0,0.68)]">
          {/* Subtle luminous top rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#f5a623]/85 to-transparent"
          />

          {/* Portrait stage — both images stay permanently mounted for instant, flicker-free Safari/Chrome crossfade */}
          <div className="relative aspect-[4/3.5] w-full overflow-hidden bg-[#07162e] sm:aspect-[4/4.6] lg:aspect-[4/4.9]">
            {FOUNDER_SLIDES.map((slide, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <img
                  key={slide.id}
                  src={slide.imageUrl}
                  alt={slide.alt}
                  loading="eager"
                  decoding="sync"
                  style={{ objectPosition: slide.objectPosition }}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out",
                    isCurrent
                      ? "z-[1] scale-100 opacity-100"
                      : "pointer-events-none z-0 scale-105 opacity-0",
                  )}
                />
              );
            })}

            {/* Subtle golden key-light halo accentuating her foreground smile */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_60%_48%,rgba(245,166,35,0.14),transparent_58%)]"
            />

            {/* Bottom editorial dark glass gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[44%] bg-gradient-to-t from-[#040b17]/96 via-[#040b17]/65 to-transparent"
            />

            {/* Top pill switcher */}
            <div className="absolute inset-x-3.5 top-3.5 z-20 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f5a623]/45 bg-[#061326]/80 px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#ffd28a] uppercase backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#f5a623]" />
                Quem faz a S.Paulo
              </span>

              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#061326]/75 p-0.5 backdrop-blur-md">
                {FOUNDER_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIdx(idx as 0 | 1)}
                    className={cn(
                      "rounded-full px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.12em] uppercase transition",
                      idx === activeIdx
                        ? "bg-[#d97f12] text-white"
                        : "text-blue-100/75 hover:text-white",
                    )}
                  >
                    {s.tabLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom editorial caption */}
            <div className="absolute inset-x-4 bottom-3.5 z-20 sm:inset-x-5 sm:bottom-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={primary.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="pl-0 sm:pl-28"
                >
                  <p className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#f5a623] uppercase">
                    {primary.eyebrow}
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold leading-tight text-white uppercase sm:text-2xl">
                    {primary.title}
                  </p>
                  <p className="mt-1 hidden text-[11px] leading-relaxed text-blue-100/80 sm:block">
                    {primary.caption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Secondary Overlapping Action Card (3D Parallax + Click to Swap!) */}
      <motion.button
        type="button"
        onClick={toggleSlide}
        aria-label={`Alternar para foto: ${secondary.tabLabel}`}
        initial={{ opacity: 0, x: -20, y: 20, rotate: -3 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: -2 }}
        whileHover={{ scale: 1.06, rotate: 0 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{
          y: secondaryScrollY,
          x: prefersReduced ? 0 : secondaryScrollX,
          translateX: prefersReduced ? 0 : floatShiftX,
          translateY: prefersReduced ? 0 : floatShiftY,
        }}
        className="group absolute -bottom-4 -left-3 z-30 hidden w-[124px] overflow-hidden rounded-2xl border-2 border-white/25 bg-[#061326] text-left shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-colors hover:border-[#f5a623] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5a623] sm:block lg:-left-9 lg:w-[138px]"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <img
            src={secondary.imageUrl}
            alt={secondary.alt}
            loading="eager"
            decoding="sync"
            style={{ objectPosition: secondary.objectPosition }}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040b17]/90 via-transparent to-transparent"
          />
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1">
            <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] text-white uppercase">
              {secondary.tabLabel}
            </span>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#d97f12] text-white shadow">
              <ArrowLeftRight className="h-2.5 w-2.5" />
            </span>
          </div>
        </div>
      </motion.button>
    </div>
  );
}
