"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  HardHat,
  Home,
  Layers,
  Moon,
  Rotate3d,
  Sun,
  ZoomIn,
} from "lucide-react";
import { MODEL_SPECS } from "@/lib/company";
import type { QuotePrefill, StandardChoice } from "@/lib/types";
import { cn } from "@/lib/utils";
import { HouseCanvas } from "./scene/HouseCanvas";
import type {
  BuildPhase,
  HouseModelKey,
  LightingMode,
} from "./scene/HouseModels";

const PHASES: { id: BuildPhase; label: string; icon: typeof Compass }[] = [
  { id: "blueprint", label: "01 · Blueprint", icon: Compass },
  { id: "structure", label: "02 · Estrutura", icon: HardHat },
  { id: "delivery", label: "03 · Acabamento", icon: Home },
];

export function MaqueteStudio({
  selectedModel,
  onSelectModel,
  onRequestQuote,
}: {
  selectedModel: HouseModelKey;
  onSelectModel: (model: HouseModelKey) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}) {
  const [phase, setPhase] = useState<BuildPhase>("delivery");
  const [lighting, setLighting] = useState<LightingMode>("twilight");
  const [exploded, setExploded] = useState(false);
  const [enableZoom, setEnableZoom] = useState(false);

  const spec =
    MODEL_SPECS.find((m) => m.id === selectedModel) ?? MODEL_SPECS[0];

  const handleQuote = () => {
    const standard: StandardChoice =
      spec.id === "diamante-250"
        ? "diamante"
        : spec.id === "ouro-100"
          ? "ouro"
          : "sob_medida";
    onRequestQuote({
      estimated_area_m2: spec.area,
      standard,
      service_type: "terreno_construcao_caixa",
      message: `Tenho interesse no modelo ${spec.name} (${spec.areaLabel}) exibido na maquete 3D.`,
      source: "site_orcamento",
    });
  };

  return (
    <section
      id="maquete"
      className="relative scroll-mt-14 overflow-hidden bg-[#061326] bg-blueprint-grid py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#7cc0ff] uppercase">
              Estúdio de Maquete 3D Interativa
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] text-white uppercase sm:text-5xl">
              Inspecione do projeto estrutural à entrega final
            </h2>
            <p className="mt-3 text-base text-blue-100/75">
              Alterne entre os três padrões de referência no Terras Alphaville
              Teresina, explore as fases da obra e ative o corte explodido para
              visualizar a distribuição interna dos pavimentos.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MODEL_SPECS.map((m) => {
              const active = m.id === selectedModel;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectModel(m.id as HouseModelKey)}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-left transition",
                    active
                      ? "border-[#f5a623] bg-[#f5a623]/15 text-white"
                      : "border-white/15 bg-white/5 text-blue-100/80 hover:border-white/30 hover:bg-white/10",
                  )}
                >
                  <span className="block font-mono text-[10px] tracking-wider text-[#f5a623] uppercase">
                    {m.areaLabel}
                  </span>
                  <span className="block text-sm font-bold">{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 3D Inspector viewport */}
          <div className="flex flex-col gap-3 lg:col-span-8">
            <div
              className={cn(
                "relative h-[400px] w-full overflow-hidden rounded-3xl border border-white/15 shadow-2xl sm:h-[500px]",
                phase === "blueprint"
                  ? "bg-[#05152e]"
                  : lighting === "twilight"
                    ? "bg-gradient-to-b from-[#0c2347] via-[#081730] to-[#040b18]"
                    : "bg-gradient-to-b from-[#8bbbe6] via-[#c8e0f6] to-[#e9f0f7]",
              )}
            >
              <HouseCanvas
                model={selectedModel}
                phase={phase}
                lighting={lighting}
                exploded={exploded}
                enableZoom={enableZoom}
                cameraPosition={[14.8, 8.8, 15.8]}
                autoRotateSpeed={0.06}
              />

              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/15 bg-[#061326]/75 px-3 py-1 font-mono text-[10px] tracking-wider text-blue-100 uppercase backdrop-blur-md">
                {spec.type} · {exploded ? "Corte explodido ativo" : "Volume fechado"}
              </div>
              <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#061326]/75 px-3 py-1 font-mono text-[10px] tracking-wider text-blue-100/85 uppercase backdrop-blur-md">
                <Rotate3d className="h-3.5 w-3.5 text-[#7cc0ff]" />
                {enableZoom ? "Arraste + scroll para zoom" : "Arraste para girar 360°"}
              </div>
            </div>

            {/* Interactive control bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/12 bg-[#0a1d3b] p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {PHASES.map((p) => {
                  const Icon = p.icon;
                  const active = phase === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPhase(p.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                        active
                          ? "bg-[#f5a623] text-[#061326]"
                          : "bg-white/5 text-blue-100 hover:bg-white/12",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  aria-pressed={exploded}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                    exploded
                      ? "border-[#52a8ff] bg-[#10438f] text-white"
                      : "border-white/15 bg-white/5 text-blue-100 hover:bg-white/10",
                  )}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {exploded ? "Fechar pavimentos" : "Explodir pavimentos"}
                </button>
                <button
                  type="button"
                  onClick={() => setEnableZoom((z) => !z)}
                  aria-pressed={enableZoom}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition",
                    enableZoom
                      ? "border-[#52a8ff] bg-[#10438f] text-white"
                      : "border-white/15 bg-white/5 text-blue-100 hover:bg-white/10",
                  )}
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  Zoom
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLighting((l) => (l === "twilight" ? "day" : "twilight"))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-blue-100 transition hover:bg-white/10"
                >
                  {lighting === "twilight" ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#f5a623]" /> Dia
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[#7cc0ff]" /> Noite
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Synchronized technical specification panel */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#0a1d3b] p-6 sm:p-7 lg:col-span-4">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#f5a623] uppercase">
                {spec.location}
              </span>
              <h3 className="mt-1.5 font-display text-3xl font-extrabold text-white uppercase">
                {spec.name} · {spec.areaLabel}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-blue-100/80">
                {spec.summary}
              </p>

              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {spec.specs.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <dt className="text-blue-200/70">{row.label}</dt>
                    <dd className="text-right font-semibold text-white">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleQuote}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e08615] px-5 py-3.5 text-sm font-bold text-[#061326] transition hover:bg-[#f5a623]"
              >
                Orçar este padrão ({spec.areaLabel})
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href={`/projetos/${spec.slug}`}
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white"
              >
                Abrir ficha completa do projeto
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
