"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Expand,
  Eye,
  Move,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  PANORAMA_ENVIRONMENTS,
  type PanoramaEnvironment,
  type PanoramaHotspot,
} from "@/lib/showcase";
import type { QuotePrefill } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { LightboxSlide } from "./CinematicLightbox";

const MIN_ZOOM = 1.08;
const MAX_ZOOM = 3.0;

/**
 * Clamp normalized camera center (cx, cy in 0..100%) so the zoomed frame
 * never exposes blank borders outside the image.
 */
function clampCamera(cx: number, cy: number, zoom: number) {
  const halfSpan = 50 / zoom;
  return {
    cx: Math.max(halfSpan, Math.min(100 - halfSpan, cx)),
    cy: Math.max(halfSpan, Math.min(100 - halfSpan, cy)),
  };
}

export function PanoramaExplorer({
  onOpenLightbox,
  onRequestQuote,
}: {
  onOpenLightbox: (slides: LightboxSlide[], index: number) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [envIdx, setEnvIdx] = useState(0);
  const env: PanoramaEnvironment = PANORAMA_ENVIRONMENTS[envIdx];

  // Camera state: normalized center (cx, cy in 0..100%) + zoom scale
  const [camera, setCamera] = useState({ cx: 50, cy: 50, zoom: 1.18 });
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [autoPan, setAutoPan] = useState(!prefersReduced);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    startX: 0,
    startY: 0,
    startCx: 50,
    startCy: 50,
    moved: false,
  });

  const activeHotspot: PanoramaHotspot | null =
    env.hotspots.find((h) => h.id === activeHotspotId) ?? null;

  // Reset camera smoothly whenever switching rooms
  const switchEnvironment = useCallback((nextIdx: number) => {
    setEnvIdx(nextIdx);
    setActiveHotspotId(null);
    setCamera({ cx: 50, cy: 50, zoom: 1.18 });
  }, []);

  // Cinema smooth auto-pan loop (slow architectural dolly across the room)
  useEffect(() => {
    if (!autoPan || dragging || activeHotspotId || prefersReduced) return;
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = (now - startTime) * 0.00028;
      // Gentle cinematic figure-8 pan at 1.24x zoom
      const targetZoom = 1.24;
      const rawCx = 50 + Math.sin(t) * 9.5;
      const rawCy = 50 + Math.cos(t * 0.7) * 3.5;
      const clamped = clampCamera(rawCx, rawCy, targetZoom);
      setCamera({ cx: clamped.cx, cy: clamped.cy, zoom: targetZoom });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoPan, dragging, activeHotspotId, prefersReduced, envIdx]);

  function focusHotspot(hs: PanoramaHotspot) {
    setAutoPan(false);
    setActiveHotspotId(hs.id);
    const clamped = clampCamera(hs.x, hs.y, hs.zoom);
    setCamera({ cx: clamped.cx, cy: clamped.cy, zoom: hs.zoom });
  }

  function resetView() {
    setActiveHotspotId(null);
    setCamera({ cx: 50, cy: 50, zoom: 1.16 });
  }

  function setZoomLevel(nextZoomRaw: number) {
    setAutoPan(false);
    const nextZoom = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Number(nextZoomRaw.toFixed(2))),
    );
    setCamera((prev) => {
      const clamped = clampCamera(prev.cx, prev.cy, nextZoom);
      return { cx: clamped.cx, cy: clamped.cy, zoom: nextZoom };
    });
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    // Ignore pointer starts on buttons
    if ((e.target as HTMLElement).closest("button")) return;
    setAutoPan(false);
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startCx: camera.cx,
      startCy: camera.cy,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const deltaCx = -(dx / rect.width) * (100 / camera.zoom);
    const deltaCy = -(dy / rect.height) * (100 / camera.zoom);
    const clamped = clampCamera(
      dragRef.current.startCx + deltaCx,
      dragRef.current.startCy + deltaCy,
      camera.zoom,
    );
    setCamera((prev) => ({ ...prev, cx: clamped.cx, cy: clamped.cy }));
  }

  function handlePointerUp() {
    setDragging(false);
  }

  function handleDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return;
    if (!stageRef.current) return;
    setAutoPan(false);
    if (camera.zoom > 1.8) {
      resetView();
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    // Map clicked viewport fraction back to image coordinate
    const halfSpan = 50 / camera.zoom;
    const imgX = camera.cx - halfSpan + relX * (halfSpan * 2);
    const imgY = camera.cy - halfSpan + relY * (halfSpan * 2);
    const nextZoom = 2.35;
    const clamped = clampCamera(imgX, imgY, nextZoom);
    setCamera({ cx: clamped.cx, cy: clamped.cy, zoom: nextZoom });
  }

  // Convert (cx, cy, zoom) to CSS transform percent relative to element center
  const translateX = (50 - camera.cx) * camera.zoom;
  const translateY = (50 - camera.cy) * camera.zoom;

  // Radar minimap box dimensions (in %)
  const radarW = 100 / camera.zoom;
  const radarH = 100 / camera.zoom;
  const radarLeft = camera.cx - radarW / 2;
  const radarTop = camera.cy - radarH / 2;

  const lightboxSlides: LightboxSlide[] = PANORAMA_ENVIRONMENTS.map((item) => ({
    id: item.id,
    code: item.code,
    title: item.title,
    subtitle: item.subtitle,
    location: item.areaTag,
    imageUrl: item.imageUrl,
    description: item.description,
    specs: item.hotspots.map((h) => h.label),
    isIllustrative: item.isIllustrative,
  }));

  return (
    <section
      id="panorama"
      className="relative scroll-mt-14 overflow-hidden bg-[#050d1c] py-20 text-white sm:py-28"
    >
      {/* Subtle architectural glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#1e63b8]/18 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Chapter Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-[#f5a623] uppercase">
              <Compass className="h-4 w-4" />
              Capítulo 02 · Panorama Interativo
            </div>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.92] text-white uppercase sm:text-6xl">
              Entre nos ambientes e inspecione cada detalhe
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/75 sm:text-base">
              Arraste para navegar pelo interior, dê zoom nos revestimentos ou
              clique nos marcadores iluminados para conduzir a câmera até cada
              acabamento de alto padrão.
            </p>
          </div>

          {/* Environment switcher tabs */}
          <div
            role="tablist"
            aria-label="Selecionar ambiente do panorama"
            className="flex flex-wrap gap-2"
          >
            {PANORAMA_ENVIRONMENTS.map((item, idx) => {
              const selected = idx === envIdx;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => switchEnvironment(idx)}
                  className={cn(
                    "group flex flex-col items-start rounded-2xl border px-4 py-2.5 text-left transition",
                    selected
                      ? "border-[#f5a623]/70 bg-[#0d2b5b] text-white shadow-lg shadow-[#000]/30"
                      : "border-white/12 bg-white/[0.04] text-blue-100/75 hover:border-white/25 hover:bg-white/[0.08] hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[9px] font-bold tracking-[0.2em] uppercase",
                      selected ? "text-[#f5a623]" : "text-blue-200/55",
                    )}
                  >
                    {item.code}
                  </span>
                  <span className="mt-0.5 text-xs font-bold sm:text-sm">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Panoramic Viewport */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-white/14 bg-[#030812] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
          {/* Top HUD inside frame */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#071429]/90 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7cc0ff]/30 bg-[#10438f]/35 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#7cc0ff] uppercase">
                <Eye className="h-3 w-3" />
                {env.areaTag}
              </span>
              <span className="hidden text-xs text-blue-100/70 md:inline">
                {env.subtitle}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveHotspotId(null);
                  setAutoPan((v) => !v);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase transition",
                  autoPan
                    ? "border-[#f5a623]/55 bg-[#d97f12]/20 text-[#f5a623]"
                    : "border-white/15 bg-white/5 text-blue-100/80 hover:border-white/30 hover:text-white",
                )}
              >
                {autoPan ? (
                  <>
                    <Pause className="h-3 w-3" />
                    Cinema ativo
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    Modo cinema
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenLightbox(lightboxSlides, envIdx)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[10px] font-semibold text-blue-100 uppercase transition hover:border-white/35 hover:bg-white/10 hover:text-white"
              >
                <Expand className="h-3 w-3" />
                Tela cheia
              </button>
            </div>
          </div>

          {/* Interactive Pan + Zoom Canvas */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#030812] select-none touch-none sm:aspect-[16/9]"
            style={{ cursor: dragging ? "grabbing" : "grab" }}
          >
            {/* Moving & zooming media plane */}
            <AnimatePresence mode="wait">
              <motion.div
                key={env.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
              >
                <div
                  className="relative h-full w-full will-change-transform"
                  style={{
                    transform: `translate3d(${translateX}%, ${translateY}%, 0) scale(${camera.zoom})`,
                    transition:
                      dragging || autoPan
                        ? "none"
                        : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {env.videoUrl ? (
                    <video
                      src={env.videoUrl}
                      poster={env.imageUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={env.imageUrl}
                      alt={env.title}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  )}

                  {/* Interactive Architectural Hotspots pinned to exact room coordinates */}
                  {env.hotspots.map((hs, idx) => {
                    const isActive = hs.id === activeHotspotId;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isActive) {
                            resetView();
                          } else {
                            focusHotspot(hs);
                          }
                        }}
                        style={{
                          left: `${hs.x}%`,
                          top: `${hs.y}%`,
                          // Counter-scale hotspot marker so it stays crisp regardless of zoom
                          transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(camera.zoom)})`,
                        }}
                        aria-label={`Inspecionar ${hs.label}`}
                        className="group absolute z-20 flex items-center gap-2 focus:outline-none"
                      >
                        <span className="relative flex h-8 w-8 items-center justify-center">
                          <span
                            className={cn(
                              "absolute inset-0 rounded-full animate-ping",
                              isActive
                                ? "bg-[#f5a623]/60"
                                : "bg-white/45",
                            )}
                          />
                          <span
                            className={cn(
                              "relative flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-[10px] font-extrabold shadow-lg transition",
                              isActive
                                ? "border-white bg-[#d97f12] text-white scale-110"
                                : "border-white/85 bg-[#061326]/85 text-white group-hover:border-[#f5a623] group-hover:bg-[#d97f12]",
                            )}
                          >
                            {idx + 1}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "hidden rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-lg backdrop-blur-md transition sm:inline-block",
                            isActive
                              ? "border-[#f5a623]/70 bg-[#061326]/95 text-[#f5a623]"
                              : "border-white/20 bg-[#061326]/82 text-white opacity-90 group-hover:border-[#f5a623]/60 group-hover:opacity-100",
                          )}
                        >
                          {hs.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Subtle top/bottom cinema vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030812]/90 via-[#030812]/35 to-transparent"
            />

            {/* Floating Radar Minimap (bottom-left) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-4 z-20 hidden w-28 overflow-hidden rounded-xl border border-white/20 bg-[#061326]/85 p-1 shadow-xl backdrop-blur-md sm:block"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
                <img
                  src={env.imageUrl}
                  alt=""
                  className="h-full w-full object-cover opacity-55"
                />
                <div
                  className="absolute border border-[#f5a623] bg-[#f5a623]/15"
                  style={{
                    left: `${radarLeft}%`,
                    top: `${radarTop}%`,
                    width: `${radarW}%`,
                    height: `${radarH}%`,
                  }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between px-1 font-mono text-[8px] font-bold tracking-widest text-blue-200/75 uppercase">
                <span>RADAR</span>
                <span className="text-[#f5a623]">
                  {Math.round(camera.zoom * 100)}%
                </span>
              </div>
            </div>

            {/* Active Hotspot Floating Architectural Spec Card (bottom-right) */}
            <AnimatePresence>
              {activeHotspot ? (
                <motion.div
                  key={activeHotspot.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="absolute bottom-4 right-4 left-4 z-30 max-w-sm rounded-2xl border border-[#f5a623]/40 bg-[#061326]/92 p-4 shadow-2xl backdrop-blur-xl sm:left-auto sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded bg-[#d97f12]/25 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#f5a623] uppercase">
                      {activeHotspot.category}
                    </span>
                    <button
                      type="button"
                      onClick={resetView}
                      className="font-mono text-[10px] font-semibold text-blue-200/70 transition hover:text-white"
                    >
                      Visão geral ✕
                    </button>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white uppercase">
                    {activeHotspot.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-blue-100/85">
                    {activeHotspot.summary}
                  </p>
                  <p className="mt-2.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-[#7cc0ff]">
                    {activeHotspot.spec}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestQuote({
                        service_type: "projeto_arquitetonico_estrutural",
                        message: `Gostei do detalhe "${activeHotspot.label}" no ambiente "${env.title}" do Panorama Interativo.`,
                        source: "site_orcamento",
                      })
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#f5a623] transition hover:text-white"
                  >
                    Quero este padrão no meu projeto
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-2 rounded-full border border-white/12 bg-[#061326]/80 px-3.5 py-1.5 font-mono text-[10px] tracking-wider text-blue-100/80 uppercase backdrop-blur-md md:inline-flex"
                >
                  <Move className="h-3.5 w-3.5 text-[#f5a623]" />
                  Arraste para explorar · Duplo clique para dar zoom
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Camera Control Dock + Hotspot Quick-Jump Bar */}
          <div className="flex flex-col gap-4 border-t border-white/10 bg-[#071429]/95 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Hotspot quick buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-[0.16em] text-blue-200/60 uppercase">
                <Sparkles className="h-3 w-3 text-[#f5a623]" />
                Pontos:
              </span>
              {env.hotspots.map((hs, idx) => {
                const isActive = hs.id === activeHotspotId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => focusHotspot(hs)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      isActive
                        ? "border-[#f5a623] bg-[#d97f12] text-white"
                        : "border-white/12 bg-white/[0.04] text-blue-100/85 hover:border-white/30 hover:bg-white/10",
                    )}
                  >
                    <span className="font-mono text-[10px] opacity-75">
                      0{idx + 1}
                    </span>
                    {hs.label}
                  </button>
                );
              })}
            </div>

            {/* Zoom slider + controls */}
            <div className="flex items-center gap-2.5 self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setZoomLevel(camera.zoom - 0.35)}
                disabled={camera.zoom <= MIN_ZOOM + 0.02}
                aria-label="Afastar zoom"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 disabled:opacity-35"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>

              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.05}
                value={camera.zoom}
                onChange={(e) => setZoomLevel(Number(e.target.value))}
                aria-label="Nível de zoom do ambiente"
                className="arch-range w-24 sm:w-32"
              />

              <button
                type="button"
                onClick={() => setZoomLevel(camera.zoom + 0.35)}
                disabled={camera.zoom >= MAX_ZOOM - 0.02}
                aria-label="Aproximar zoom"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/15 disabled:opacity-35"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>

              <span className="min-w-[44px] text-right font-mono text-[11px] font-bold text-[#f5a623]">
                {Math.round(camera.zoom * 100)}%
              </span>

              <button
                type="button"
                onClick={resetView}
                aria-label="Centralizar visão geral"
                title="Voltar para visão geral"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-blue-100 transition hover:border-white/35 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-3 text-center font-mono text-[10px] text-blue-200/45 sm:text-right">
          *Ambientes ilustrativos de referência arquitetônica — preparados em{" "}
          <span className="text-blue-200/70">showcase.ts</span> para receber
          novas fotos panorâmicas e vídeos de obras entregues.
        </p>
      </div>
    </section>
  );
}
