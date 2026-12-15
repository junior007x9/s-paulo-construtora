"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { COMPANY } from "@/lib/company";
import {
  LAND_LABELS,
  SERVICE_LABELS,
  STANDARD_LABELS,
  type LandStatus,
  type QuotePrefill,
  type ServiceType,
  type StandardChoice,
} from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/utils";

interface FormState {
  name: string;
  phone: string;
  email: string;
  city: string;
  service_type: ServiceType;
  has_land: LandStatus;
  estimated_area_m2: string;
  standard: StandardChoice;
  budget_range: string;
  message: string;
  source: "site_orcamento" | "simulador_caixa";
  website: string; // honeypot
}

const DEFAULT_FORM: FormState = {
  name: "",
  phone: "",
  email: "",
  city: "Teresina - PI",
  service_type: "terreno_construcao_caixa",
  has_land: "nao_procurando",
  estimated_area_m2: "",
  standard: "sob_medida",
  budget_range: "",
  message: "",
  source: "site_orcamento",
  website: "",
};

export function ContactSection({
  prefill,
  prefillVersion,
}: {
  prefill: QuotePrefill | null;
  prefillVersion: number;
}) {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState<{
    protocol: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!prefill || prefillVersion === 0) return;
    setSubmitted(null);
    setError(null);
    setForm((prev) => ({
      ...prev,
      service_type: prefill.service_type ?? prev.service_type,
      has_land: prefill.has_land ?? prev.has_land,
      estimated_area_m2:
        prefill.estimated_area_m2 !== undefined
          ? String(prefill.estimated_area_m2)
          : prev.estimated_area_m2,
      standard: prefill.standard ?? prev.standard,
      budget_range: prefill.budget_range ?? prev.budget_range,
      message: prefill.message ?? prev.message,
      source: prefill.source ?? "site_orcamento",
    }));
  }, [prefill, prefillVersion]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const areaNum = form.estimated_area_m2.trim()
        ? Number(form.estimated_area_m2)
        : null;

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          estimated_area_m2: Number.isFinite(areaNum) ? areaNum : null,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        protocol?: string;
        whatsappUrl?: string;
        error?: string;
        details?: Record<string, string[]>;
      };

      if (!res.ok || !data.ok || !data.protocol) {
        setError(data.error ?? "Não foi possível enviar. Tente novamente.");
        if (data.details) setFieldErrors(data.details);
        return;
      }

      setSubmitted({
        protocol: data.protocol,
        whatsappUrl:
          data.whatsappUrl ??
          buildWhatsAppUrl(
            COMPANY.phoneDigits,
            `Olá! Enviei um orçamento pelo site (protocolo ${data.protocol}).`,
          ),
      });
      setForm(DEFAULT_FORM);
    } catch {
      setError("Falha de conexão ao enviar. Você também pode chamar no WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contato"
      className="relative scroll-mt-14 bg-[#061326] py-24 text-white sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-55"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Quote form integrated with Turso */}
          <div
            id="orcamento"
            className="scroll-mt-24 rounded-3xl border border-white/14 bg-[#0a1d3b]/95 p-6 shadow-[0_28px_70px_rgba(0,0,0,0.45)] sm:p-9 lg:col-span-7"
          >
            <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#f5a623] uppercase">
              Estimativa On-line · Sistema Próprio
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] uppercase sm:text-5xl">
              Solicite seu orçamento
            </h2>
            <p className="mt-2.5 text-sm text-blue-100/75">
              Seu pedido é registrado direto no sistema interno da S.Paulo
              Construtora com protocolo — e ao finalizar você já pode abrir o
              WhatsApp com tudo preenchido.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6 sm:p-8">
                <div className="flex items-start gap-3.5">
                  <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-400" />
                  <div>
                    <h3 className="font-display text-3xl font-bold text-white uppercase">
                      Orçamento registrado!
                    </h3>
                    <p className="mt-1.5 text-sm text-emerald-100/90">
                      Recebemos sua solicitação com sucesso. Guarde seu
                      protocolo:{" "}
                      <span className="inline-block whitespace-nowrap rounded bg-white/15 px-2 py-0.5 font-mono font-bold text-white">
                        {submitted.protocol}
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-blue-100/75">
                      O atendimento também pode ser agilizado agora mesmo pelo
                      WhatsApp{" "}
                      <span className="whitespace-nowrap">
                        {COMPANY.phoneDisplay}
                      </span>
                      .
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={submitted.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-[#052014] transition hover:bg-emerald-400"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Continuar no WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setSubmitted(null)}
                        className="inline-flex items-center rounded-full border border-white/20 px-5 py-3 text-xs font-semibold text-blue-100 hover:bg-white/10"
                      >
                        Enviar outra solicitação
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {error ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs font-medium text-red-100"
                  >
                    {error}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Nome completo *
                    </label>
                    <input
                      id="lead-name"
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Ex.: Ana Paula Silva"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                    />
                    {fieldErrors.name?.[0] ? (
                      <p className="mt-1 text-[11px] text-red-300">
                        {fieldErrors.name[0]}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      WhatsApp / Telefone *
                    </label>
                    <input
                      id="lead-phone"
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="(86) 99999-0000"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                    />
                    {fieldErrors.phone?.[0] ? (
                      <p className="mt-1 text-[11px] text-red-300">
                        {fieldErrors.phone[0]}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      E-mail (opcional)
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="voce@email.com"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                    />
                    {fieldErrors.email?.[0] ? (
                      <p className="mt-1 text-[11px] text-red-300">
                        {fieldErrors.email[0]}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-city"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Cidade / Condomínio / Bairro
                    </label>
                    <input
                      id="lead-city"
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Ex.: Terras Alphaville, Teresina - PI"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-service"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Serviço desejado *
                    </label>
                    <select
                      id="lead-service"
                      value={form.service_type}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          service_type: e.target.value as ServiceType,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white focus:border-[#f5a623] focus:outline-none"
                    >
                      {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((k) => (
                        <option key={k} value={k}>
                          {SERVICE_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-land"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Situação do terreno *
                    </label>
                    <select
                      id="lead-land"
                      value={form.has_land}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          has_land: e.target.value as LandStatus,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white focus:border-[#f5a623] focus:outline-none"
                    >
                      {(Object.keys(LAND_LABELS) as LandStatus[]).map((k) => (
                        <option key={k} value={k}>
                          {LAND_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="lead-area"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Área estimada (m²)
                    </label>
                    <input
                      id="lead-area"
                      name="estimated_area_m2"
                      type="number"
                      min={20}
                      max={5000}
                      value={form.estimated_area_m2}
                      onChange={(e) =>
                        setForm({ ...form, estimated_area_m2: e.target.value })
                      }
                      placeholder="Ex.: 150"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-8">
                    <label
                      htmlFor="lead-standard"
                      className="block text-xs font-semibold text-blue-100"
                    >
                      Padrão construtivo
                    </label>
                    <select
                      id="lead-standard"
                      name="standard"
                      value={form.standard}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          standard: e.target.value as StandardChoice,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white focus:border-[#f5a623] focus:outline-none"
                    >
                      {(Object.keys(STANDARD_LABELS) as StandardChoice[]).map(
                        (k) => (
                          <option key={k} value={k}>
                            {STANDARD_LABELS[k]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-budget"
                    className="block text-xs font-semibold text-blue-100"
                  >
                    Investimento / faixa estimada
                  </label>
                  <input
                    id="lead-budget"
                    name="budget_range"
                    type="text"
                    value={form.budget_range}
                    onChange={(e) =>
                      setForm({ ...form, budget_range: e.target.value })
                    }
                    placeholder="Ex.: R$ 350.000 a R$ 450.000"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lead-message"
                    className="block text-xs font-semibold text-blue-100"
                  >
                    Conte um pouco sobre seu projeto
                  </label>
                  <textarea
                    id="lead-message"
                    rows={3}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Quantidade de suítes, se deseja piscina/área gourmet, prazo estimado..."
                    className="mt-1.5 w-full resize-y rounded-xl border border-white/15 bg-[#061326] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d97f12] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(217,127,18,0.28)] transition hover:bg-[#ea8f1f] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Registrando solicitação...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Enviar pedido de orçamento
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right column: official contact & embedded Google Maps */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-3xl border border-white/14 bg-[#0a1d3b]/90 p-6 sm:p-7">
              <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#7cc0ff] uppercase">
                Visite nosso escritório
              </p>
              <h3 className="mt-1.5 font-display text-3xl font-extrabold uppercase">
                Atendimento em Teresina
              </h3>

              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a623]" />
                  <div>
                    <div className="font-semibold text-white">
                      {COMPANY.address.formatted},{" "}
                      <span className="whitespace-nowrap">
                        {COMPANY.address.cep}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-blue-200/60">
                      Plus Code: {COMPANY.address.plusCode}
                    </div>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a623]" />
                  <div>
                    <a
                      href={COMPANY.phoneHref}
                      className="font-semibold text-white hover:text-[#f5a623]"
                    >
                      {COMPANY.phoneDisplay}
                    </a>
                    <div className="text-xs text-blue-200/65">
                      Telefone e WhatsApp comercial
                    </div>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a623]" />
                  <div className="w-full space-y-1">
                    {COMPANY.hours.map((h) => (
                      <div
                        key={h.days}
                        className="flex items-center justify-between gap-4 text-xs"
                      >
                        <span className="text-blue-200/75">{h.days}</span>
                        <span className="font-mono font-semibold text-white">
                          {h.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Instagram className="mt-0.5 h-5 w-5 shrink-0 text-[#f5a623]" />
                  <div>
                    <a
                      href={COMPANY.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-white hover:text-[#7cc0ff]"
                    >
                      {COMPANY.instagramHandle}
                    </a>
                    <div className="text-xs text-blue-200/65">
                      {COMPANY.social.instagramFollowers} seguidores ·{" "}
                      {COMPANY.social.instagramPosts} publicações
                    </div>
                  </div>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href={buildWhatsAppUrl(
                    COMPANY.phoneDigits,
                    "Olá! Vim pelo site da S.Paulo Construtora e gostaria de conversar sobre um projeto/orçamento.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#052014] transition hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chamar no WhatsApp
                </a>
                <a
                  href={COMPANY.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/18 bg-white/5 px-4 py-2.5 text-xs font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white"
                >
                  Abrir rotas
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Embedded Google Maps */}
            <div className="overflow-hidden rounded-3xl border border-white/14 bg-[#0a1d3b]">
              <iframe
                title="Localização da S.Paulo Construtora no Google Maps"
                src={COMPANY.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-72 w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
