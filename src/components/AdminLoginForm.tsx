"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { cn } from "@/lib/utils";

export function AdminLoginForm({
  configured,
  masterConfigured,
  hasUsers,
}: {
  configured: boolean;
  masterConfigured: boolean;
  hasUsers: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"user" | "master">(
    hasUsers ? "user" : masterConfigured ? "master" : "user",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          email: mode === "user" ? email : "",
          password,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Falha ao autenticar.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de rede ao tentar entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#061326] bg-blueprint-grid px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/14 bg-[#0a1d3b]/95 p-7 shadow-2xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="light" layout="stacked" />
          <h1 className="mt-5 font-display text-3xl font-extrabold uppercase">
            Painel Administrativo
          </h1>
          <p className="mt-1 text-xs text-blue-200/70">
            Acesso auditado · S.Paulo Construtora
          </p>
        </div>

        {!configured ? (
          <div className="mt-6 rounded-xl border border-amber-400/40 bg-amber-500/15 p-4 text-xs leading-relaxed text-amber-100">
            <strong>Configuração pendente:</strong> defina{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> (mín. 16
            caracteres) e <code className="font-mono">ADMIN_PASSWORD</code> nas
            variáveis de ambiente.
          </div>
        ) : null}

        {masterConfigured ? (
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-white/12 bg-[#061326] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("user");
                setError(null);
              }}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-semibold transition",
                mode === "user"
                  ? "bg-[#10438f] text-white"
                  : "text-blue-200/70 hover:text-white",
              )}
            >
              Usuário e senha
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("master");
                setError(null);
              }}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-semibold transition",
                mode === "master"
                  ? "bg-[#10438f] text-white"
                  : "text-blue-200/70 hover:text-white",
              )}
            >
              Chave mestra
            </button>
          </div>
        ) : null}

        {mode === "master" && !hasUsers ? (
          <p className="mt-4 rounded-xl border border-[#52a8ff]/25 bg-[#061326]/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-blue-100/80">
            <strong>Primeiro acesso:</strong> entre com a Chave Mestra para
            criar sua conta pessoal de <strong>Proprietário</strong> e os
            acessos individuais da equipe.
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100"
            >
              {error}
            </div>
          ) : null}

          {mode === "user" ? (
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-blue-100"
              >
                E-mail
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-200/50" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@spauloconstrutora.com.br"
                  className="w-full rounded-xl border border-white/15 bg-[#061326] py-3 pr-4 pl-10 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-blue-100"
            >
              {mode === "master" ? "Chave mestra (.env)" : "Senha"}
            </label>
            <div className="relative mt-1.5">
              {mode === "master" ? (
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#f5a623]" />
              ) : (
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-200/50" />
              )}
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus={mode === "master"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "master"
                    ? "Digite a chave mestra"
                    : "Digite sua senha"
                }
                className="w-full rounded-xl border border-white/15 bg-[#061326] py-3 pr-4 pl-10 text-sm text-white placeholder:text-blue-200/35 focus:border-[#f5a623] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !configured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d97f12] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#ea8f1f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar no sistema"
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-200/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao site público
          </Link>
        </div>
      </div>
    </div>
  );
}
