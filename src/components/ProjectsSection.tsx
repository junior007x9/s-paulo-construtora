"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Box,
  Car,
  Layers,
  MapPin,
  Maximize2,
  Waves,
} from "lucide-react";
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  type Project,
  type ProjectCategory,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { TiltCard } from "./TiltCard";
import type { HouseModelKey } from "./scene/HouseModels";

const FILTERS: { id: "todos" | ProjectCategory; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "residencial", label: "Residencial" },
  { id: "projeto", label: "Projetos" },
  { id: "obra", label: "Em Obra" },
  { id: "reforma", label: "Reformas" },
];

export function ProjectsSection({
  projects,
  onInspect3D,
}: {
  projects: Project[];
  onInspect3D: (model: HouseModelKey) => void;
}) {
  const [filter, setFilter] = useState<"todos" | ProjectCategory>("todos");

  const visible = useMemo(() => {
    if (filter === "todos") return projects;
    return projects.filter((p) => p.category === filter);
  }, [projects, filter]);

  return (
    <section
      id="projetos"
      className="bg-cement-surface relative scroll-mt-14 py-24 text-[#172030] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#d4cdc2] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-semibold tracking-[0.22em] text-[#10438f] uppercase">
              Portfólio · Terras Alphaville &amp; Teresina
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#0d2b5b] uppercase sm:text-5xl">
              Projetos e padrões construtivos
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4f5866] sm:text-base">
              Linhas residenciais projetadas para o clima e o padrão de Teresina
              — atualizadas em tempo real pelo painel administrativo da
              construtora.
            </p>
          </div>

          <div
            className="flex shrink-0 flex-wrap gap-2 lg:flex-nowrap"
            role="tablist"
            aria-label="Filtrar projetos por categoria"
          >
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition-all",
                    active
                      ? "bg-[#0d2b5b] text-white shadow-sm"
                      : "border border-[#cdc5b9] bg-white/70 text-[#2e3a4c] hover:border-[#0d2b5b]/40 hover:bg-white",
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-[#c8c0b4] bg-white/60 p-12 text-center">
            <p className="text-sm font-medium text-[#4f5866]">
              Nenhum projeto encontrado nesta categoria no momento.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.42, delay: Math.min(index * 0.05, 0.25) }}
                className="h-full"
              >
                <TiltCard
                  maxTilt={4.5}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d8d1c6] bg-white shadow-[0_10px_30px_rgba(13,43,91,0.06)] transition-shadow hover:shadow-[0_22px_50px_rgba(13,43,91,0.14)]"
                >
                  <Link
                    href={`/projetos/${project.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0d2b5b]"
                  >
                    <img
                      src={project.image_url}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061326]/70 via-transparent to-[#061326]/20" />

                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#061326]/82 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-sm">
                        {project.tier}
                      </span>
                      <span className="rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-[#0d2b5b]">
                        {PROJECT_STATUS_LABELS[project.status]}
                      </span>
                    </div>

                    <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/92">
                        <MapPin className="h-3 w-3 text-[#f5a623]" />
                        {project.location}
                      </span>
                      {project.is_illustrative ? (
                        <span className="rounded bg-black/55 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-white/80 uppercase backdrop-blur-sm">
                          Ilustrativo
                        </span>
                      ) : null}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#10438f] uppercase">
                        {PROJECT_CATEGORY_LABELS[project.category]}
                      </span>
                      {project.financing_eligible ? (
                        <span className="font-mono text-[10px] font-medium text-[#b56607]">
                          Aceita Caixa
                        </span>
                      ) : null}
                    </div>

                    <Link
                      href={`/projetos/${project.slug}`}
                      className="mt-1.5 block"
                    >
                      <h3 className="font-display text-2xl font-bold leading-tight text-[#0d2b5b] transition-colors group-hover:text-[#10438f]">
                        {project.title}
                      </h3>
                    </Link>
                    {project.subtitle ? (
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#586272]">
                        {project.subtitle}
                      </p>
                    ) : null}

                    {/* Compact architectural specs */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-[#ece7df] pt-4 text-xs font-medium text-[#2c384a]">
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5 text-[#10438f]" />
                        {project.area_m2} m²
                      </span>
                      {project.suites > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-[#10438f]" />
                          {project.suites}{" "}
                          {project.suites === 1 ? "suíte" : "suítes"}
                        </span>
                      ) : null}
                      {project.bathrooms > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Bath className="h-3.5 w-3.5 text-[#10438f]" />
                          {project.bathrooms} banh.
                        </span>
                      ) : null}
                      {project.floors > 1 ? (
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5 text-[#10438f]" />
                          {project.floors} pav.
                        </span>
                      ) : null}
                      {project.parking > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Car className="h-3.5 w-3.5 text-[#10438f]" />
                          {project.parking} vagas
                        </span>
                      ) : null}
                      {project.has_pool ? (
                        <span className="inline-flex items-center gap-1">
                          <Waves className="h-3.5 w-3.5 text-[#10438f]" />
                          Piscina
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <Link
                        href={`/projetos/${project.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold tracking-wide text-[#0d2b5b] uppercase transition-colors hover:text-[#d97f12]"
                      >
                        Ver detalhes
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>

                      {project.model_3d !== "none" ? (
                        <button
                          type="button"
                          onClick={() =>
                            onInspect3D(project.model_3d as HouseModelKey)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b5b]/20 bg-[#f4f2ee] px-3 py-1.5 text-[11px] font-semibold text-[#0d2b5b] transition-colors hover:bg-[#0d2b5b] hover:text-white"
                        >
                          <Box className="h-3 w-3" />
                          Ver em 3D
                        </button>
                      ) : null}
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-[#6e747e]">
          * Os renders marcados como <strong>Ilustrativo</strong> representam
          fielmente as plantas e padrões divulgados pela S.Paulo Construtora e
          podem ser substituídos pelas fotos oficiais em alta resolução pelo{" "}
          <Link href="/admin" className="font-semibold text-[#0d2b5b] underline">
            painel administrativo
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
