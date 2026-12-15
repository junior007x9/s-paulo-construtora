import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#061326] bg-blueprint-grid px-6 text-center text-white">
      <BrandLogo variant="light" layout="stacked" />
      <p className="mt-8 font-mono text-xs font-semibold tracking-[0.24em] text-[#f5a623] uppercase">
        Erro 404
      </p>
      <h1 className="mt-2 font-display text-5xl font-extrabold uppercase">
        Página não encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm text-blue-100/75">
        O projeto ou endereço acessado não existe ou foi removido do portfólio.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#d97f12] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#ea8f1f]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao início
      </Link>
    </div>
  );
}
