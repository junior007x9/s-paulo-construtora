"use client";

import { useEffect, useState } from "react";
import { Building2, ChevronLeft, ChevronRight, MapPin, Maximize2, X } from "lucide-react";
import { TiltCard } from "./TiltCard";

const PHOTOS = [
  {
    src: "/images/escritorio-real.jpg",
    alt: "Escritório físico da S.Paulo Construtora no Ed. Gurupi, com parede em cimento queimado e logo 3D",
    badge: "Escritório",
    title: "Nosso Espaço",
    subtitle: "Reuniões de alinhamento e projetos",
    aspect: "aspect-[3/4]",
  },
  {
    src: "/images/edificio-gurupi.jpg",
    alt: "Fachada do Ed. Gurupi na Av. Mirtes Melão, Nº 6667, onde fica localizado o escritório da S.Paulo Construtora",
    badge: "Fachada",
    title: "Ed. Gurupi",
    subtitle: "Av. Mirtes Melão, Nº 6667",
    aspect: "aspect-[4/5]",
  },
] as const;

export function OfficeGallery() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % PHOTOS.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + PHOTOS.length) % PHOTOS.length,
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  return (
    <div className="relative">
      {/* Subtle architectural blueprint corner accent behind photos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 -left-4 hidden h-32 w-32 rounded-3xl border border-[#0d2b5b]/15 bg-[#0d2b5b]/[0.04] sm:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-3 hidden h-28 w-28 rounded-3xl border border-[#d97f12]/25 bg-[#d97f12]/[0.06] sm:block"
      />

      <div className="relative grid grid-cols-12 items-start gap-3.5 sm:gap-5">
        {/* Primary portrait card: real office interior */}
        <div className="col-span-7">
          <TiltCard
            maxTilt={5}
            className="group overflow-hidden rounded-3xl border border-[#cfc8bc] bg-[#172030] shadow-xl shadow-[#0d2b5b]/15"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              aria-label="Ampliar foto do escritório da S.Paulo Construtora"
              className="relative block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10438f]"
            >
              <img
                src={PHOTOS[0].src}
                alt={PHOTOS[0].alt}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/82 via-[#061326]/10 to-transparent" />

              <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061326]/78 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-wider text-white uppercase backdrop-blur-md sm:text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f5a623]" />
                  {PHOTOS[0].badge}
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#061326]/70 text-white/90 backdrop-blur-md transition group-hover:bg-[#d97f12] group-hover:text-white">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="absolute inset-x-3.5 bottom-3.5 text-white">
                <p className="font-display text-xl font-bold leading-none uppercase sm:text-2xl">
                  {PHOTOS[0].title}
                </p>
                <p className="mt-1 text-[11px] text-blue-100/80">
                  {PHOTOS[0].subtitle}
                </p>
              </div>
            </button>
          </TiltCard>
        </div>

        {/* Companion portrait card: Ed. Gurupi exterior + architectural location pill */}
        <div className="col-span-5 flex flex-col gap-3.5 sm:mt-8">
          <TiltCard
            maxTilt={5}
            className="group overflow-hidden rounded-3xl border border-[#cfc8bc] bg-[#172030] shadow-xl shadow-[#0d2b5b]/15"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(1)}
              aria-label="Ampliar foto da fachada do Ed. Gurupi"
              className="relative block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10438f]"
            >
              <img
                src={PHOTOS[1].src}
                alt={PHOTOS[1].alt}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/85 via-[#061326]/12 to-transparent" />

              <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#061326]/78 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
                  <Building2 className="h-2.5 w-2.5 text-[#7cc0ff]" />
                  {PHOTOS[1].badge}
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#061326]/70 text-white/90 backdrop-blur-md transition group-hover:bg-[#d97f12] group-hover:text-white">
                  <Maximize2 className="h-3 w-3" />
                </span>
              </div>

              <div className="absolute inset-x-3 bottom-3 text-white">
                <p className="font-display text-lg font-bold leading-none uppercase sm:text-xl">
                  {PHOTOS[1].title}
                </p>
                <p className="mt-1 text-[10px] text-blue-100/80 sm:text-[11px]">
                  {PHOTOS[1].subtitle}
                </p>
              </div>
            </button>
          </TiltCard>

          <div className="rounded-2xl border border-[#d6cfc4] bg-white/95 p-3.5 shadow-sm">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d97f12]" />
              <div>
                <p className="font-mono text-[10px] font-bold tracking-wider text-[#0d2b5b] uppercase">
                  Ed. Gurupi
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#4b5563]">
                  Gurupi · Teresina - PI
                  <br />
                  Clique nas fotos para ampliar
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={PHOTOS[lightboxIdx].title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050f20]/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] max-w-3xl flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Fechar visualização"
              className="absolute -top-3 -right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#07162e] text-white shadow-lg transition hover:bg-[#d97f12]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#07162e] shadow-2xl">
              <img
                src={PHOTOS[lightboxIdx].src}
                alt={PHOTOS[lightboxIdx].alt}
                className="max-h-[78vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="mt-4 flex w-full items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0a1d3b]/95 px-4 py-3 text-white">
              <div>
                <p className="font-display text-xl font-bold uppercase">
                  {PHOTOS[lightboxIdx].title}
                </p>
                <p className="text-xs text-blue-200/75">
                  {PHOTOS[lightboxIdx].subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + PHOTOS.length) % PHOTOS.length,
                    )
                  }
                  aria-label="Foto anterior"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs text-blue-200/75">
                  {lightboxIdx + 1}/{PHOTOS.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % PHOTOS.length)
                  }
                  aria-label="Próxima foto"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
