import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Car,
  Check,
  Landmark,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Waves,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import { getProjectBySlug } from "@/lib/db";
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
} from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProjectDetail3D } from "@/components/ProjectDetail3D";
import type { HouseModelKey } from "@/components/scene/HouseModels";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const whatsappUrl = buildWhatsAppUrl(
    COMPANY.phoneDigits,
    `Olá! Vi o projeto "${project.title}" (${project.area_m2} m²) no site da ${COMPANY.name} e gostaria de saber mais detalhes e orçamento.`,
  );

  return (
    <>
      <Navbar solid />
      <main className="min-h-screen bg-[#f3f0ea] pt-28 pb-24 text-[#172030]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Link
            href="/#projetos"
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0d2b5b] uppercase hover:text-[#d97f12]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar aos projetos
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#0d2b5b] px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-white uppercase">
              {project.tier}
            </span>
            <span className="rounded-full border border-[#cfc7bb] bg-white px-3 py-1 text-[11px] font-semibold text-[#0d2b5b]">
              {PROJECT_STATUS_LABELS[project.status]}
            </span>
            <span className="rounded-full border border-[#cfc7bb] bg-white px-3 py-1 text-[11px] font-medium text-[#4b5563]">
              {PROJECT_CATEGORY_LABELS[project.category]}
            </span>
            {project.financing_eligible ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-3 py-1 text-[11px] font-semibold text-[#92400e]">
                <Landmark className="h-3 w-3" />
                Elegível Caixa
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.96] text-[#0d2b5b] uppercase sm:text-6xl">
            {project.title}
          </h1>
          {project.subtitle ? (
            <p className="mt-2 max-w-3xl text-base text-[#4b5563] sm:text-lg">
              {project.subtitle}
            </p>
          ) : null}
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#10438f]">
            <MapPin className="h-4 w-4 text-[#d97f12]" />
            {project.location}
          </p>

          {/* Hero image */}
          <div className="relative mt-8 overflow-hidden rounded-3xl border border-[#d6cfc4] bg-[#0d2b5b] shadow-xl">
            <img
              src={project.image_url}
              alt={project.title}
              className="aspect-[16/9] w-full object-cover"
            />
            {project.is_illustrative ? (
              <span className="absolute right-4 bottom-4 rounded-full bg-black/65 px-3 py-1 font-mono text-[10px] tracking-wider text-white uppercase backdrop-blur-sm">
                Render ilustrativo de apresentação
              </span>
            ) : null}
          </div>

          {/* Specs grid + description */}
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-[#d6cfc4] bg-white p-6 sm:p-7">
                <h2 className="font-display text-2xl font-bold text-[#0d2b5b] uppercase">
                  Sobre o projeto
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#374151] sm:text-base">
                  {project.description}
                </p>

                {project.highlights.length > 0 ? (
                  <div className="mt-6 border-t border-[#ece7df] pt-5">
                    <h3 className="font-mono text-xs font-semibold tracking-[0.18em] text-[#10438f] uppercase">
                      Principais diferenciais
                    </h3>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {project.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-sm text-[#1f2937]"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d97f12]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-[#d6cfc4] bg-white p-6">
                <h2 className="font-display text-2xl font-bold text-[#0d2b5b] uppercase">
                  Ficha técnica
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <Maximize2 className="h-3.5 w-3.5 text-[#10438f]" /> Área
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.area_m2} m²
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <Layers className="h-3.5 w-3.5 text-[#10438f]" /> Pavimentos
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.floors}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <BedDouble className="h-3.5 w-3.5 text-[#10438f]" />{" "}
                      Suítes / Dorms
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.suites} / {project.bedrooms}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <Bath className="h-3.5 w-3.5 text-[#10438f]" /> Banheiros
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.bathrooms}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <Car className="h-3.5 w-3.5 text-[#10438f]" /> Garagem
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.parking} vagas
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[#f4f2ee] p-3">
                    <dt className="flex items-center gap-1 text-[11px] text-[#5c6573]">
                      <Waves className="h-3.5 w-3.5 text-[#10438f]" /> Piscina
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold text-[#0d2b5b]">
                      {project.has_pool ? "Sim" : "Opcional"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Link
                    href="/#orcamento"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0d2b5b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#10438f]"
                  >
                    Solicitar orçamento deste projeto
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Falar no WhatsApp
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {project.model_3d !== "none" ? (
            <section className="mt-14">
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#10438f] uppercase">
                Visualizador 3D
              </p>
              <h2 className="mt-1 mb-5 font-display text-3xl font-extrabold text-[#0d2b5b] uppercase">
                Explore a maquete interativa
              </h2>
              <ProjectDetail3D model={project.model_3d as HouseModelKey} />
            </section>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
