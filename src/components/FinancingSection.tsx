"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Info,
  Landmark,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  LAND_LABELS,
  STANDARD_LABELS,
  type LandStatus,
  type QuotePrefill,
  type StandardChoice,
} from "@/lib/types";
import { cn, formatCurrencyBRL } from "@/lib/utils";

/**
 * Orientative parametric ranges (R$/m²) strictly for early visualization —
 * does NOT constitute an official quote or Caixa Econômica Federal approval.
 */
const RATE_BANDS: Record<StandardChoice, { min: number; max: number }> = {
  ouro: { min: 2700, max: 3250 },
  sob_medida: { min: 3200, max: 3900 },
  diamante: { min: 3850, max: 4700 },
};

const CAIXA_CRITERIA = [
  {
    icon: Wallet,
    title: "Renda familiar compatível",
    desc: "Composição de renda familiar formal ou comprovada compatível com a parcela estimada.",
  },
  {
    icon: BadgeCheck,
    title: "Margem para financiamento",
    desc: "Comprometimento de renda dentro do limite permitido para liberação do crédito habitacional.",
  },
  {
    icon: ShieldCheck,
    title: "Sem restrição no nome",
    desc: "CPF regularizado para aprovação junto à Caixa Econômica Federal.",
  },
];

export function FinancingSection({
  onApplySimulation,
}: {
  onApplySimulation: (prefill: QuotePrefill) => void;
}) {
  const [land, setLand] = useState<LandStatus>("nao_procurando");
  const [standard, setStandard] = useState<StandardChoice>("ouro");
  const [area, setArea] = useState(120);
  const [income, setIncome] = useState(12000);

  const estimate = useMemo(() => {
    const band = RATE_BANDS[standard];
    const min = Math.round((area * band.min) / 5000) * 5000;
    const max = Math.round((area * band.max) / 5000) * 5000;
    const maxParcela = Math.round(income * 0.3);
    return { min, max, maxParcela };
  }, [area, standard, income]);

  const handleSend = () => {
    const rangeText = `${formatCurrencyBRL(estimate.min)} a ${formatCurrencyBRL(estimate.max)} (obra estimativa orientativa)`;
    onApplySimulation({
      service_type:
        land === "nao_procurando" || land === "sim_financiado"
          ? "terreno_construcao_caixa"
          : "construcao_terreno_proprio",
      has_land: land,
      estimated_area_m2: area,
      standard,
      budget_range: rangeText,
      source: "simulador_caixa",
      message: `Pré-simulação no site: ${area} m², ${STANDARD_LABELS[standard]}, renda familiar aprox. ${formatCurrencyBRL(income)}/mês. Terreno: ${LAND_LABELS[land]}.`,
    });
  };

  return (
    <section
      id="financiamento"
      className="scroll-mt-14 bg-[#07162e] bg-blueprint-grid py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left editorial info */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f5a623]/40 bg-[#f5a623]/12 px-3.5 py-1.5">
              <Landmark className="h-3.5 w-3.5 text-[#f5a623]" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#ffd28a] uppercase">
                Financiamento Caixa
              </span>
            </div>

            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[0.95] text-white uppercase sm:text-5xl">
              Seu terreno pode virar a casa dos seus sonhos
            </h2>

            <p className="mt-4 text-base leading-relaxed text-blue-100/80">
              Acompanhamos todo o processo de{" "}
              <strong className="text-white">
                Aquisição de Terreno e Construção pela Caixa Econômica Federal
              </strong>{" "}
              — inclusive para quem ainda está pagando o lote diretamente à
              loteadora ou prefere construir com recursos próprios.
            </p>

            <div className="mt-8 space-y-4">
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#7cc0ff] uppercase">
                Principais critérios exigidos pela Caixa
              </p>
              {CAIXA_CRITERIA.map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#0b2042]/90 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5a623]/15 text-[#f5a623]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        {c.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-blue-100/75">
                        {c.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right interactive orientative simulator */}
          <div className="rounded-3xl border border-white/15 bg-[#0b1f3f] p-6 shadow-2xl sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10438f] text-white">
                  <Calculator className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-white uppercase">
                    Pré-simulador orientativo
                  </h3>
                  <p className="text-xs text-blue-200/70">
                    Ajuste os parâmetros e envie para análise personalizada
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {/* Land status */}
              <div>
                <span className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-200/80 uppercase">
                  1. Situação do terreno
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { id: "nao_procurando", label: "Comprar + construir" },
                      { id: "sim_financiado", label: "Financiado (loteadora)" },
                      { id: "sim_quitado", label: "Já tenho quitado" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLand(opt.id)}
                      className={cn(
                        "rounded-xl border px-3.5 py-3 text-xs font-semibold transition",
                        land === opt.id
                          ? "border-[#f5a623] bg-[#f5a623]/18 text-white"
                          : "border-white/12 bg-white/5 text-blue-100/80 hover:border-white/30",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Standard */}
              <div>
                <span className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-200/80 uppercase">
                  2. Padrão de acabamento
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { id: "ouro", label: "Padrão Ouro", hint: "Custo-benefício" },
                      {
                        id: "sob_medida",
                        label: "Contemporânea",
                        hint: "Alto equilíbrio",
                      },
                      {
                        id: "diamante",
                        label: "Padrão Diamante",
                        hint: "Alto padrão",
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStandard(opt.id)}
                      className={cn(
                        "rounded-xl border px-3.5 py-3 text-left transition",
                        standard === opt.id
                          ? "border-[#f5a623] bg-[#f5a623]/18 text-white"
                          : "border-white/12 bg-white/5 text-blue-100/80 hover:border-white/30",
                      )}
                    >
                      <span className="block text-xs font-bold">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-blue-200/70">
                        {opt.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Area slider */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sim-area"
                    className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-200/80 uppercase"
                  >
                    3. Área construída desejada
                  </label>
                  <span className="font-display text-2xl font-bold text-[#f5a623]">
                    {area} m²
                  </span>
                </div>
                <input
                  id="sim-area"
                  type="range"
                  min={70}
                  max={350}
                  step={10}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="arch-range mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-blue-200/55">
                  <span>70 m²</span>
                  <span>140 m²</span>
                  <span>210 m²</span>
                  <span>280 m²</span>
                  <span>350 m²</span>
                </div>
              </div>

              {/* Monthly income slider */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sim-income"
                    className="font-mono text-[11px] font-semibold tracking-[0.16em] text-blue-200/80 uppercase"
                  >
                    4. Renda familiar mensal aproximada
                  </label>
                  <span className="font-display text-2xl font-bold text-white">
                    {formatCurrencyBRL(income)}
                  </span>
                </div>
                <input
                  id="sim-income"
                  type="range"
                  min={4000}
                  max={40000}
                  step={1000}
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="arch-range mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-blue-200/55">
                  <span>R$ 4 mil</span>
                  <span>R$ 13 mil</span>
                  <span>R$ 22 mil</span>
                  <span>R$ 31 mil</span>
                  <span>R$ 40 mil+</span>
                </div>
              </div>

              {/* Result panel */}
              <div className="rounded-2xl border border-[#52a8ff]/25 bg-[#061326] p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-blue-200/65 uppercase">
                      Faixa orientativa de obra*
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-white">
                      {formatCurrencyBRL(estimate.min)} –{" "}
                      <span className="text-[#f5a623]">
                        {formatCurrencyBRL(estimate.max)}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-blue-200/65">
                      {land === "nao_procurando"
                        ? "Não inclui o valor do terreno."
                        : "Considerando apenas a construção."}
                    </p>
                  </div>
                  <div className="border-t border-white/10 pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-blue-200/65 uppercase">
                      Referência de margem (até 30%)
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-[#7cc0ff]">
                      {formatCurrencyBRL(estimate.maxParcela)}
                      <span className="font-sans text-xs font-medium text-blue-200/70">
                        /mês
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-blue-200/65">
                      Base inicial para avaliação de crédito.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/5 p-3 text-[11px] leading-relaxed text-blue-100/70">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7cc0ff]" />
                  <span>
                    *Valores ilustrativos de referência para planejamento
                    inicial. O orçamento real depende do projeto, topografia do
                    terreno e especificações; as condições de crédito são
                    definidas exclusivamente pela Caixa Econômica Federal.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSend}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e08615] px-5 py-3.5 text-sm font-bold text-[#061326] transition hover:bg-[#f5a623]"
                >
                  Enviar pré-análise para nossa equipe
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
