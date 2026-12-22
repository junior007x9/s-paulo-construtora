"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Check, Crown, Gem, Home, Sparkles } from "lucide-react";
import type { QuotePrefill, StandardChoice } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StandardTierCard {
  id: StandardChoice;
  name: string;
  badge: string;
  featured?: boolean;
  icon: typeof Home;
  areaRange: string;
  suggestedArea: number;
  tagline: string;
  timeline: string;
  financing: string;
  features: { label: string; value: string }[];
  highlights: string[];
}

const STANDARDS_COMPARE: StandardTierCard[] = [
  {
    id: "ouro",
    name: "Padrão Ouro",
    badge: "Custo-Benefício Inteligente",
    icon: Home,
    areaRange: "90 a 130 m²",
    suggestedArea: 100,
    tagline:
      "Entrada ideal para quem busca residência moderna em condomínio ou bairro planejado com ótimo aproveitamento no financiamento Caixa.",
    timeline: "6 a 8 meses",
    financing: "100% compatível (Terreno + Construção)",
    features: [
      { label: "Volumetria", value: "Térrea com pé-direito duplo na sala" },
      { label: "Fachada", value: "Platibanda grafite + volume em pedra/textura" },
      { label: "Esquadrias", value: "Alumínio linha contemporânea com vidro temperado" },
      { label: "Pisos & Bancadas", value: "Porcelanato polido/acetinado + granito nobre" },
      { label: "Área Gourmet", value: "Integrada à cozinha e varanda" },
    ],
    highlights: [
      "Projeto arquitetônico + estrutural incluso",
      "Acompanhamento de engenheiro em obra",
      "Excelente liquidez e valorização",
    ],
  },
  {
    id: "confort",
    name: "Padrão Confort",
    badge: "Mais Procurado",
    featured: true,
    icon: Sparkles,
    areaRange: "140 a 210 m²",
    suggestedArea: 180,
    tagline:
      "O equilíbrio perfeito entre amplitude, sofisticação de fachada e lazer completo — ideal para famílias que desejam conforto térreo sem abrir mão do design.",
    timeline: "8 a 11 meses",
    financing: "Compatível Caixa ou recursos próprios",
    features: [
      { label: "Volumetria", value: "Térrea ampla ou semi-integrada com 3 suítes" },
      { label: "Fachada", value: "Platibanda em balanço, ripado e iluminação cênica" },
      { label: "Esquadrias", value: "Linha Suprema/Gold preto fosco piso-teto" },
      { label: "Pisos & Bancadas", value: "Grandes formatos + quartzito / mármore selecionado" },
      { label: "Área Gourmet", value: "Churrasqueira, ilha central e piscina com deck" },
    ],
    highlights: [
      "Projeto 3D completo + compatibilização",
      "Infraestrutura pronta para automação e LED",
      "Escritório privativo + suíte master com closet",
    ],
  },
  {
    id: "diamante",
    name: "Padrão Diamante",
    badge: "Alto Padrão Exclusivo",
    icon: Gem,
    areaRange: "220 a 350+ m²",
    suggestedArea: 250,
    tagline:
      "Arquitetura autoral de impacto em dois pavimentos ou térrea monumental, acabamentos nobres selecionados e lazer de resort privativo.",
    timeline: "11 a 15 meses",
    financing: "Caixa Alto Padrão ou administração personalizada",
    features: [
      { label: "Volumetria", value: "Sobrado com pé-direito duplo 6m e grandes vãos" },
      { label: "Fachada", value: "Concreto aparente, pedra natural, madeira freijó e vidro" },
      { label: "Esquadrias", value: "Linha Gold / panorâmicas acústicas de alta performance" },
      { label: "Pisos & Bancadas", value: "Lastras nobres, quartzito natural e marcenaria integrada" },
      { label: "Área Gourmet", value: "Espaço gourmet completo + piscina borda infinita/prainha" },
    ],
    highlights: [
      "Assinatura arquitetônica 100% sob medida",
      "Luminotécnico cênico + paisagismo integrado",
      "Diário de obra dedicado até a entrega das chaves",
    ],
  },
];

