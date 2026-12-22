"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#panorama", label: "Panorama" },
  { href: "/#fachadas", label: "Fachadas" },
  { href: "/#maquete", label: "Maquete 3D" },
  { href: "/#projetos", label: "Projetos" },
  { href: "/#equipe", label: "Equipe" },
  { href: "/#servicos", label: "Serviços" },
  { href: "/#contato", label: "Contato" },
];

export function Navbar({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(solid);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (solid) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-white/10 bg-[#061326]/92 py-3 shadow-[0_8px_30px_rgba(3,10,24,0.35)] backdrop-blur-md"
          : "bg-transparent py-5",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          aria-label="S.Paulo Construtora — Início"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5a623]"
        >
          <BrandLogo variant="light" layout="horizontal" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium tracking-wide text-blue-100/80 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-blue-100/85 transition-colors hover:border-white/35 hover:bg-white/5 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#7cc0ff]" />
            Sistema
          </Link>
          <Link
            href="/#orcamento"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#d97f12] px-4.5 py-2 text-xs font-semibold tracking-wide text-white shadow-sm transition-all hover:bg-[#e88e1d]"
          >
            Solicitar orçamento
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="border-t border-white/10 bg-[#061326]/98 px-6 pb-6 pt-4 backdrop-blur-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Menu móvel">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-blue-100/90 transition-colors hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <Link
              href="/#orcamento"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d97f12] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e88e1d]"
            >
              Solicitar orçamento
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-blue-100 hover:bg-white/5"
            >
              <ShieldCheck className="h-4 w-4 text-[#7cc0ff]" />
              Acessar painel admin
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
