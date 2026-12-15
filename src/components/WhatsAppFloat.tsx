"use client";

import { MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { buildWhatsAppUrl } from "@/lib/utils";

export function WhatsAppFloat() {
  const href = buildWhatsAppUrl(
    COMPANY.phoneDigits,
    "Olá! Vim pelo site da S.Paulo Construtora e gostaria de falar sobre um orçamento.",
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a S.Paulo Construtora no WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-xs font-bold text-[#052014] shadow-[0_12px_30px_rgba(16,185,129,0.38)] transition-transform hover:scale-105 hover:bg-emerald-400"
    >
      <MessageCircle className="h-4.5 w-4.5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
