"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  FileDown,
  Info,
  Landmark,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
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
  confort: { min: 3200, max: 3900 },
  diamante: { min: 3850, max: 4700 },
  sob_medida: { min: 3200, max: 3900 },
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

  const handleExportPdf = () => {
    const win = window.open("", "_blank", "width=900,height=780");
    if (!win) return;
    const today = new Date().toLocaleDateString("pt-BR");
    const origin = window.location.origin;
    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Estimativa Preliminar — S.Paulo Construtora</title>
<style>
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0d2b5b; margin: 0; padding: 28px; background: #fff; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0d2b5b; padding-bottom: 18px; }
  .header img { height: 74px; width: auto; }
  .meta { text-align: right; font-size: 12px; color: #4b5563; line-height: 1.5; }
  .meta strong { color: #0d2b5b; font-size: 13px; }
  .badge { display: inline-block; margin-top: 22px; background: #f3f0ea; color: #d97f12; font-weight: 700; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; padding: 6px 12px; border-radius: 999px; }
  h1 { margin: 10px 0 6px; font-size: 26px; letter-spacing: -0.01em; color: #0d2b5b; }
  .sub { margin: 0 0 22px; font-size: 13px; color: #4b5563; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 20px; }
  .box { border: 1px solid #d8d1c6; border-radius: 12px; padding: 14px 16px; background: #faf8f5; }
  .box .lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: #6b7280; }
  .box .val { margin-top: 6px; font-size: 16px; font-weight: 800; color: #0d2b5b; }
  .highlight { border-radius: 14px; background: #061326; color: #fff; padding: 20px 22px; display: grid; grid-template-columns: 1.3fr 1fr; gap: 20px; margin-bottom: 20px; }
  .highlight .lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 0.14em; color: #93c5fd; }
  .highlight .big { margin-top: 6px; font-size: 24px; font-weight: 800; color: #f5a623; }
  .highlight .big2 { margin-top: 6px; font-size: 22px; font-weight: 800; color: #ffffff; }
  .highlight .hint { margin-top: 4px; font-size: 11px; color: #cbd5e1; }
  .note { font-size: 11px; line-height: 1.55; color: #4b5563; border-left: 3px solid #d97f12; padding: 10px 14px; background: #fffbeb; border-radius: 0 8px 8px 0; }
  .footer { margin-top: 28px; border-top: 1px solid #e5e0d7; padding-top: 14px; display: flex; justify-content: space-between; font-size: 11px; color: #4b5563; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="header">
    <img src="${origin}/images/logo-oficial-dark.png" alt="S.Paulo Construtora" />
    <div class="meta">
      <strong>S.Paulo Construtora</strong><br />
      ${COMPANY.address.formatted}<br />
      WhatsApp: ${COMPANY.phoneDisplay} · ${COMPANY.instagramHandle}<br />
      Emitido em ${today}
    </div>
  </div>
  <span class="badge">Estimativa Orientativa · Financiamento Caixa</span>
  <h1>Resumo de Pré-Simulação de Obra</h1>
  <p class="sub">Documento orientativo gerado no site oficial da S.Paulo Construtora para planejamento familiar inicial.</p>
  <div class="grid">
    <div class="box"><div class="lbl">Padrão Construtivo</div><div class="val">${STANDARD_LABELS[standard]}</div></div>
    <div class="box"><div class="lbl">Área Construída Estimada</div><div class="val">${area} m²</div></div>
    <div class="box"><div class="lbl">Situação do Terreno</div><div class="val">${LAND_LABELS[land]}</div></div>
    <div class="box"><div class="lbl">Renda Familiar Informada</div><div class="val">${formatCurrencyBRL(income)} / mês</div></div>
  </div>
  <div class="highlight">
    <div>
      <div class="lbl">Faixa Orientativa de Construção*</div>
      <div class="big">${formatCurrencyBRL(estimate.min)} – ${formatCurrencyBRL(estimate.max)}</div>
      <div class="hint">${land === "nao_procurando" ? "Estimativa referente à obra (não inclui o valor do terreno)." : "Estimativa referente à execução completa da obra."}</div>
    </div>
    <div>
      <div class="lbl">Margem de Parcela (até 30%)</div>
      <div class="big2">${formatCurrencyBRL(estimate.maxParcela)} / mês</div>
      <div class="hint">Referência inicial para crédito habitacional Caixa.</div>
    </div>
  </div>
  <div class="note">
    <strong>Aviso importante:</strong> Os valores acima são estimativas paramétricas orientativas para planejamento inicial e não constituem proposta contratual fechada nem aprovação de crédito. O orçamento executivo definitivo é elaborado após análise do terreno, projeto arquitetônico/estrutural e especificações escolhidas; a aprovação do financiamento é exclusiva da Caixa Econômica Federal.
  </div>
  <div class="footer">
    <span><strong>Responsável Técnico:</strong> ${COMPANY.leadEngineer} (${COMPANY.leadEngineerRegistration})</span>
    <span>${origin}</span>
  </div>
  <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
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
                        id: "confort",
                        label: "Padrão Confort",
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

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <button
                    type="button"
                    onClick={handleSend}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e08615] px-5 py-3.5 text-sm font-bold text-[#061326] transition hover:bg-[#f5a623] sm:col-span-7"
                  >
                    Enviar pré-análise para nossa equipe
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3.5 text-xs font-bold text-white transition hover:border-[#7cc0ff]/55 hover:bg-white/10 sm:col-span-5"
                  >
                    <FileDown className="h-4 w-4 text-[#7cc0ff]" />
                    Baixar resumo (PDF)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
