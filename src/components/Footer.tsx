import Link from "next/link";
import { Instagram, Lock, MapPin, Phone, Star } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050f20] py-14 text-blue-100/75">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo
              variant="light"
              layout="stacked"
              className="[&_img]:h-24"
            />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-blue-200/65">
              {COMPANY.tagline}. {COMPANY.experienceYears} anos atuando com
              projetos arquitetônicos e estruturais, construção residencial,
              administração de obras e financiamento Caixa em{" "}
              {COMPANY.serviceArea}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white uppercase">
              Navegação
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/#panorama" className="hover:text-white">
                  Panorama Interativo
                </Link>
              </li>
              <li>
                <Link href="/#fachadas" className="hover:text-white">
                  Fachadas &amp; Padrões
                </Link>
              </li>
              <li>
                <Link href="/#maquete" className="hover:text-white">
                  Maquete 3D Interativa
                </Link>
              </li>
              <li>
                <Link href="/#projetos" className="hover:text-white">
                  Projetos &amp; Obras
                </Link>
              </li>
              <li>
                <Link href="/#financiamento" className="hover:text-white">
                  Financiamento Caixa
                </Link>
              </li>
              <li>
                <Link href="/#orcamento" className="hover:text-white">
                  Solicitar Orçamento
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white uppercase">
              Contato oficial
            </h4>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <span>{COMPANY.address.full}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <a href={COMPANY.phoneHref} className="hover:text-white">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="h-3.5 w-3.5 shrink-0 text-[#f5a623]" />
                <a
                  href={COMPANY.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {COMPANY.instagramHandle}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Star className="h-3.5 w-3.5 shrink-0 fill-current text-[#f5a623]" />
                <a
                  href={COMPANY.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-100 hover:text-white"
                >
                  Avaliar a S.Paulo no Google
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-blue-200/50 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. Todos os direitos
            reservados. *Imóveis com selo ilustrativo exibem renders de
            apresentação.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 font-medium text-blue-200/70 transition hover:text-white"
          >
            <Lock className="h-3 w-3" />
            Painel Administrativo
          </Link>
        </div>
      </div>
    </footer>
  );
}
