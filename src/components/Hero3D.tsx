"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  Compass,
  HardHat,
  Home,
  Moon,
  Rotate3d,
  Star,
  Sun,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { cn } from "@/lib/utils";
import { HouseCanvas } from "./scene/HouseCanvas";
import type {
  BuildPhase,
  HouseModelKey,
  LightingMode,
} from "./scene/HouseModels";

const PHASES: { id: BuildPhase; code: string; label: string; icon: typeof Compass }[] = [
  { id: "blueprint", code: "01", label: "Projeto", icon: Compass },
  { id: "structure", code: "02", label: "Estrutura", icon: HardHat },
  { id: "delivery", code: "03", label: "Entrega", icon: Home },
];

const QUICK_MODELS: { id: HouseModelKey; label: string; short: string }[] = [
  { id: "diamante-250", label: "Diamante 250 m²", short: "250 m²" },
  { id: "terrea-200", label: "Térrea 200 m²", short: "200 m²" },
  { id: "ouro-100", label: "Ouro 100 m²", short: "100 m²" },
];

export function Hero3D() {
  const [phase, setPhase] = useState<BuildPhase>("delivery");
  const [lighting, setLighting] = useState<LightingMode>("twilight");
  const [model, setModel] = useState<HouseModelKey>("diamante-250");

  return (
    <section
      id="inicio"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#061326] pt-24 pb-12 text-white lg:pt-20 lg:pb-8"
    >
      {/* Layered architectural backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_72%_46%,rgba(30,99,184,0.28),transparent_68%),radial-gradient(ellipse_50%_45%_at_16%_85%,rgba(217,127,18,0.12),transparent_70%),linear-gradient(180deg,rgba(5,15,32,0.4)_0%,rgba(6,19,38,0.15)_50%,rgba(5,15,32,0.92)_100%)]"
      />

      {/* Subtle architectural coordinate hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-8 hidden items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-blue-200/45 uppercase xl:flex"
      >
        <span>05°05&apos;06&quot;S</span>
        <span className="h-px w-8 bg-blue-300/25" />
        <span>42°44&apos;21&quot;W</span>
        <span className="h-px w-8 bg-blue-300/25" />
        <span>TERESINA · PI</span>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Left editorial copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 xl:col-span-5"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#3b93e8]/30 bg-[#0d2b5b]/60 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f5a623]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-blue-100 uppercase">
              {COMPANY.address.city} · {COMPANY.address.state} ·{" "}
              {COMPANY.experienceYears} anos
            </span>
          </div>

          <h1 className="font-display text-[3.35rem] font-extrabold leading-[0.92] tracking-[-0.015em] text-white uppercase sm:text-[4.4rem] xl:text-[5rem]">
            Construindo{" "}
            <span className="inline text-[#7cc0ff]">sonhos</span>
            <br />
            com segurança.
          </h1>

          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-blue-100/78 sm:text-base">
            {COMPANY.heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#orcamento"
              className="group inline-flex items-center gap-2 rounded-full bg-[#d97f12] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(217,127,18,0.32)] transition-all hover:bg-[#ea8f1f]"
            >
              Solicitar orçamento
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#maquete"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <Box className="h-4 w-4 text-[#7cc0ff]" />
              Abrir maquete 3D
            </a>
          </div>

          {/* Verified key metrics */}
          <dl className="mt-9 grid max-w-md grid-cols-3 gap-5 border-t border-white/12 pt-6">
            <div>
              <dt className="text-[11px] font-medium text-blue-200/60">
                Experiência
              </dt>
              <dd className="mt-0.5 font-display text-3xl font-bold tracking-tight text-white">
                +15 anos
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-blue-200/60">
                Google ({COMPANY.rating.count} aval.)
              </dt>
              <dd className="mt-0.5 flex items-center gap-1 font-display text-3xl font-bold tracking-tight text-white">
                {COMPANY.rating.score}
                <Star className="h-4 w-4 fill-[#f5a623] text-[#f5a623]" />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-blue-200/60">
                Instagram
              </dt>
              <dd className="mt-0.5 font-display text-3xl font-bold tracking-tight text-white">
                4,9k+
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* Right unified interactive 3D architectural stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-7 xl:col-span-7"
        >
          <div className="relative h-[430px] w-full overflow-hidden rounded-3xl border border-white/12 bg-[radial-gradient(ellipse_at_center,rgba(16,67,143,0.28)_0%,rgba(6,19,38,0.85)_75%)] shadow-[0_30px_90px_rgba(0,0,0,0.5)] sm:h-[500px] lg:h-[560px]">
            {/* Top subtle corner metadata & quick model selector */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 p-3.5 sm:p-5">
              <div className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-white/12 bg-[#061326]/78 p-1 backdrop-blur-md sm:gap-1">
                {QUICK_MODELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModel(m.id)}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3 py-1 font-mono text-[10px] font-medium tracking-wider uppercase transition-all sm:text-[11px]",
                      model === m.id
                        ? "bg-[#10438f] text-white shadow-sm"
                        : "text-blue-100/70 hover:text-white",
                    )}
                  >
                    <span className="sm:hidden">{m.short}</span>
                    <span className="hidden sm:inline">{m.label}</span>
                  </button>
                ))}
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#061326]/65 px-3 py-1.5 font-mono text-[10px] tracking-widest text-blue-200/75 uppercase backdrop-blur-md sm:inline-flex">
                <Rotate3d className="h-3.5 w-3.5 text-[#7cc0ff]" />
                Arraste para girar
              </div>
            </div>

            {/* Live Three.js / React Three Fiber canvas */}
            <HouseCanvas
              eager
              model={model}
              phase={phase}
              lighting={lighting}
              cameraPosition={[14.2, 8.2, 15.0]}
              autoRotateSpeed={0.09}
            />

            {/* Bottom minimal floating phase & lighting bar */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 p-3 sm:p-5">
              <div
                role="tablist"
                aria-label="Fase construtiva da maquete 3D"
                className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-[#061326]/82 p-1 backdrop-blur-md sm:gap-1"
              >
                {PHASES.map((p) => {
                  const Icon = p.icon;
                  const active = phase === p.id;
                  return (
                    <button
                      key={p.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setPhase(p.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all sm:px-3.5 sm:text-xs",
                        active
                          ? "bg-white text-[#07162e] shadow-sm"
                          : "text-blue-100/75 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden font-mono text-[10px] opacity-60 sm:inline">
                        {p.code}
                      </span>
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setLighting((l) => (l === "twilight" ? "day" : "twilight"))
                }
                aria-label={
                  lighting === "twilight"
                    ? "Mudar iluminação para dia"
                    : "Mudar iluminação para crepúsculo"
                }
                className="pointer-events-auto inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#061326]/82 text-xs font-medium text-blue-100 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
              >
                {lighting === "twilight" ? (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#f5a623]" />
                    <span className="hidden sm:inline">Crepúsculo</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#f5a623]" />
                    <span className="hidden sm:inline">Dia</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-2.5 text-center font-mono text-[10px] tracking-[0.14em] text-blue-200/45 uppercase lg:text-right">
            Maquete volumétrica interativa · alterne entre projeto, estrutura e
            entrega
          </p>
        </motion.div>
      </div>
    </section>
  );
}