export function StandardsCompareSection({
  onSelectStandard,
}: {
  onSelectStandard: (prefill: QuotePrefill) => void;
}) {
  return (
    <section
      id="padroes"
      className="scroll-mt-14 bg-[#f3f0ea] py-20 text-[#172030] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
            <Crown className="h-3.5 w-3.5 text-[#d97f12]" />
            Compare os Padrões S.Paulo
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.94] text-[#0d2b5b] uppercase sm:text-5xl">
            Ouro, Confort ou Diamante: escolha o padrão ideal
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5563] sm:text-base">
            Cada linha construtiva é adaptada ao seu terreno e ao seu orçamento
            com a mesma rigorosa qualidade estrutural e acompanhamento do
            engenheiro.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {STANDARDS_COMPARE.map((tier, idx) => {
            const Icon = tier.icon;
            return (
              <motion.article
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={cn(
                  "relative flex flex-col justify-between rounded-3xl border p-6 transition sm:p-7",
                  tier.featured
                    ? "border-[#0d2b5b] bg-[#061326] text-white shadow-[0_24px_70px_rgba(6,19,38,0.28)] lg:-translate-y-2"
                    : "border-[#d8d1c6] bg-white text-[#172030] shadow-xs hover:border-[#0d2b5b]/40 hover:shadow-lg",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase",
                        tier.featured
                          ? "bg-[#d97f12] text-white"
                          : "bg-[#f3f0ea] text-[#0d2b5b]",
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {tier.badge}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-xs font-bold",
                        tier.featured ? "text-[#f5a623]" : "text-[#10438f]",
                      )}
                    >
                      {tier.areaRange}
                    </span>
                  </div>

                  <h3
                    className={cn(
                      "mt-5 font-display text-4xl font-extrabold leading-none uppercase",
                      tier.featured ? "text-white" : "text-[#0d2b5b]",
                    )}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={cn(
                      "mt-2.5 text-xs leading-relaxed sm:text-sm",
                      tier.featured ? "text-blue-100/80" : "text-[#4b5563]",
                    )}
                  >
                    {tier.tagline}
                  </p>

                  {/* Meta pills */}
                  <div
                    className={cn(
                      "mt-5 grid grid-cols-2 gap-2 rounded-2xl border p-3 text-xs",
                      tier.featured
                        ? "border-white/12 bg-white/[0.04]"
                        : "border-[#ebe6de] bg-[#f8f6f2]",
                    )}
                  >
                    <div>
                      <span
                        className={cn(
                          "block font-mono text-[9px] uppercase",
                          tier.featured ? "text-blue-200/60" : "text-[#6b7280]",
                        )}
                      >
                        Prazo médio
                      </span>
                      <span className="font-bold">{tier.timeline}</span>
                    </div>
                    <div>
                      <span
                        className={cn(
                          "block font-mono text-[9px] uppercase",
                          tier.featured ? "text-blue-200/60" : "text-[#6b7280]",
                        )}
                      >
                        Crédito Caixa
                      </span>
                      <span className="font-bold">Elegível</span>
                    </div>
                  </div>

                  {/* Specs matrix */}
                  <dl
                    className={cn(
                      "mt-5 divide-y text-xs",
                      tier.featured ? "divide-white/10" : "divide-[#efebe4]",
                    )}
                  >
                    {tier.features.map((feat) => (
                      <div key={feat.label} className="py-2.5">
                        <dt
                          className={cn(
                            "font-mono text-[10px] font-semibold uppercase",
                            tier.featured
                              ? "text-[#7cc0ff]"
                              : "text-[#10438f]",
                          )}
                        >
                          {feat.label}
                        </dt>
                        <dd
                          className={cn(
                            "mt-0.5 font-medium",
                            tier.featured ? "text-blue-50" : "text-[#1f2937]",
                          )}
                        >
                          {feat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Highlights */}
                  <ul
                    className={cn(
                      "mt-4 space-y-2 border-t pt-4",
                      tier.featured ? "border-white/10" : "border-[#efebe4]",
                    )}
                  >
                    {tier.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2 text-xs font-medium"
                      >
                        <Check
                          className={cn(
                            "mt-0.5 h-3.5 w-3.5 shrink-0",
                            tier.featured ? "text-[#f5a623]" : "text-[#10438f]",
                          )}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectStandard({
                      standard: tier.id,
                      estimated_area_m2: tier.suggestedArea,
                      service_type: "terreno_construcao_caixa",
                      message: `Tenho interesse no ${tier.name} (faixa ${tier.areaRange}). Gostaria de receber orçamento detalhado.`,
                      source: "site_orcamento",
                    })
                  }
                  className={cn(
                    "mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-bold tracking-wide uppercase transition",
                    tier.featured
                      ? "bg-[#d97f12] text-white shadow-md hover:bg-[#ea8f1f]"
                      : "bg-[#0d2b5b] text-white hover:bg-[#10438f]",
                  )}
                >
                  Orçar {tier.name}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
