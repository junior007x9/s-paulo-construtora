"use client";

import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronUp,
  Inbox,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AdminQuickGuideProps {
  open: boolean;
  canChangeOwnPassword: boolean;
  onDismiss: () => void;
  onOpenPasswordModal: () => void;
  onGoToProjects: () => void;
  onGoToLeads: () => void;
}

export function AdminQuickGuide({
  open,
  canChangeOwnPassword,
  onDismiss,
  onOpenPasswordModal,
  onGoToProjects,
  onGoToLeads,
}: AdminQuickGuideProps) {
  if (!open) return null;

  return (
    <section
      aria-label="Guia rápido de uso do painel"
      className="mb-7 overflow-hidden rounded-3xl border border-[#0d2b5b]/20 bg-white shadow-sm"
    >
      {/* Navy editorial top banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#061326] px-6 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d97f12]/20 text-[#f5a623]">
            <BookOpen className="h-4.5 w-4.5" />
          </span>
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#f5a623] uppercase">
              <Sparkles className="h-3 w-3" />
              Guia Rápido · S.Paulo Construtora
            </p>
            <h2 className="text-sm font-bold text-white sm:text-base">
              Como usar o painel em 3 passos simples
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-blue-100 transition hover:bg-white/15 hover:text-white"
        >
          Entendi, recolher guia
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3 didactic step cards */}
      <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 lg:grid-cols-3">
        {/* Step 1: Password & Security */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e3ddd3] bg-[#faf8f5] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0d2b5b] text-[#f5a623]">
                <KeyRound className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#10438f] uppercase">
                Passo 01 · 1º Acesso
              </span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0d2b5b]">
              Troque pela sua senha pessoal
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#4b5563]">
              <li>
                <strong className="text-[#0d2b5b]">1.</strong> Clique no botão{" "}
                <strong>Minha senha</strong> no canto superior direito.
              </li>
              <li>
                <strong className="text-[#0d2b5b]">2.</strong> Informe a senha
                inicial e defina uma senha nova (mínimo 8 caracteres).
              </li>
              <li>
                <strong className="text-[#0d2b5b]">3.</strong> Cada pessoa da
                equipe deve usar o próprio acesso — todas as alterações ficam
                registradas com segurança.
              </li>
            </ol>
          </div>

          {canChangeOwnPassword ? (
            <button
              type="button"
              onClick={onOpenPasswordModal}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#d97f12] transition hover:text-[#0d2b5b]"
            >
              Alterar minha senha agora
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {/* Step 2: Upload & Swap Photos */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#d97f12]/35 bg-[#fffaf2] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#d97f12] text-white">
                <Camera className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#b45309] uppercase">
                Passo 02 · Fotos &amp; Obras
              </span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0d2b5b]">
              Trocar ou subir fotos de projetos
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#4b5563]">
              <li>
                <strong className="text-[#0d2b5b]">1.</strong> Abra a aba{" "}
                <strong>Projetos &amp; Obras</strong> logo abaixo.
              </li>
              <li>
                <strong className="text-[#0d2b5b]">2.</strong> Clique em{" "}
                <strong>Editar</strong> em um projeto existente ou em{" "}
                <strong>+ Novo projeto</strong>.
              </li>
              <li>
                <strong className="text-[#0d2b5b]">3.</strong> Clique no botão
                azul <strong>Enviar foto</strong> para escolher direto do
                celular ou computador (otimização automática).
              </li>
              <li>
                <strong className="text-[#0d2b5b]">4.</strong> Clique em{" "}
                <strong>Salvar projeto</strong> — o site público atualiza na
                hora!
              </li>
            </ol>
          </div>

          <button
            type="button"
            onClick={onGoToProjects}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0d2b5b] transition hover:text-[#d97f12]"
          >
            Ir para Projetos &amp; Obras
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Step 3: Manage Leads & WhatsApp */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#e3ddd3] bg-[#faf8f5] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#10438f] text-white">
                <Inbox className="h-4 w-4" />
              </span>
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#10438f] uppercase">
                Passo 03 · Clientes
              </span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#0d2b5b]">
              Atender orçamentos &amp; WhatsApp
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#4b5563]">
              <li>
                <strong className="text-[#0d2b5b]">1.</strong> Todo pedido feito
                no site ou Simulador Caixa cai automaticamente em{" "}
                <strong>Orçamentos &amp; Leads</strong> com número de protocolo.
              </li>
              <li>
                <strong className="text-[#0d2b5b]">2.</strong> Atualize o status
                (<em>Novo → Em contato → Proposta enviada → Fechado</em>) e
                salve anotações internas.
              </li>
              <li>
                <strong className="text-[#0d2b5b]">3.</strong> Clique no botão{" "}
                <strong>WhatsApp</strong> do pedido para chamar o cliente já com
                mensagem pronta.
              </li>
            </ol>
          </div>

          <button
            type="button"
            onClick={onGoToLeads}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0d2b5b] transition hover:text-[#d97f12]"
          >
            Ver Orçamentos &amp; Leads
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ece6dc] bg-[#f8f6f2] px-6 py-3 text-[11px] text-[#5c6573]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          Você pode reabrir este tutorial a qualquer momento clicando em{" "}
          <strong className="text-[#0d2b5b]">Guia rápido</strong> na barra
          superior.
        </span>
        <span className="text-[11px] text-[#6d7582]">
          Dica: use fotos nítidas na horizontal para melhor destaque nos cards
          de projetos.
        </span>
      </div>
    </section>
  );
}
