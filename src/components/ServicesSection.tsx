"use client";

import { motion } from "framer-motion";
import { Check, ArrowUpRight } from "lucide-react";
import { PROCESS_STEPS, SERVICES } from "@/lib/company";
import type { QuotePrefill, ServiceType } from "@/lib/types";

export function ServicesSection({
  onSelectService,
}: {
  onSelectService: (prefill: QuotePrefill) => void;
}) {
  return (
    <section
      id="servicos"
      className="scroll-mt-14 bg-[#f6f4f0] py-20 text-[#172030] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
            Soluções em Engenharia &amp; Obras
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] text-[#0d2b5b] uppercase sm:text-5xl">
            Do projeto à execução, cuidamos de cada detalhe
          </h2>
          <p className="mt-3 text-base text-[#4b5563]">
            Atendimento personalizado em Teresina - PI e região, com engenheiro
            acompanhando presencialmente cada fase do seu investimento.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
              className={`group flex flex-col justify-between rounded-2xl border border-[#ded8ce] bg-white p-6 transition hover:border-[#0d2b5b]/40 hover:shadow-lg hover:shadow-[#0d2b5b]/8 ${
                idx < 3 ? "lg:col-span-2" : "lg:col-span-3"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#d97f12]">
                    {service.number}
                  </span>
                  <span className="h-px flex-1 mx-4 bg-[#e5e0d7] transition-colors group-hover:bg-[#10438f]/40" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-[#0d2b5b] uppercase">
                  {service.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#10438f]">
                  {service.short}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
                  {service.description}
                </p>
                <ul className="mt-4 space-y-2 border-t border-[#efebe4] pt-4">
                  {service.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 text-xs font-medium text-[#1f2937]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10438f]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectService({
                    service_type: service.id as ServiceType,
                    source: "site_orcamento",
                  })
                }
                className="mt-6 inline-flex items-center gap-1 text-xs font-bold tracking-wide text-[#0d2b5b] uppercase transition hover:text-[#d97f12]"
              >
                Solicitar este serviço
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </div>

        {/* 5-step architectural construction timeline */}
        <div className="mt-20 rounded-3xl border border-[#d9d2c7] bg-[#ebe6de] p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
                Método de Trabalho
              </p>
              <h3 className="mt-1 font-display text-3xl font-extrabold text-[#0d2b5b] uppercase sm:text-4xl">
                Como sua obra sai do papel em 5 etapas
              </h3>
            </div>
            <span className="font-mono text-xs text-[#5f5a52]">
              Qualidade, transparência e segurança
            </span>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((item) => (
              <li
                key={item.step}
                className="relative rounded-2xl bg-white/85 p-5 shadow-xs"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d2b5b] font-mono text-xs font-bold text-[#f5a623]">
                  {item.step}
                </span>
                <h4 className="mt-4 font-display text-xl font-bold leading-tight text-[#0d2b5b] uppercase">
                  {item.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#4b5563]">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
