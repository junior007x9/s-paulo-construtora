"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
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
        body: JSON.stringify({ password }),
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
            Gestão de projetos, obras e orçamentos (Turso)
          </p>
        </div>

        {!configured ? (
          <div className="mt-6 rounded-xl border border-amber-400/40 bg-amber-500/15 p-4 text-xs leading-relaxed text-amber-100">
            <strong>Configuração pendente:</strong> defina{" "}
            <code className="font-mono">ADMIN_PASSWORD</code> e{" "}
            <code className="font-mono">ADMIN_SESSION_SECRET</code> (mín. 16
            caracteres) em <code className="font-mono">.env.local</code> ou
            nas variáveis de ambiente da Vercel.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-blue-100"
            >
              Senha de acesso
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-200/50" />
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha do painel"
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
