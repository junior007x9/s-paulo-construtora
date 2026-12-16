import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import {
  getAdminSession,
  hashPassword,
  verifyPasswordHash,
} from "@/lib/auth";
import { ensureDb, getAdminUserById } from "@/lib/db";
import { changeOwnPasswordSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  if (session.isEnvMaster) {
    return NextResponse.json(
      {
        error:
          "Você está usando a Chave Mestra (.env). Crie sua conta pessoal na aba Usuários para gerenciar sua senha pelo painel.",
      },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = changeOwnPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: first || "Dados inválidos." },
      { status: 400 },
    );
  }

  const dbUser = await getAdminUserById(session.id);
  if (!dbUser || !dbUser.active) {
    return NextResponse.json({ error: "Conta não encontrada." }, { status: 404 });
  }

  if (!verifyPasswordHash(parsed.data.currentPassword, dbUser.password_hash)) {
    return NextResponse.json(
      { error: "Senha atual incorreta." },
      { status: 401 },
    );
  }

  const db = await ensureDb();
  const now = new Date().toISOString();
  const nextHash = hashPassword(parsed.data.newPassword);

  await db.execute({
    sql: `UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?`,
    args: [nextHash, now, dbUser.id],
  });

  await recordAuditLog({
    actor: session,
    action: "auth.password.changed",
    entityType: "user",
    entityId: dbUser.id,
    entityLabel: `${dbUser.name} (${dbUser.email})`,
    after: { passwordChanged: true },
    request,
  });

  return NextResponse.json({ ok: true });
}
