"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { AuditIntegrityReport } from "@/lib/audit";
import {
  ADMIN_ROLE_LABELS,
  AUDIT_ACTION_LABELS,
  type AuditEntityType,
  type AuditLogEntry,
} from "@/lib/types";
import { cn, formatDateBR } from "@/lib/utils";

const ENTITY_FILTERS: { id: "all" | AuditEntityType; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "auth", label: "Autenticação" },
  { id: "project", label: "Projetos" },
  { id: "lead", label: "Orçamentos" },
  { id: "user", label: "Usuários" },
];

function summarizeUserAgent(ua: string): string {
  if (!ua) return "—";
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/")
      ? "Chrome"
      : ua.includes("Safari/") && !ua.includes("Chrome")
        ? "Safari"
        : ua.includes("Firefox/")
          ? "Firefox"
          : "Cliente";
  const os = ua.includes("Mac OS")
    ? "macOS"
    : ua.includes("Windows")
      ? "Windows"
      : ua.includes("Android")
        ? "Android"
        : ua.includes("iPhone") || ua.includes("iPad")
          ? "iOS"
          : ua.includes("Linux")
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
}

function prettyJson(raw: string): string {
  if (!raw) return "";
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export function AdminAuditPanel({
  initialLogs,
  initialIntegrity,
  onNotify,
}: {
  initialLogs: AuditLogEntry[];
  initialIntegrity: AuditIntegrityReport;
  onNotify: (msg: string) => void;
}) {
  const [logs, setLogs] = useState<AuditLogEntry[]>(initialLogs);
  const [integrity, setIntegrity] =
    useState<AuditIntegrityReport>(initialIntegrity);
  const [refreshing, setRefreshing] = useState(false);
  const [entityFilter, setEntityFilter] = useState<"all" | AuditEntityType>(
    "all",
  );
  const [actorFilter, setActorFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const actors = useMemo(() => {
    const map = new Map<string, string>();
    for (const l of logs) {
      if (!map.has(l.actor_email)) {
        map.set(l.actor_email, `${l.actor_name} (${l.actor_email})`);
      }
    }
    return Array.from(map.entries());
  }, [logs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((l) => {
      if (entityFilter !== "all" && l.entity_type !== entityFilter) return false;
      if (actorFilter !== "all" && l.actor_email !== actorFilter) return false;
      if (!q) return true;
      const label = AUDIT_ACTION_LABELS[l.action] ?? l.action;
      return (
        l.actor_name.toLowerCase().includes(q) ||
        l.actor_email.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        label.toLowerCase().includes(q) ||
        l.entity_label.toLowerCase().includes(q) ||
        l.ip_address.toLowerCase().includes(q) ||
        l.entry_hash.toLowerCase().includes(q)
      );
    });
  }, [logs, entityFilter, actorFilter, query]);

  async function handleRefreshAndVerify() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/audit?limit=300");
      const data = (await res.json()) as {
        logs?: AuditLogEntry[];
        integrity?: AuditIntegrityReport;
        error?: string;
      };
      if (!res.ok || !data.logs || !data.integrity) {
        onNotify(data.error ?? "Erro ao atualizar auditoria.");
        return;
      }
      setLogs(data.logs);
      setIntegrity(data.integrity);
      onNotify(
        data.integrity.valid
          ? `Integridade SHA-256 confirmada (${data.integrity.totalChecked} registros).`
          : `Atenção: falha na cadeia de auditoria no registro #${data.integrity.brokenAtSeq}.`,
      );
    } catch {
      onNotify("Erro de rede ao verificar auditoria.");
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mt-6 space-y-5">
      {/* Cryptographic integrity banner + export controls */}
      <div
        className={cn(
          "flex flex-col justify-between gap-4 rounded-2xl border p-5 lg:flex-row lg:items-center",
          integrity.valid
            ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
            : "border-red-300 bg-red-50 text-red-950",
        )}
      >
        <div className="flex items-start gap-3">
          {integrity.valid ? (
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          ) : (
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
          )}
          <div>
            <p className="font-bold">
              {integrity.valid
                ? `Cadeia de auditoria íntegra · ${integrity.totalChecked} ${
                    integrity.totalChecked === 1
                      ? "registro verificado"
                      : "registros verificados"
                  }`
                : `Alerta de integridade no registro #${integrity.brokenAtSeq}`}
            </p>
            <p className="mt-0.5 text-xs opacity-85">
              {integrity.valid
                ? integrity.latestHash
                  ? `Cada ação é gravada sem opção de exclusão e encadeada via SHA-256. Último hash: ${integrity.latestHash.slice(0, 20)}…`
                  : "Nenhuma ação registrada ainda. O primeiro evento iniciará a cadeia criptográfica SHA-256."
                : integrity.reason}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefreshAndVerify}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b5b]/20 bg-white px-4 py-2 text-xs font-bold text-[#0d2b5b] hover:bg-[#f6f4f0] disabled:opacity-60"
          >
            {refreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Verificar cadeia
          </button>
          <a
            href="/api/admin/audit?format=csv"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0d2b5b] px-4 py-2 text-xs font-bold text-white hover:bg-[#10438f]"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </a>
          <a
            href="/api/admin/audit?format=json"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0d2b5b]/25 bg-white px-4 py-2 text-xs font-bold text-[#0d2b5b] hover:bg-[#f6f4f0]"
          >
            <FileJson className="h-3.5 w-3.5" />
            Prova JSON
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#d6cfc4] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ENTITY_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setEntityFilter(f.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                entityFilter === f.id
                  ? "bg-[#10438f] text-white"
                  : "border border-[#d1cac0] bg-[#faf8f5] text-[#374151] hover:bg-white",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrar auditoria por usuário"
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="rounded-full border border-[#cfc7bb] bg-[#faf8f5] px-3.5 py-1.5 text-xs font-semibold text-[#0d2b5b]"
          >
            <option value="all">Todos os usuários</option>
            {actors.map(([email, label]) => (
              <option key={email} value={email}>
                {label}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6d7582]" />
            <input
              type="search"
              aria-label="Buscar nos logs de auditoria"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ação, IP, hash..."
              className="rounded-full border border-[#cfc7bb] bg-[#faf8f5] py-1.5 pr-3.5 pl-8 text-xs text-[#172030] focus:border-[#10438f] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Audit entries list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7bfb2] bg-white/80 p-10 text-center text-sm text-[#5c6573]">
          Nenhum registro encontrado com os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((entry) => {
            const expanded = expandedId === entry.id;
            const isFailure = entry.action.includes("failed");
            const isDestructive =
              entry.action.includes("delete") ||
              entry.action.includes("deactivate");
            const hasDiff = Boolean(entry.before_json || entry.after_json);

            return (
              <div
                key={entry.id}
                className="rounded-2xl border border-[#d6cfc4] bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-col justify-between gap-2.5 lg:flex-row lg:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#f4f2ee] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0d2b5b]">
                        #{entry.seq}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                          isFailure || isDestructive
                            ? "bg-red-50 text-red-700"
                            : entry.entity_type === "auth"
                              ? "bg-blue-50 text-[#10438f]"
                              : "bg-emerald-50 text-emerald-800",
                        )}
                      >
                        {AUDIT_ACTION_LABELS[entry.action] ?? entry.action}
                      </span>
                      {entry.entity_label ? (
                        <span className="text-xs font-semibold text-[#0d2b5b]">
                          {entry.entity_label}
                        </span>
                      ) : null}
                    </div>

                    <p className="text-xs text-[#4b5563]">
                      <strong>{entry.actor_name}</strong> ({entry.actor_email} ·{" "}
                      {ADMIN_ROLE_LABELS[entry.actor_role] ?? entry.actor_role})
                      {" · "}
                      <span className="font-mono">
                        {formatDateBR(entry.created_at)}
                      </span>
                      {" · "}IP:{" "}
                      <span className="font-mono">{entry.ip_address}</span>
                      {" · "}
                      {summarizeUserAgent(entry.user_agent)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      title={`SHA-256: ${entry.entry_hash}`}
                      className="rounded-md bg-[#f6f4f0] px-2 py-1 font-mono text-[10px] text-[#5c6573]"
                    >
                      sha256:{entry.entry_hash.slice(0, 10)}
                    </span>
                    {hasDiff ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expanded ? null : entry.id)
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#cfc7bb] px-3 py-1 text-[11px] font-semibold text-[#0d2b5b] hover:bg-[#f4f2ee]"
                      >
                        Detalhes
                        {expanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>

                {expanded && hasDiff ? (
                  <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-[#ece7df] pt-3.5 md:grid-cols-2">
                    {entry.before_json ? (
                      <div>
                        <p className="font-mono text-[10px] font-bold tracking-wider text-[#6d7582] uppercase">
                          Antes
                        </p>
                        <pre className="mt-1 max-h-56 overflow-auto rounded-xl bg-[#f6f4f0] p-3 font-mono text-[11px] text-[#172030]">
                          {prettyJson(entry.before_json)}
                        </pre>
                      </div>
                    ) : null}
                    {entry.after_json ? (
                      <div>
                        <p className="font-mono text-[10px] font-bold tracking-wider text-[#10438f] uppercase">
                          Depois
                        </p>
                        <pre className="mt-1 max-h-56 overflow-auto rounded-xl bg-[#eef4fb] p-3 font-mono text-[11px] text-[#0d2b5b]">
                          {prettyJson(entry.after_json)}
                        </pre>
                      </div>
                    ) : null}
                    <div className="md:col-span-2">
                      <p className="font-mono text-[10px] text-[#6d7582] break-all">
                        <strong>prev_hash:</strong> {entry.prev_hash} ·{" "}
                        <strong>entry_hash:</strong> {entry.entry_hash}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
