"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  Database,
  ExternalLink,
  Inbox,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type { AuditIntegrityReport } from "@/lib/audit";
import { BUILTIN_IMAGES } from "@/lib/company";
import {
  ADMIN_ROLE_LABELS,
  LAND_LABELS,
  LEAD_STATUS_LABELS,
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_LABELS,
  SERVICE_LABELS,
  STANDARD_LABELS,
  type AdminSessionUser,
  type AdminUser,
  type AuditLogEntry,
  type Lead,
  type LeadStatus,
  type Model3DId,
  type Project,
  type ProjectCategory,
  type ProjectStatus,
  type ProjectTier,
} from "@/lib/types";
import { buildWhatsAppUrl, cn, formatDateBR } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";
import { AdminUsersPanel } from "./AdminUsersPanel";
import { AdminAuditPanel } from "./AdminAuditPanel";
import { AdminQuickGuide } from "./AdminQuickGuide";

interface ProjectFormDraft {
  id?: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  tier: ProjectTier;
  status: ProjectStatus;
  location: string;
  area_m2: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  floors: number;
  has_pool: boolean;
  has_double_height: boolean;
  financing_eligible: boolean;
  image_url: string;
  is_illustrative: boolean;
  model_3d: Model3DId;
  description: string;
  highlightsText: string;
  featured: boolean;
  display_order: number;
}

const EMPTY_DRAFT: ProjectFormDraft = {
  title: "",
  subtitle: "",
  category: "residencial",
  tier: "Sob Medida",
  status: "projeto",
  location: "Teresina - PI",
  area_m2: 150,
  bedrooms: 3,
  suites: 2,
  bathrooms: 3,
  parking: 2,
  floors: 1,
  has_pool: false,
  has_double_height: true,
  financing_eligible: true,
  image_url: BUILTIN_IMAGES[0].url,
  is_illustrative: false,
  model_3d: "none",
  description: "",
  highlightsText: "",
  featured: false,
  display_order: 10,
};

function projectToDraft(p: Project): ProjectFormDraft {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    tier: p.tier,
    status: p.status,
    location: p.location,
    area_m2: p.area_m2,
    bedrooms: p.bedrooms,
    suites: p.suites,
    bathrooms: p.bathrooms,
    parking: p.parking,
    floors: p.floors,
    has_pool: p.has_pool,
    has_double_height: p.has_double_height,
    financing_eligible: p.financing_eligible,
    image_url: p.image_url,
    is_illustrative: p.is_illustrative,
    model_3d: p.model_3d,
    description: p.description,
    highlightsText: p.highlights.join("\n"),
    featured: p.featured,
    display_order: p.display_order,
  };
}

