import {
  Award,
  ExternalLink,
  Instagram,
  MapPin,
  Quote,
  Star,
} from "lucide-react";
import { COMPANY, GOOGLE_REVIEWS } from "@/lib/company";
import { BrandLogo } from "./BrandLogo";

export function AboutReviewsSection() {
  return (
    <section
      id="sobre"
      className="bg-cement-surface scroll-mt-14 py-20 text-[#172030] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* About split */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#cfc8bc] bg-[#172030] shadow-xl shadow-[#0d2b5b]/12">
              <img
                src="/images/escritorio-engenharia.jpg"
                alt="Ambiente ilustrativo do escritório de engenharia com parede em cimento queimado"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              {/* Subtle architectural acrylic-style logo preview on the burnt-cement wall */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[24%] top-[19%] hidden opacity-85 mix-blend-multiply drop-shadow-[0_4px_10px_rgba(6,19,38,0.28)] sm:block"
                style={{
                  transform:
                    "perspective(680px) rotateY(22deg) skewY(-6deg) scale(0.88)",
                }}
              >
                <BrandLogo
                  variant="dark"
                  layout="stacked"
                  className="text-[#0c3576]"
                />
              </div>
              <span className="absolute right-3.5 bottom-3.5 rounded-full bg-[#061326]/78 px-3 py-1 font-mono text-[10px] tracking-wider text-white/90 uppercase backdrop-blur-sm">
                Ambiente ilustrativo · Escritório Gurupi
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
              Sobre a S.Paulo Construtora
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] text-[#0d2b5b] uppercase sm:text-5xl">
              +15 anos de experiência em Teresina e região
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#374151]">
              Nosso compromisso é construir com{" "}
              <strong className="text-[#0d2b5b]">
                qualidade, transparência e segurança
              </strong>
              , oferecendo soluções completas para transformar o seu sonho em
              realidade — do primeiro rascunho ao recebimento das chaves.
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#4b5563]">
              Atuamos em parceria com a{" "}
              <span className="font-semibold text-[#0d2b5b]">
                {COMPANY.instagramEngineeringHandle}
              </span>
              , com acompanhamento técnico do engenheiro{" "}
              <strong className="text-[#0d2b5b]">{COMPANY.leadEngineer}</strong>
              , e recebemos nossos clientes em nosso escritório na{" "}
              <strong className="text-[#0d2b5b]">
                Av. Mirtes Melão, Nº 6667 — Gurupi
              </strong>{" "}
              para reuniões de alinhamento, apresentação de projetos e
              consultoria de financiamento.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {COMPANY.attributes.map((attr) => (
                <span
                  key={attr}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b5b]/18 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0d2b5b]"
                >
                  <Award className="h-3.5 w-3.5 text-[#d97f12]" />
                  {attr}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={COMPANY.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0d2b5b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#10438f]"
              >
                <Instagram className="h-4 w-4" />
                {COMPANY.instagramHandle}
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </a>
              <a
                href={COMPANY.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#c9c2b6] bg-white px-5 py-3 text-sm font-semibold text-[#0d2b5b] transition hover:border-[#0d2b5b]"
              >
                <MapPin className="h-4 w-4 text-[#d97f12]" />
                Ver no Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Google Reviews */}
        <div className="mt-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#d4cdc2] pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
                Avaliações no Google
              </p>
              <h3 className="mt-1 font-display text-3xl font-extrabold text-[#0d2b5b] uppercase sm:text-4xl">
                Nota máxima de quem conhece nosso trabalho
              </h3>
            </div>

            <a
              href={COMPANY.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-2xl border border-[#d1cac0] bg-white px-5 py-3 shadow-xs transition hover:border-[#0d2b5b]/40"
            >
              <span className="font-display text-4xl font-extrabold text-[#0d2b5b]">
                {COMPANY.rating.score}
              </span>
              <div>
                <div className="flex items-center gap-0.5 text-[#f5a623]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#4b5563]">
                  {COMPANY.rating.count} avaliações públicas no Google
                </span>
              </div>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {GOOGLE_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[#dbd4c9] bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#f5a623]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-5 w-5 text-[#10438f]/20" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#374151]">
                    &ldquo;{review.text}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 border-t border-[#efebe4] pt-4">
                  <p className="text-sm font-bold text-[#0d2b5b]">
                    {review.author}
                  </p>
                  <p className="text-[11px] text-[#6b7280]">{review.meta}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
