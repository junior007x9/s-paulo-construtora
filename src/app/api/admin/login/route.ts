import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import {
  createSessionToken,
  getSessionCookieOptions,
  isSessionSecretConfigured,
  verifyMasterPassword,
  verifyPasswordHash,
} from "@/lib/auth";
import { ensureDb, getAdminUserByEmail } from "@/lib/db";
import type { AdminSessionUser } from "@/lib/types";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const loginAttempts = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 15;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (loginAttempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_ATTEMPTS) {
    loginAttempts.set(ip, list);
    return true;
  }
  list.push(now);
  loginAttempts.set(ip, list);
  return false;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Muitas tentativas de acesso. Aguarde 1 minuto e tente novamente." },
      { status: 429 },
    );
  }

  if (!isSessionSecretConfigured()) {
    return NextResponse.json(
      {
        error:
          "Painel não configurado: defina ADMIN_SESSION_SECRET (mín. 16 caracteres) nas variáveis de ambiente.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Informe as credenciais corretamente." },
      { status: 400 },
    );
  }

  const { email, password, mode } = parsed.data;
  const effectiveMode =
    mode === "master" || !email || email.trim() === "" ? "master" : "user";

  if (effectiveMode === "master") {
    const check = verifyMasterPassword(password);
    if (!check.configured) {
      return NextResponse.json(
        {
          error:
            "Chave mestra não configurada. Entre com seu e-mail e senha de usuário.",
        },
        { status: 503 },
      );
    }

    const masterActor: AdminSessionUser = {
      id: "env-master",
      name: "Proprietário (Chave Mestra)",
      email: "master@sistema.local",
      role: "owner",
      isEnvMaster: true,
    };

    if (!check.ok) {
      await recordAuditLog({
        actor: masterActor,
        action: "auth.login.failed",
        entityType: "auth",
        entityLabel: "Chave Mestra (.env)",
        after: { reason: "invalid_master_password" },
        request,
      });
      return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
    }

    const token = createSessionToken(masterActor);
    if (!token) {
      return NextResponse.json(
        { error: "Não foi possível criar a sessão." },
        { status: 500 },
      );
    }

    await recordAuditLog({
      actor: masterActor,
      action: "auth.login.success",
      entityType: "auth",
      entityLabel: "Chave Mestra (.env)",
      after: { mode: "master" },
      request,
    });

    const response = NextResponse.json({ ok: true, user: masterActor });
    response.cookies.set({ ...getSessionCookieOptions(request), value: token });
    return response;
  }

  // Individual user email + password login
  const normalizedEmail = (email ?? "").trim().toLowerCase();
  const user = await getAdminUserByEmail(normalizedEmail);

  if (!user || !verifyPasswordHash(password, user.password_hash)) {
    await recordAuditLog({
      actor: {
        id: user?.id ?? "unknown",
        name: user?.name ?? "Desconhecido",
        email: normalizedEmail,
        role: user?.role ?? "editor",
      },
      action: "auth.login.failed",
      entityType: "auth",
      entityId: user?.id ?? "",
      entityLabel: normalizedEmail,
      after: { reason: user ? "invalid_password" : "unknown_email" },
      request,
    });
    return NextResponse.json(
      { error: "E-mail ou senha incorretos." },
      { status: 401 },
    );
  }

  if (!user.active) {
    await recordAuditLog({
      actor: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      action: "auth.login.failed",
      entityType: "auth",
      entityId: user.id,
      entityLabel: user.email,
      after: { reason: "account_deactivated" },
      request,
    });
    return NextResponse.json(
      { error: "Este acesso foi desativado pelo proprietário." },
      { status: 403 },
    );
  }

  const db = await ensureDb();
  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?`,
    args: [now, now, user.id],
  });

  const sessionUser: AdminSessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEnvMaster: false,
  };

  const token = createSessionToken(sessionUser);
  if (!token) {
    return NextResponse.json(
      { error: "Não foi possível criar a sessão." },
      { status: 500 },
    );
  }

  await recordAuditLog({
    actor: sessionUser,
    action: "auth.login.success",
    entityType: "auth",
    entityId: user.id,
    entityLabel: `${user.name} (${user.email})`,
    after: { mode: "user", role: user.role },
    request,
  });

  const response = NextResponse.json({ ok: true, user: sessionUser });
  response.cookies.set({ ...getSessionCookieOptions(request), value: token });
  return response;
}