export function AdminDashboard({
  currentUser,
  initialProjects,
  initialLeads,
  initialUsers,
  initialAuditLogs,
  initialAuditIntegrity,
  dbLabel,
  dbMode,
}: {
  currentUser: AdminSessionUser;
  initialProjects: Project[];
  initialLeads: Lead[];
  initialUsers: AdminUser[];
  initialAuditLogs: AuditLogEntry[];
  initialAuditIntegrity: AuditIntegrityReport;
  dbLabel: string;
  dbMode: "turso-remote" | "sqlite-local";
}) {
  const router = useRouter();
  const isOwner = currentUser.role === "owner";
  const canDelete = currentUser.role === "owner" || currentUser.role === "admin";
  const [tab, setTab] = useState<"leads" | "projects" | "users" | "audit">(
    "leads",
  );
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [leadFilter, setLeadFilter] = useState<"todos" | LeadStatus>("todos");
  const [draft, setDraft] = useState<ProjectFormDraft | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(true);
  const [leadNotesDraft, setLeadNotesDraft] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(initialLeads.map((l) => [l.id, l.notes])),
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("spaulo_admin_guide_dismissed");
      if (saved === "1") {
        setGuideOpen(false);
      }
    } catch {
      // Ignore storage access errors in private mode
    }
  }, []);

  function toggleGuide(nextOpen: boolean) {
    setGuideOpen(nextOpen);
    try {
      window.localStorage.setItem(
        "spaulo_admin_guide_dismissed",
        nextOpen ? "0" : "1",
      );
    } catch {
      // Ignore storage access errors
    }
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3500);
  }

  async function compressImageBeforeUpload(file: File): Promise<Blob> {
    if (file.size <= 450_000) return file;
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1600;
      const ratio = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.84),
      );
      return blob ?? file;
    } catch {
      return file;
    }
  }

  async function handlePhotoUpload(file: File) {
    if (!draft) return;
    setUploadingPhoto(true);
    setModalError(null);
    try {
      const optimized = await compressImageBeforeUpload(file);
      const fd = new FormData();
      const uploadName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
      fd.append("file", optimized, uploadName);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setModalError(data.error ?? "Falha ao enviar foto.");
        return;
      }
      setDraft((prev) =>
        prev ? { ...prev, image_url: data.url!, is_illustrative: false } : prev,
      );
      showToast("Foto enviada e otimizada com sucesso.");
    } catch {
      setModalError("Erro de rede ao enviar a foto.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleChangeOwnPassword(e: FormEvent) {
    e.preventDefault();
    setPwdSaving(true);
    setPwdError(null);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPwdError(data.error ?? "Não foi possível alterar a senha.");
        return;
      }
      setPwdModalOpen(false);
      setCurPwd("");
      setNewPwd("");
      showToast("Sua senha foi atualizada com sucesso.");
    } catch {
      setPwdError("Erro de rede ao alterar senha.");
    } finally {
      setPwdSaving(false);
    }
  }

  const kpis = useMemo(() => {
    const newLeads = leads.filter((l) => l.status === "novo").length;
    const activeLeads = leads.filter(
      (l) => l.status === "em_contato" || l.status === "proposta_enviada",
    ).length;
    const featured = projects.filter((p) => p.featured).length;
    return {
      totalProjects: projects.length,
      featured,
      totalLeads: leads.length,
      newLeads,
      activeLeads,
    };
  }, [projects, leads]);

  const filteredLeads = useMemo(() => {
    if (leadFilter === "todos") return leads;
    return leads.filter((l) => l.status === leadFilter);
  }, [leads, leadFilter]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleSaveProject(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSavingProject(true);
    setModalError(null);

    const payload = {
      title: draft.title,
      subtitle: draft.subtitle,
      category: draft.category,
      tier: draft.tier,
      status: draft.status,
      location: draft.location,
      area_m2: Number(draft.area_m2),
      bedrooms: Number(draft.bedrooms),
      suites: Number(draft.suites),
      bathrooms: Number(draft.bathrooms),
      parking: Number(draft.parking),
      floors: Number(draft.floors),
      has_pool: draft.has_pool,
      has_double_height: draft.has_double_height,
      financing_eligible: draft.financing_eligible,
      image_url: draft.image_url,
      is_illustrative: draft.is_illustrative,
      model_3d: draft.model_3d,
      description: draft.description,
      highlights: draft.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: draft.featured,
      display_order: Number(draft.display_order),
    };

    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/projects/${draft.id}` : "/api/projects",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as {
        project?: Project;
        error?: string;
        details?: Record<string, string[]>;
      };

      if (!res.ok || !data.project) {
        const firstField = data.details
          ? Object.values(data.details).flat()[0]
          : null;
        setModalError(firstField || data.error || "Erro ao salvar projeto.");
        return;
      }

      if (isEdit) {
        setProjects((prev) =>
          prev.map((p) => (p.id === data.project!.id ? data.project! : p)),
        );
        showToast("Projeto atualizado e publicado no site.");
      } else {
        setProjects((prev) => [data.project!, ...prev]);
        showToast("Novo projeto criado e publicado no site.");
      }
      setDraft(null);
      router.refresh();
    } catch {
      setModalError("Erro de rede ao salvar projeto.");
    } finally {
      setSavingProject(false);
    }
  }

  async function handleDeleteProject(project: Project) {
    const ok = window.confirm(
      `Remover "${project.title}" do portfólio? Esta ação não pode ser desfeita.`,
    );
    if (!ok) return;
    const res = await fetch(`/api/projects/${project.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      showToast("Erro ao remover projeto.");
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
    showToast("Projeto removido.");
    router.refresh();
  }

  async function handleUpdateLead(
    id: string,
    patch: { status?: LeadStatus; notes?: string },
  ) {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { lead?: Lead };
    if (!res.ok || !data.lead) {
      showToast("Erro ao atualizar orçamento.");
      return;
    }
    setLeads((prev) => prev.map((l) => (l.id === id ? data.lead! : l)));
    showToast("Orçamento atualizado.");
  }

  async function handleDeleteLead(lead: Lead) {
    const ok = window.confirm(
      `Excluir o orçamento ${lead.protocol} (${lead.name})?`,
    );
    if (!ok) return;
    const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    if (!res.ok) {
      showToast("Erro ao excluir orçamento.");
      return;
    }
    setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    showToast("Orçamento excluído.");
  }

  return (
    <div className="min-h-screen bg-[#f3f0ea] text-[#172030]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#061326] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <BrandLogo variant="light" layout="horizontal" />
            </Link>
            <span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] tracking-widest text-[#7cc0ff] uppercase sm:inline-flex">
              Painel Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-blue-100">
              <strong className="text-white">{currentUser.name}</strong>
              <span className="font-mono text-[10px] text-[#f5a623] uppercase">
                · {ADMIN_ROLE_LABELS[currentUser.role]}
              </span>
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase",
                dbMode === "turso-remote"
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-amber-400/40 bg-amber-500/15 text-amber-200",
              )}
            >
              <Database className="h-3 w-3" />
              {dbLabel}
            </span>
            <button
              type="button"
              onClick={() => toggleGuide(!guideOpen)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                guideOpen
                  ? "border-[#f5a623]/60 bg-[#d97f12]/20 text-[#ffd28a]"
                  : "border-white/15 text-blue-100 hover:bg-white/10",
              )}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#f5a623]" />
              Guia rápido
            </button>
            {!currentUser.isEnvMaster ? (
              <button
                type="button"
                onClick={() => {
                  setPwdError(null);
                  setCurPwd("");
                  setNewPwd("");
                  setPwdModalOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-blue-100 hover:bg-white/10"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#f5a623]" />
                Minha senha
              </button>
            ) : null}
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-blue-100 hover:bg-white/10"
            >
              Ver site
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-blue-100 hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <AdminQuickGuide
          open={guideOpen}
          canChangeOwnPassword={!currentUser.isEnvMaster}
          onDismiss={() => toggleGuide(false)}
          onOpenPasswordModal={() => {
            setPwdError(null);
            setCurPwd("");
            setNewPwd("");
            setPwdModalOpen(true);
          }}
          onGoToProjects={() => setTab("projects")}
          onGoToLeads={() => setTab("leads")}
        />

        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5">
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#5c6573] uppercase">
              Novos orçamentos
            </p>
            <p className="mt-1.5 font-display text-4xl font-extrabold text-[#d97f12]">
              {kpis.newLeads}
            </p>
            <p className="mt-0.5 text-xs text-[#6d7582]">
              de {kpis.totalLeads} recebidos
            </p>
          </div>
          <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5">
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#5c6573] uppercase">
              Em negociação
            </p>
            <p className="mt-1.5 font-display text-4xl font-extrabold text-[#10438f]">
              {kpis.activeLeads}
            </p>
            <p className="mt-0.5 text-xs text-[#6d7582]">
              contato / proposta enviada
            </p>
          </div>
          <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5">
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#5c6573] uppercase">
              Projetos publicados
            </p>
            <p className="mt-1.5 font-display text-4xl font-extrabold text-[#0d2b5b]">
              {kpis.totalProjects}
            </p>
            <p className="mt-0.5 text-xs text-[#6d7582]">
              {kpis.featured} em destaque na home
            </p>
          </div>
          <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5">
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#5c6573] uppercase">
              Status do banco
            </p>
            <p className="mt-2 text-sm font-bold text-[#0d2b5b]">{dbLabel}</p>
            <p className="mt-1 text-xs text-[#6d7582]">
              {dbMode === "turso-remote"
                ? "Conectado via libSQL"
                : "Troque TURSO_DATABASE_URL na Vercel"}
            </p>
          </div>
        </div>

        {/* Tab bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#d4cdc2] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("leads")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition",
                tab === "leads"
                  ? "bg-[#0d2b5b] text-white"
                  : "border border-[#cfc7bb] bg-white text-[#2c384a] hover:border-[#0d2b5b]/40",
              )}
            >
              <Inbox className="h-4 w-4" />
              Orçamentos &amp; Leads ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("projects")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition",
                tab === "projects"
                  ? "bg-[#0d2b5b] text-white"
                  : "border border-[#cfc7bb] bg-white text-[#2c384a] hover:border-[#0d2b5b]/40",
              )}
            >
              <Building2 className="h-4 w-4" />
              Projetos &amp; Obras ({projects.length})
            </button>
            {isOwner ? (
              <>
                <button
                  type="button"
                  onClick={() => setTab("users")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition",
                    tab === "users"
                      ? "bg-[#0d2b5b] text-white"
                      : "border border-[#cfc7bb] bg-white text-[#2c384a] hover:border-[#0d2b5b]/40",
                  )}
                >
                  <Users className="h-4 w-4" />
                  Usuários ({users.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("audit")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold tracking-wide uppercase transition",
                    tab === "audit"
                      ? "bg-[#0d2b5b] text-white"
                      : "border border-[#cfc7bb] bg-white text-[#2c384a] hover:border-[#0d2b5b]/40",
                  )}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Auditoria
                </button>
              </>
            ) : null}
          </div>

          {tab === "projects" ? (
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setDraft({ ...EMPTY_DRAFT });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d97f12] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#ea8f1f]"
            >
              <Plus className="h-4 w-4" />
              Novo projeto
            </button>
          ) : null}
        </div>

        {/* LEADS TAB */}
        {tab === "leads" ? (
          <div className="mt-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {(
                [
                  "todos",
                  "novo",
                  "em_contato",
                  "proposta_enviada",
                  "fechado",
                  "arquivado",
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLeadFilter(st)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                    leadFilter === st
                      ? "bg-[#10438f] text-white"
                      : "border border-[#d1cac0] bg-white text-[#374151] hover:bg-[#faf8f5]",
                  )}
                >
                  {st === "todos" ? "Todos" : LEAD_STATUS_LABELS[st]}
                </button>
              ))}
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#c7bfb2] bg-white/75 p-12 text-center text-sm text-[#5c6573]">
                Nenhum orçamento neste filtro. Envie um pedido de teste pelo{" "}
                <Link href="/#orcamento" className="font-bold text-[#0d2b5b] underline">
                  formulário do site
                </Link>{" "}
                para vê-lo aparecer aqui instantaneamente.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-[#d6cfc4] bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-col justify-between gap-4 border-b border-[#ece7df] pb-4 lg:flex-row lg:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[#0d2b5b] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                            {lead.protocol}
                          </span>
                          <span className="font-display text-2xl font-bold text-[#0d2b5b]">
                            {lead.name}
                          </span>
                          <span className="rounded-full bg-[#f4f2ee] px-2.5 py-0.5 text-[11px] font-medium text-[#4b5563]">
                            {lead.source === "simulador_caixa"
                              ? "Simulador Caixa"
                              : "Formulário do site"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#5c6573]">
                          {lead.phone}
                          {lead.email ? ` · ${lead.email}` : ""} · {lead.city} ·{" "}
                          {formatDateBR(lead.created_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildWhatsAppUrl(
                            lead.phone,
                            `Olá ${lead.name}! Aqui é da S.Paulo Construtora. Recebemos sua solicitação ${lead.protocol} pelo site.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        <select
                          aria-label={`Status do orçamento ${lead.protocol}`}
                          value={lead.status}
                          onChange={(e) =>
                            handleUpdateLead(lead.id, {
                              status: e.target.value as LeadStatus,
                            })
                          }
                          className="rounded-full border border-[#cfc7bb] bg-[#f6f4f0] px-3 py-1.5 text-xs font-bold text-[#0d2b5b]"
                        >
                          {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {LEAD_STATUS_LABELS[st]}
                              </option>
                            ),
                          )}
                        </select>
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead)}
                            aria-label={`Excluir orçamento ${lead.protocol}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2dbd0] text-[#6d7582] hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:col-span-7">
                        <div>
                          <span className="text-[#6d7582]">Serviço</span>
                          <p className="mt-0.5 font-semibold text-[#0d2b5b]">
                            {SERVICE_LABELS[lead.service_type]}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#6d7582]">Terreno</span>
                          <p className="mt-0.5 font-semibold text-[#0d2b5b]">
                            {LAND_LABELS[lead.has_land]}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#6d7582]">Área / Padrão</span>
                          <p className="mt-0.5 font-semibold text-[#0d2b5b]">
                            {lead.estimated_area_m2
                              ? `${lead.estimated_area_m2} m²`
                              : "A definir"}{" "}
                            · {STANDARD_LABELS[lead.standard]}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#6d7582]">Faixa</span>
                          <p className="mt-0.5 font-semibold text-[#0d2b5b]">
                            {lead.budget_range || "Não informada"}
                          </p>
                        </div>
                        {lead.message ? (
                          <div className="col-span-2 rounded-xl bg-[#f6f4f0] p-3 text-[#2c384a] sm:col-span-4">
                            <span className="block text-[10px] font-bold tracking-wider text-[#6d7582] uppercase">
                              Mensagem do cliente
                            </span>
                            <p className="mt-1 leading-relaxed">{lead.message}</p>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-2 lg:col-span-5">
                        <label
                          htmlFor={`notes-${lead.id}`}
                          className="text-[11px] font-bold tracking-wider text-[#5c6573] uppercase"
                        >
                          Anotações internas
                        </label>
                        <textarea
                          id={`notes-${lead.id}`}
                          rows={2}
                          value={leadNotesDraft[lead.id] ?? ""}
                          onChange={(e) =>
                            setLeadNotesDraft((prev) => ({
                              ...prev,
                              [lead.id]: e.target.value,
                            }))
                          }
                          placeholder="Ex.: Reunião agendada no escritório sexta às 10h..."
                          className="w-full rounded-xl border border-[#d6cfc4] bg-[#faf8f5] px-3 py-2 text-xs text-[#172030] focus:border-[#10438f] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateLead(lead.id, {
                              notes: leadNotesDraft[lead.id] ?? "",
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 self-end rounded-full bg-[#0d2b5b] px-4 py-1.5 text-[11px] font-bold text-white hover:bg-[#10438f]"
                        >
                          <Save className="h-3 w-3" />
                          Salvar nota
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === "projects" ? (
          /* PROJECTS TAB */
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#d6cfc4] bg-white shadow-xs"
              >
                <div className="relative aspect-[16/9] bg-[#0d2b5b]">
                  <img
                    src={p.image_url}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span className="rounded-full bg-[#061326]/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">
                      {p.tier}
                    </span>
                    {p.featured ? (
                      <span className="rounded-full bg-[#f5a623] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#061326] uppercase">
                        Destaque
                      </span>
                    ) : null}
                  </div>
                  {p.is_illustrative ? (
                    <span className="absolute right-2.5 bottom-2 rounded bg-black/65 px-2 py-0.5 font-mono text-[9px] text-white uppercase">
                      Ilustrativo
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="font-mono text-[10px] font-semibold text-[#10438f] uppercase">
                    {PROJECT_CATEGORY_LABELS[p.category]} ·{" "}
                    {PROJECT_STATUS_LABELS[p.status]}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-tight text-[#0d2b5b]">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#5c6573]">
                    {p.location} · {p.area_m2} m² · Ordem #{p.display_order}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#ece7df] pt-3.5">
                    <Link
                      href={`/projetos/${p.slug}`}
                      target="_blank"
                      className="text-xs font-semibold text-[#10438f] hover:underline"
                    >
                      Abrir página
                    </Link>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setModalError(null);
                          setDraft(projectToDraft(p));
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#cfc7bb] px-3 py-1 text-xs font-semibold text-[#0d2b5b] hover:bg-[#f4f2ee]"
                      >
                        <Pencil className="h-3 w-3" />
                        Editar
                      </button>
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p)}
                          aria-label={`Excluir ${p.title}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#e2dbd0] text-[#6d7582] hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : tab === "users" && isOwner ? (
          <AdminUsersPanel
            users={users}
            currentUser={currentUser}
            onUsersChange={setUsers}
            onNotify={showToast}
          />
        ) : tab === "audit" && isOwner ? (
          <AdminAuditPanel
            initialLogs={initialAuditLogs}
            initialIntegrity={initialAuditIntegrity}
            onNotify={showToast}
          />
        ) : null}
      </main>

      {/* Create / Edit Project Modal */}
      {draft ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={draft.id ? "Editar projeto" : "Novo projeto"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050f20]/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#d6cfc4] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#ece7df] pb-4">
              <h2 className="font-display text-3xl font-extrabold text-[#0d2b5b] uppercase">
                {draft.id ? "Editar projeto" : "Novo projeto"}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Fechar modal"
                className="rounded-full p-2 text-[#5c6573] hover:bg-[#f3f0ea]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="mt-5 space-y-4">
              {modalError ? (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {modalError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="proj-title"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Título *
                  </label>
                  <input
                    id="proj-title"
                    name="title"
                    required
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="proj-subtitle"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Subtítulo
                  </label>
                  <input
                    id="proj-subtitle"
                    name="subtitle"
                    type="text"
                    value={draft.subtitle}
                    onChange={(e) =>
                      setDraft({ ...draft, subtitle: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="proj-category"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Categoria
                  </label>
                  <select
                    id="proj-category"
                    name="category"
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as ProjectCategory,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  >
                    {(
                      Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]
                    ).map((k) => (
                      <option key={k} value={k}>
                        {PROJECT_CATEGORY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proj-tier"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Padrão
                  </label>
                  <select
                    id="proj-tier"
                    name="tier"
                    value={draft.tier}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        tier: e.target.value as ProjectTier,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  >
                    {(
                      ["Ouro", "Confort", "Diamante", "Sob Medida"] as const
                    ).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proj-status"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Status
                  </label>
                  <select
                    id="proj-status"
                    name="status"
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  >
                    {(
                      Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]
                    ).map((k) => (
                      <option key={k} value={k}>
                        {PROJECT_STATUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="proj-location"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Localização *
                  </label>
                  <input
                    id="proj-location"
                    name="location"
                    required
                    type="text"
                    value={draft.location}
                    onChange={(e) =>
                      setDraft({ ...draft, location: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {(
                  [
                    ["area_m2", "Área m²"],
                    ["floors", "Pav."],
                    ["bedrooms", "Dorms"],
                    ["suites", "Suítes"],
                    ["bathrooms", "Banhos"],
                    ["parking", "Vagas"],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label
                      htmlFor={`proj-${field}`}
                      className="block text-[11px] font-bold text-[#0d2b5b]"
                    >
                      {label}
                    </label>
                    <input
                      id={`proj-${field}`}
                      name={field}
                      type="number"
                      min={field === "area_m2" ? 10 : field === "floors" ? 1 : 0}
                      value={draft[field]}
                      onChange={(e) =>
                        setDraft({ ...draft, [field]: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-2.5 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-image-url"
                    className="block text-xs font-bold text-[#0d2b5b]"
                  >
                    Foto do projeto (envio direto, galeria ou URL) *
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <label
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#0d2b5b]/30 bg-[#0d2b5b] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#10438f]",
                        uploadingPhoto && "pointer-events-none opacity-65",
                      )}
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {uploadingPhoto ? "Enviando..." : "Enviar foto"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploadingPhoto}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handlePhotoUpload(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <input
                      id="proj-image-url"
                      name="image_url"
                      required
                      type="text"
                      value={draft.image_url}
                      onChange={(e) =>
                        setDraft({ ...draft, image_url: e.target.value })
                      }
                      className="min-w-0 flex-1 rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                    />
                  </div>
                  <select
                    id="proj-image-preset"
                    name="image_preset"
                    aria-label="Escolher imagem embutida"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        const isReal = e.target.value.includes("(real)") || e.target.value.startsWith("/images/fachadas/") || e.target.value.includes("escritorio-real") || e.target.value.includes("edificio-gurupi");
                        setDraft({
                          ...draft,
                          image_url: e.target.value,
                          is_illustrative: !isReal,
                        });
                      }
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#e2dbd0] bg-[#f6f4f0] px-2.5 py-1.5 text-xs text-[#374151]"
                  >
                    <option value="">Ou escolha uma imagem da galeria local…</option>
                    {BUILTIN_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="proj-model-3d"
                      className="block text-xs font-bold text-[#0d2b5b]"
                    >
                      Maquete 3D
                    </label>
                    <select
                      id="proj-model-3d"
                      name="model_3d"
                      value={draft.model_3d}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          model_3d: e.target.value as Model3DId,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                    >
                      <option value="none">Nenhuma</option>
                      <option value="diamante-250">Diamante 250 m²</option>
                      <option value="terrea-200">Térrea 200 m²</option>
                      <option value="ouro-100">Ouro 100 m²</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="proj-display-order"
                      className="block text-xs font-bold text-[#0d2b5b]"
                    >
                      Ordem
                    </label>
                    <input
                      id="proj-display-order"
                      name="display_order"
                      type="number"
                      min={0}
                      value={draft.display_order}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          display_order: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-medium text-[#2c384a]">
                {(
                  [
                    ["featured", "Destaque na home"],
                    ["has_pool", "Com piscina"],
                    ["has_double_height", "Pé-direito duplo"],
                    ["financing_eligible", "Aceita Caixa"],
                    ["is_illustrative", "Marcar como ilustrativo"],
                  ] as const
                ).map(([field, label]) => (
                  <label
                    key={field}
                    htmlFor={`proj-${field}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    <input
                      id={`proj-${field}`}
                      name={field}
                      type="checkbox"
                      checked={draft[field]}
                      onChange={(e) =>
                        setDraft({ ...draft, [field]: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#0d2b5b]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div>
                <label
                  htmlFor="proj-description"
                  className="block text-xs font-bold text-[#0d2b5b]"
                >
                  Descrição *
                </label>
                <textarea
                  id="proj-description"
                  name="description"
                  required
                  rows={3}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-highlights"
                  className="block text-xs font-bold text-[#0d2b5b]"
                >
                  Diferenciais (um por linha)
                </label>
                <textarea
                  id="proj-highlights"
                  name="highlights"
                  rows={3}
                  value={draft.highlightsText}
                  onChange={(e) =>
                    setDraft({ ...draft, highlightsText: e.target.value })
                  }
                  placeholder={"3 suítes com closet\nÁrea gourmet com piscina"}
                  className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#ece7df] pt-4">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-full border border-[#cfc7bb] px-5 py-2.5 text-xs font-semibold text-[#374151] hover:bg-[#f4f2ee]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0d2b5b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#10438f] disabled:opacity-60"
                >
                  {savingProject ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Salvar projeto
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Change own password modal */}
      {pwdModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Alterar minha senha"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050f20]/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#d6cfc4] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#ece7df] pb-3">
              <h2 className="font-display text-2xl font-extrabold text-[#0d2b5b] uppercase">
                Alterar minha senha
              </h2>
              <button
                type="button"
                onClick={() => setPwdModalOpen(false)}
                aria-label="Fechar"
                className="rounded-full p-1.5 text-[#5c6573] hover:bg-[#f3f0ea]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleChangeOwnPassword} className="mt-4 space-y-4">
              {pwdError ? (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {pwdError}
                </div>
              ) : null}
              <div>
                <label
                  htmlFor="own-current-pwd"
                  className="block text-xs font-bold text-[#0d2b5b]"
                >
                  Senha atual *
                </label>
                <input
                  id="own-current-pwd"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={curPwd}
                  onChange={(e) => setCurPwd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="own-new-pwd"
                  className="block text-xs font-bold text-[#0d2b5b]"
                >
                  Nova senha (mín. 8 caracteres) *
                </label>
                <input
                  id="own-new-pwd"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPwdModalOpen(false)}
                  className="rounded-full border border-[#cfc7bb] px-4 py-2 text-xs font-semibold text-[#374151]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0d2b5b] px-5 py-2 text-xs font-bold text-white hover:bg-[#10438f] disabled:opacity-60"
                >
                  {pwdSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Salvar nova senha
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Toast feedback */}
      {toast ? (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-50 rounded-full bg-[#0d2b5b] px-5 py-3 text-xs font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
