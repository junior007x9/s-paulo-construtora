"use client";

import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, BadgeCheck, Camera, Expand, Layers, MapPin } from "lucide-react";
import { CINEMA_FACADES, type FacadeChapterItem } from "@/lib/showcase";
import type { QuotePrefill } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { LightboxSlide } from "./CinematicLightbox";

function ScrollScrubFacadeCard({
  item,
  index,
  onOpenAngle,
  onRequestQuote,
}: {
  item: FacadeChapterItem;
  index: number;
  onOpenAngle: (activeImageUrl: string) => void;
  onRequestQuote: () => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [angleIdx, setAngleIdx] = useState(0);

  const activeAngle = item.angles?.[angleIdx];
  const currentUrl = activeAngle?.imageUrl ?? item.imageUrl;
  const currentPos = activeAngle?.objectPosition ?? item.objectPosition ?? "50% 50%";

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  });

  // GTA VI "living window" effect: image gently zooms & parallaxes as the card scrolls through view
  const imgScale = useTransform(
    smooth,
    [0, 0.5, 1],
    prefersReduced ? [1, 1, 1] : [1.14, 1.03, 1.1],
  );
  const imgY = useTransform(
    smooth,
    [0, 1],
    prefersReduced ? ["0%", "0%"] : ["-5%", "5%"],
  );
  const cardY = useTransform(
    smooth,
    [0, 1],
    prefersReduced ? [0, 0] : [index % 2 === 0 ? 22 : -16, index % 2 === 0 ? -16 : 22],
  );

  return (
    <motion.article
      ref={cardRef}
      style={{ y: cardY }}
      className="group relative overflow-hidden rounded-3xl border border-white/12 bg-[#091830] shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
    >
      {/* Scrubbed photographic window */}
      <button
        type="button"
        onClick={() => onOpenAngle(currentUrl)}
        aria-label={`Ampliar ${item.title} em tela cheia`}
        className="relative block aspect-[16/10] w-full overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5a623]"
      >
        <motion.img
          key={currentUrl}
          src={currentUrl}
          alt={item.title}
          initial={{ opacity: 0.65 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ scale: imgScale, y: imgY, objectPosition: currentPos }}
          className="h-full w-full object-cover will-change-transform"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061326] via-[#061326]/15 to-transparent"
        />

        {/* Top badges */}
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#f5a623]/45 bg-[#061326]/85 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#f5a623] uppercase backdrop-blur-md">
              {item.code}
            </span>
            {!item.isIllustrative ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-950/80 px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-emerald-200 uppercase backdrop-blur-md">
                <BadgeCheck className="h-3 w-3 text-emerald-400" />
                Projeto Real
              </span>
            ) : null}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#061326]/80 px-3 py-1 font-mono text-[10px] font-semibold text-white uppercase backdrop-blur-md transition group-hover:border-[#f5a623]/70 group-hover:bg-[#d97f12]">
            <Expand className="h-3 w-3" />
            Zoom HD
          </span>
        </div>

        {/* Bottom overlay title */}
        <div className="absolute inset-x-5 bottom-4">
          <p className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] text-[#7cc0ff] uppercase">
            <MapPin className="h-3 w-3 text-[#f5a623]" />
            {item.location} · {item.areaLabel}
          </p>
          <h3 className="mt-1 font-display text-3xl font-extrabold leading-[0.95] text-white uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-4xl">
            {item.title}
          </h3>
        </div>
      </button>

      {/* Optional Multi-Angle Switcher Bar */}
      {item.angles && item.angles.length > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#061326]/85 px-5 py-3">
          <span className="mr-1 inline-flex items-center gap-1 font-mono text-[9px] font-bold tracking-[0.16em] text-blue-200/60 uppercase">
            <Camera className="h-3 w-3 text-[#f5a623]" />
            Ângulos:
          </span>
          {item.angles.map((angle, i) => (
            <button
              key={angle.imageUrl}
              type="button"
              onClick={() => setAngleIdx(i)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                i === angleIdx
                  ? "border-[#f5a623] bg-[#d97f12] text-white"
                  : "border-white/12 bg-white/[0.04] text-blue-100/80 hover:border-white/30 hover:text-white",
              )}
            >
              {angle.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* Editorial body */}
      <div className="p-5 sm:p-6">
        <p className="text-xs font-semibold text-[#7cc0ff]">{item.subtitle}</p>
        <p className="mt-2 text-sm leading-relaxed text-blue-100/78">
          {item.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {item.specs.map((spec) => (
              <span
                key={spec}
                className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] font-medium text-blue-100/85"
              >
                {spec}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onRequestQuote}
            className="inline-flex items-center gap-1 text-xs font-bold tracking-wide text-[#f5a623] uppercase transition hover:text-white"
          >
            Orçar fachada
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function FacadesShowcase({
  onOpenLightbox,
  onRequestQuote,
}: {
  onOpenLightbox: (slides: LightboxSlide[], index: number) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Giant background watermark sweeping horizontally with scroll (GTA VI editorial motion)
  const ghostX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ["0%", "0%"] : ["8%", "-18%"],
  );

  // Build deduplicated full HD gallery containing ALL 6 official facade angles + Diamante reference
  const allSlides: LightboxSlide[] = [];
  const seenUrls = new Set<string>();
  for (const f of CINEMA_FACADES) {
    if (f.angles && f.angles.length > 0) {
      for (const a of f.angles) {
        if (seenUrls.has(a.imageUrl)) continue;
        seenUrls.add(a.imageUrl);
        allSlides.push({
          id: `${f.id}-${a.label}`,
          code: `${f.code} · ${a.label}`,
          title: f.title,
          subtitle: f.subtitle,
          location: `${f.location} · ${f.areaLabel}`,
          imageUrl: a.imageUrl,
          specs: f.specs,
          description: f.description,
          isIllustrative: f.isIllustrative,
        });
      }
    } else if (!seenUrls.has(f.imageUrl)) {
      seenUrls.add(f.imageUrl);
      allSlides.push({
        id: f.id,
        code: f.code,
        title: f.title,
        subtitle: f.subtitle,
        location: `${f.location} · ${f.areaLabel}`,
        imageUrl: f.imageUrl,
        specs: f.specs,
        description: f.description,
        isIllustrative: f.isIllustrative,
      });
    }
  }

  function openByUrl(url: string) {
    const idx = allSlides.findIndex((s) => s.imageUrl === url);
    onOpenLightbox(allSlides, idx >= 0 ? idx : 0);
  }

  return (
    <section
      id="fachadas"
      ref={sectionRef}
      className="relative scroll-mt-14 overflow-x-clip bg-gradient-to-b from-[#050d1c] via-[#07162e] to-[#050f20] py-24 text-white sm:py-32"
    >
      {/* Sweeping giant architectural background wordmark */}
      <motion.div
        aria-hidden="true"
        style={{ x: ghostX }}
        className="pointer-events-none absolute top-16 left-0 select-none whitespace-nowrap font-display text-[11rem] font-extrabold leading-none tracking-tight text-white/[0.025] uppercase sm:text-[18rem]"
      >
        ARQUITETURA · ALTO PADRÃO · TERESINA · S.PAULO
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Sticky Left Editorial Chapter Column */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-[#7cc0ff] uppercase">
              <Layers className="h-4 w-4 text-[#f5a623]" />
              Capítulo 03 · Galeria Cinematográfica
            </div>
            <h2 className="mt-3 font-display text-5xl font-extrabold leading-[0.9] text-white uppercase sm:text-6xl">
              Fachadas que{" "}
              <span className="text-[#f5a623]">marcam presença</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-blue-100/80 sm:text-base">
              Explore os projetos oficiais da S.Paulo Construtora, alterne entre
              os ângulos com muro ou vista aberta e clique em{" "}
              <strong className="text-white">Zoom HD</strong> para inspecionar
              cada acabamento de perto.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-blue-200/60 uppercase">
                  Padrões
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-white uppercase">
                  Ouro · Confort · Diamante
                </p>
                <p className="mt-0.5 text-[11px] text-blue-200/65">
                  Ou 100% sob medida no seu lote
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                <p className="font-mono text-[10px] tracking-[0.18em] text-blue-200/60 uppercase">
                  Clima Local
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-white uppercase">
                  Conforto PI
                </p>
                <p className="mt-0.5 text-[11px] text-blue-200/65">
                  Insolação, brises e ventilação
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  onRequestQuote({
                    service_type: "projeto_arquitetonico_estrutural",
                    message:
                      "Gostaria de desenvolver uma fachada exclusiva com a S.Paulo Construtora.",
                    source: "site_orcamento",
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#d97f12] px-6 py-3 text-xs font-bold tracking-wide text-white uppercase shadow-md transition hover:bg-[#ea8f1f]"
              >
                Criar minha fachada exclusiva
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Scroll-Scrubbed Staggered Showcase Column */}
          <div className="space-y-8 lg:col-span-7 lg:space-y-12">
            {CINEMA_FACADES.map((item, idx) => (
              <ScrollScrubFacadeCard
                key={item.id}
                item={item}
                index={idx}
                onOpenAngle={openByUrl}
                onRequestQuote={() =>
                  onRequestQuote({
                    service_type: "construcao_terreno_proprio",
                    message: `Tenho interesse na fachada "${item.title}" (${item.areaLabel}).`,
                    source: "site_orcamento",
                  })
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
