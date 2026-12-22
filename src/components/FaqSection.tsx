"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import { COMPANY, FAQ_ITEMS } from "@/lib/company";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-14 bg-[#f6f4f0] py-20 text-[#172030] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left sticky intro + WhatsApp CTA */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
              <HelpCircle className="h-3.5 w-3.5 text-[#d97f12]" />
              Dúvidas Frequentes
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.94] text-[#0d2b5b] uppercase sm:text-5xl">
              Tudo o que você precisa saber antes de construir
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5563] sm:text-base">
              Reunimos as perguntas mais comuns sobre financiamento Caixa,
              terrenos em loteadoras, prazos de obra e nossos padrões Ouro,
              Confort e Diamante.
            </p>

            <div className="mt-7 rounded-2xl border border-[#d9d2c7] bg-white p-5 shadow-xs">
              <p className="text-sm font-bold text-[#0d2b5b]">
                Tem uma situação específica de terreno ou crédito?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4b5563]">
                Fale direto com a equipe da S.Paulo Construtora no WhatsApp e
                receba orientação técnica sem compromisso.
              </p>
              <a
                href={buildWhatsAppUrl(
                  COMPANY.phoneDigits,
                  "Olá! Vim pelo site da S.Paulo Construtora e tenho uma dúvida sobre projeto e financiamento Caixa.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1fa855] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#199148]"
              >
                <MessageCircle className="h-4 w-4" />
                Tirar dúvida no WhatsApp
              </a>
            </div>
          </div>

          {/* Right animated accordion */}
          <div className="space-y-3 lg:col-span-7">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-white transition",
                    isOpen
                      ? "border-[#0d2b5b]/35 shadow-md shadow-[#0d2b5b]/6"
                      : "border-[#ded8ce] hover:border-[#0d2b5b]/25",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-xs font-bold text-[#d97f12]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[#0d2b5b] sm:text-base">
                        {item.question}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 text-[#10438f] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#d97f12]",
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#efebe4] px-5 pb-5 pt-3.5 text-sm leading-relaxed text-[#4b5563] sm:px-6 sm:pl-13">
                          {item.answer}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}

            <p className="pt-2 text-right font-mono text-[10px] text-[#6b7280]">
              Atendimento em {COMPANY.serviceArea} · {COMPANY.phoneDisplay}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
