"use client";

import { useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import {
  ADMIN_ROLE_LABELS,
  type AdminRole,
  type AdminSessionUser,
  type AdminUser,
} from "@/lib/types";
import { cn, formatDateBR } from "@/lib/utils";

function generateStrongPassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
  const bytes = new Uint32Array(14);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function AdminUsersPanel({
  users,
  currentUser,
  onUsersChange,
  onNotify,
}: {
  users: AdminUser[];
  currentUser: AdminSessionUser;
  onUsersChange: (next: AdminUser[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [showResetPwd, setShowResetPwd] = useState(false);
  const [resetSaving, setResetSaving] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const hasOwnerAccount = users.some((u) => u.role === "owner" && u.active);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, password }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setCreateError(data.error ?? "Erro ao criar usuário.");
        return;
      }
      onUsersChange([...users, data.user]);
      setName("");
      setEmail("");
      setPassword("");
      onNotify(`Acesso criado para ${data.user.name} (${data.user.email}).`);
    } catch {
      setCreateError("Erro de rede ao cadastrar usuário.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(user: AdminUser) {
    const nextActive = !user.active;
    const ok = window.confirm(
      nextActive
        ? `Reativar o acesso de ${user.name} (${user.email})?`
        : `Desativar o acesso de ${user.name} (${user.email})? A sessão ativa será encerrada imediatamente.`,
    );
    if (!ok) return;

    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: nextActive }),
    });
    const data = (await res.json()) as { user?: AdminUser; error?: string };
    if (!res.ok || !data.user) {
      onNotify(data.error ?? "Não foi possível alterar o status.");
      return;
    }
    onUsersChange(users.map((u) => (u.id === user.id ? data.user! : u)));
    onNotify(
      nextActive
        ? `Acesso de ${user.name} reativado.`
        : `Acesso de ${user.name} desativado imediatamente.`,
    );
  }

  async function handleRoleChange(user: AdminUser, nextRole: AdminRole) {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = (await res.json()) as { user?: AdminUser; error?: string };
    if (!res.ok || !data.user) {
      onNotify(data.error ?? "Não foi possível alterar o perfil.");
      return;
    }
    onUsersChange(users.map((u) => (u.id === user.id ? data.user! : u)));
    onNotify(`Perfil de ${user.name} alterado para ${ADMIN_ROLE_LABELS[nextRole]}.`);
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setResetSaving(true);
    setResetError(null);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: resetPassword }),
      });
      const data = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !data.user) {
        setResetError(data.error ?? "Erro ao redefinir senha.");
        return;
      }
      onUsersChange(users.map((u) => (u.id === resetTarget.id ? data.user! : u)));
      onNotify(`Senha de ${resetTarget.name} redefinida e registrada na auditoria.`);
      setResetTarget(null);
      setResetPassword("");
    } catch {
      setResetError("Erro de rede ao redefinir senha.");
    } finally {
      setResetSaving(false);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      {currentUser.isEnvMaster && !hasOwnerAccount ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">
              Recomendado: cadastre sua conta pessoal de Proprietário agora
            </p>
            <p className="mt-1 leading-relaxed text-amber-900">
              Você está conectado via Chave Mestra (<code>.env</code>). Crie seu
              próprio login com perfil <strong>Proprietário</strong> e, quando
              for passar acesso para a S.Paulo Construtora, crie logins
              individuais com perfil <strong>Gestor</strong> ou{" "}
              <strong>Editor</strong> (eles não veem esta aba nem a Auditoria).
            </p>
          </div>
        </div>
      ) : null}

      {/* Create user card */}
      <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-[#ece7df] pb-4">
          <UserPlus className="h-5 w-5 text-[#10438f]" />
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#0d2b5b] uppercase">
              Cadastrar novo acesso
            </h2>
            <p className="text-xs text-[#5c6573]">
              Cada pessoa recebe e-mail e senha individuais (hash scrypt). Todas
              as ações ficam vinculadas ao autor na auditoria.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="mt-5 space-y-4">
          {createError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {createError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="new-user-name"
                className="block text-xs font-bold text-[#0d2b5b]"
              >
                Nome completo *
              </label>
              <input
                id="new-user-name"
                name="name"
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Marcos Vinícius"
                className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="new-user-email"
                className="block text-xs font-bold text-[#0d2b5b]"
              >
                E-mail de login *
              </label>
              <input
                id="new-user-email"
                name="email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@empresa.com.br"
                className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="new-user-role"
                className="block text-xs font-bold text-[#0d2b5b]"
              >
                Perfil de permissão *
              </label>
              <select
                id="new-user-role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="mt-1 w-full rounded-xl border border-[#cfc7bb] px-3 py-2 text-sm"
              >
                <option value="owner">Proprietário (total + auditoria)</option>
                <option value="admin">Gestor (projetos + leads)</option>
                <option value="editor">Editor (edita sem excluir)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-user-password"
                className="block text-xs font-bold text-[#0d2b5b]"
              >
                Senha inicial (mín. 8) *
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    id="new-user-password"
                    name="password"
                    required
                    minLength={8}
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full rounded-xl border border-[#cfc7bb] py-2 pr-9 pl-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#5c6573] hover:text-[#0d2b5b]"
                  >
                    {showPwd ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPassword(generateStrongPassword());
                    setShowPwd(true);
                  }}
                  title="Gerar senha forte"
                  aria-label="Gerar senha forte"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cfc7bb] bg-[#f6f4f0] text-[#0d2b5b] hover:bg-[#ebe6de]"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[#6d7582]">
              <strong>Perfis:</strong> <em>Proprietário</em> vê Usuários e
              Auditoria · <em>Gestor</em> gerencia obras e leads ·{" "}
              <em>Editor</em> cria/edita sem poder excluir registros.
            </p>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-full bg-[#0d2b5b] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#10438f] disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
              Criar acesso
            </button>
          </div>
        </form>
      </div>

      {/* Existing users table */}
      <div className="rounded-2xl border border-[#d6cfc4] bg-white p-5 sm:p-6">
        <h3 className="font-display text-2xl font-extrabold text-[#0d2b5b] uppercase">
          Usuários cadastrados ({users.length})
        </h3>

        {users.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#d1cac0] bg-[#faf8f5] p-6 text-center text-xs text-[#5c6573]">
            Nenhum usuário individual cadastrado ainda. Use o formulário acima
            para cadastrar sua conta e os acessos da equipe.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#ece7df]">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0d2b5b]">{u.name}</span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                        u.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700",
                      )}
                    >
                      {u.active ? "Ativo" : "Desativado"}
                    </span>
                    {u.id === currentUser.id ? (
                      <span className="rounded-full bg-[#0d2b5b]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0d2b5b] uppercase">
                        Você
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-[#5c6573]">
                    {u.email} · Criado em {formatDateBR(u.created_at)}
                    {u.last_login_at
                      ? ` · Último login: ${formatDateBR(u.last_login_at)}`
                      : " · Nunca entrou"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Perfil de ${u.name}`}
                    value={u.role}
                    onChange={(e) =>
                      handleRoleChange(u, e.target.value as AdminRole)
                    }
                    className="rounded-full border border-[#cfc7bb] bg-[#f6f4f0] px-3 py-1.5 text-xs font-bold text-[#0d2b5b]"
                  >
                    <option value="owner">Proprietário</option>
                    <option value="admin">Gestor</option>
                    <option value="editor">Editor</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setResetTarget(u);
                      setResetPassword("");
                      setResetError(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#cfc7bb] px-3 py-1.5 text-xs font-semibold text-[#0d2b5b] hover:bg-[#f4f2ee]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Nova senha
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(u)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      u.active
                        ? "border-red-200 text-red-700 hover:bg-red-50"
                        : "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
                    )}
                  >
                    {u.active ? (
                      <>
                        <UserX className="h-3.5 w-3.5" />
                        Desativar
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Reativar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reset password modal */}
      {resetTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Redefinir senha do usuário"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050f20]/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#d6cfc4] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#ece7df] pb-3">
              <h3 className="font-display text-2xl font-extrabold text-[#0d2b5b] uppercase">
                Redefinir senha
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                aria-label="Fechar"
                className="rounded-full p-1.5 text-[#5c6573] hover:bg-[#f3f0ea]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-xs text-[#5c6573]">
              Definir nova senha para <strong>{resetTarget.name}</strong> (
              {resetTarget.email}). Esta ação ficará registrada na auditoria.
            </p>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              {resetError ? (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {resetError}
                </div>
              ) : null}
              <div>
                <label
                  htmlFor="reset-user-pwd"
                  className="block text-xs font-bold text-[#0d2b5b]"
                >
                  Nova senha (mín. 8 caracteres)
                </label>
                <div className="mt-1 flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <input
                      id="reset-user-pwd"
                      name="password"
                      required
                      minLength={8}
                      type={showResetPwd ? "text" : "password"}
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#cfc7bb] py-2 pr-9 pl-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPwd((v) => !v)}
                      aria-label="Alternar visibilidade da senha"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#5c6573]"
                    >
                      {showResetPwd ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetPassword(generateStrongPassword());
                      setShowResetPwd(true);
                    }}
                    title="Gerar senha forte"
                    aria-label="Gerar senha forte"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cfc7bb] bg-[#f6f4f0] text-[#0d2b5b]"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-full border border-[#cfc7bb] px-4 py-2 text-xs font-semibold text-[#374151]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={resetSaving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0d2b5b] px-5 py-2 text-xs font-bold text-white hover:bg-[#10438f] disabled:opacity-60"
                >
                  {resetSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Salvar senha
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
