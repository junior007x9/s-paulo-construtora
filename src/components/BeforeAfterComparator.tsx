"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComparePreset {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  leftLabel: string;
  rightLabel: string;
  leftImage: string;
  rightImage: string;
  objectPosition: string;
  note: string;
}

const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: "fachada-muro",
    tabLabel: "Vista Aberta × Com Muro & Portão",
    title: "Mesma residência, duas leituras arquitetônicas",
    subtitle:
      "Arraste a barra central para comparar o projeto oficial S.Paulo aberto e com fechamento frontal em portão ripado + vidro refletivo.",
    leftLabel: "VISTA ABERTA",
    rightLabel: "COM MURO & PORTÃO",
    leftImage: "/images/fachadas/fachada-oficial-04-frontal.jpg",
    rightImage: "/images/fachadas/fachada-oficial-01-portao.jpg",
    objectPosition: "50% 80%",
    note: "Projeto oficial S.Paulo Construtora · Mesmo ângulo frontal",
  },
  {
    id: "obra-entrega",
    tabLabel: "Canteiro & Fundação × Entrega das Chaves",
    title: "Do terreno preparado à entrega iluminada",
    subtitle:
      "Acompanhe a transformação completa conduzida pelo engenheiro responsável — do levantamento com drone à entrega final.",
    leftLabel: "TERRENO & OBRA",
    rightLabel: "ENTREGA FINAL",
    leftImage: "/images/obra-drone-terreno.jpg",
    rightImage: "/images/panorama-fachada-cinema.jpg",
    objectPosition: "50% 55%",
    note: "Imagens ilustrativas de referência do processo construtivo",
  },
];

export function BeforeAfterComparator() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const preset = COMPARE_PRESETS[presetIdx];

  function updateFromClientX(clientX: number) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)));
  }

  return (
    <section
      id="comparador"
      className="relative scroll-mt-14 overflow-hidden bg-[#040b17] py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-[#f5a623] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Comparador Interativo
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.92] text-white uppercase sm:text-5xl">
              {preset.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/75 sm:text-base">
              {preset.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMPARE_PRESETS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPresetIdx(idx);
                  setPosition(50);
                }}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-semibold transition",
                  idx === presetIdx
                    ? "border-[#f5a623] bg-[#d97f12] text-white shadow-sm"
                    : "border-white/15 bg-white/5 text-blue-100/80 hover:border-white/30 hover:text-white",
                )}
              >
                {item.tabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Split Stage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mt-9 overflow-hidden rounded-3xl border border-white/14 bg-[#07152b] shadow-[0_28px_80px_rgba(0,0,0,0.55)]"
        >
          <div
            ref={containerRef}
            role="slider"
            tabIndex={0}
            aria-label={`Comparador interativo: ${preset.leftLabel} versus ${preset.rightLabel}`}
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(position)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                setPosition((p) => Math.max(4, p - 5));
              }
              if (e.key === "ArrowRight") {
                e.preventDefault();
                setPosition((p) => Math.min(96, p + 5));
              }
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className="relative aspect-[4/3] w-full cursor-ew-resize overflow-hidden select-none touch-none sm:aspect-[16/9]"
          >
            {/* Right (After / Closed Gate) full base image */}
            <img
              src={preset.rightImage}
              alt={preset.rightLabel}
              draggable={false}
              style={{ objectPosition: preset.objectPosition }}
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Left (Before / Open Facade) clipped overlay */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img
                src={preset.leftImage}
                alt={preset.leftLabel}
                draggable={false}
                style={{ objectPosition: preset.objectPosition }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>

            {/* Subtle top/bottom contrast gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#040b17]/65 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040b17]/75 to-transparent"
            />

            {/* Top corner pills */}
            <span className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/20 bg-[#061326]/85 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-white uppercase backdrop-blur-md">
              {preset.leftLabel}
            </span>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full border border-[#f5a623]/45 bg-[#061326]/85 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#f5a623] uppercase backdrop-blur-md">
              {preset.rightLabel}
            </span>

            {/* Vertical glowing split divider + circular drag handle */}
            <div
              aria-hidden="true"
              style={{ left: `${position}%` }}
              className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
            >
              <div className="h-full w-[2px] bg-gradient-to-b from-white/70 via-[#f5a623] to-white/70 shadow-[0_0_16px_rgba(245,166,35,0.85)]" />
              <div
                className={cn(
                  "absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#d97f12] text-white shadow-[0_10px_30px_rgba(0,0,0,0.65)] transition-transform",
                  dragging && "scale-110",
                )}
              >
                <ArrowLeftRight className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Bottom quick controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#071429] px-5 py-3.5 text-xs">
            <span className="font-mono text-[11px] text-blue-200/70">
              {preset.note}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPosition(88)}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold text-blue-100 transition hover:border-white/35 hover:text-white"
              >
                {preset.leftLabel}
              </button>
              <button
                type="button"
                onClick={() => setPosition(50)}
                className="rounded-full border border-[#f5a623]/45 bg-[#d97f12]/20 px-3 py-1 font-mono text-[10px] font-bold text-[#f5a623] transition hover:bg-[#d97f12]/35"
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => setPosition(12)}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold text-blue-100 transition hover:border-white/35 hover:text-white"
              >
                {preset.rightLabel}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
