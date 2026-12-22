"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export interface LightboxSlide {
  id: string;
  code?: string;
  title: string;
  subtitle?: string;
  location?: string;
  imageUrl: string;
  specs?: string[];
  description?: string;
  isIllustrative?: boolean;
}

export function CinematicLightbox({
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: {
  slides: LightboxSlide[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}) {
  const isOpen = activeIndex !== null && slides[activeIndex] !== undefined;
  const slide = isOpen ? slides[activeIndex] : null;

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && slides.length > 1) {
        onChangeIndex((activeIndex + 1) % slides.length);
      }
      if (e.key === "ArrowLeft" && slides.length > 1) {
        onChangeIndex((activeIndex - 1 + slides.length) % slides.length);
      }
      if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))));
      }
      if (e.key === "-") {
        setZoom((z) => {
          const next = Math.max(1, Number((z - 0.35).toFixed(2)));
          if (next <= 1.05) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, slides.length, onClose, onChangeIndex]);

  function clampPan(nextX: number, nextY: number, currentZoom: number) {
    const limitX = (currentZoom - 1) * 320;
    const limitY = (currentZoom - 1) * 200;
    return {
      x: Math.max(-limitX, Math.min(limitX, nextX)),
      y: Math.max(-limitY, Math.min(limitY, nextY)),
    };
  }

  function adjustZoom(delta: number) {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3, Number((prev + delta).toFixed(2))));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  }

  return (
    <AnimatePresence>
      {isOpen && slide && activeIndex !== null ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={slide.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[80] flex flex-col bg-[#030914]/96 text-white backdrop-blur-xl"
        >
          {/* Top HUD bar */}
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-8">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                {slide.code ? (
                  <span className="rounded bg-[#d97f12]/20 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#f5a623] uppercase">
                    {slide.code}
                  </span>
                ) : null}
                {slide.location ? (
                  <span className="truncate font-mono text-[11px] text-blue-200/70">
                    {slide.location}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-0.5 truncate font-display text-2xl font-extrabold tracking-wide text-white uppercase">
                {slide.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 sm:flex">
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.35)}
                  disabled={zoom <= 1}
                  aria-label="Diminuir zoom"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-blue-100 transition hover:bg-white/10 disabled:opacity-35"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[44px] text-center font-mono text-[11px] font-semibold text-white">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.35)}
                  disabled={zoom >= 3}
                  aria-label="Aumentar zoom"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-blue-100 transition hover:bg-white/10 disabled:opacity-35"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {zoom > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    aria-label="Resetar zoom"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-blue-100 transition hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar visualização"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Interactive zoom/pan stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden select-none"
            style={{
              cursor: zoom > 1 ? (dragging ? "grabbing" : "grab") : "zoom-in",
            }}
            onWheel={(e) => {
              e.preventDefault();
              adjustZoom(e.deltaY < 0 ? 0.25 : -0.25);
            }}
            onDoubleClick={() => {
              if (zoom > 1.1) {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              } else {
                setZoom(2.1);
              }
            }}
            onPointerDown={(e) => {
              if (zoom <= 1) return;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              setDragging(true);
              dragStart.current = {
                x: e.clientX,
                y: e.clientY,
                panX: pan.x,
                panY: pan.y,
              };
            }}
            onPointerMove={(e) => {
              if (!dragging || zoom <= 1) return;
              const dx = e.clientX - dragStart.current.x;
              const dy = e.clientY - dragStart.current.y;
              setPan(
                clampPan(
                  dragStart.current.panX + dx,
                  dragStart.current.panY + dy,
                  zoom,
                ),
              );
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
          >
            <motion.img
              key={slide.id}
              src={slide.imageUrl}
              alt={slide.title}
              draggable={false}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{
                opacity: 1,
                scale: zoom,
                x: pan.x,
                y: pan.y,
              }}
              transition={
                dragging
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 220, damping: 28 }
              }
              className="max-h-[72vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl shadow-black/70"
            />

            {/* Side arrows */}
            {slides.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeIndex(
                      (activeIndex - 1 + slides.length) % slides.length,
                    );
                  }}
                  aria-label="Imagem anterior"
                  className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#061326]/80 text-white backdrop-blur-md transition hover:border-[#f5a623]/60 hover:bg-[#0d2b5b]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeIndex((activeIndex + 1) % slides.length);
                  }}
                  aria-label="Próxima imagem"
                  className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#061326]/80 text-white backdrop-blur-md transition hover:border-[#f5a623]/60 hover:bg-[#0d2b5b]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}

            {/* Floating gesture hint */}
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#061326]/85 px-3.5 py-1.5 font-mono text-[10px] tracking-wider text-blue-200/80 uppercase backdrop-blur-md">
              {zoom > 1 ? (
                <>
                  <Move className="h-3.5 w-3.5 text-[#f5a623]" />
                  Arraste para explorar · Duplo clique para resetar
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-[#f5a623]" />
                  Scroll ou duplo clique para dar zoom
                </>
              )}
            </div>
          </div>

          {/* Bottom editorial footer */}
          <div className="border-t border-white/10 bg-[#050d1c]/90 px-5 py-4 sm:px-8">
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                {slide.description ? (
                  <p className="text-xs leading-relaxed text-blue-100/80 sm:text-sm">
                    {slide.description}
                  </p>
                ) : null}
                {slide.isIllustrative ? (
                  <p className="mt-1 font-mono text-[10px] text-blue-200/50">
                    *Imagem ilustrativa arquitetônica — pronto para substituição por foto real da obra.
                  </p>
                ) : null}
              </div>

              {slide.specs && slide.specs.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {slide.specs.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] font-semibold text-blue-100"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
