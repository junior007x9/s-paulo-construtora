import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import {
  canManageUsersAndAudit,
  getAdminSession,
  hashPassword,
} from "@/lib/auth";
import {
  ensureDb,
  getAdminUserByEmail,
  getAdminUserById,
  listAdminUsers,
} from "@/lib/db";
import { adminUserCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!canManageUsersAndAudit(session.role)) {
    return NextResponse.json(
      { error: "Apenas o proprietário pode gerenciar usuários." },
      { status: 403 },
    );
  }

  const users = await listAdminUsers();
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!canManageUsersAndAudit(session.role)) {
    return NextResponse.json(
      { error: "Apenas o proprietário pode cadastrar usuários." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: first || "Dados inválidos.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const existing = await getAdminUserByEmail(data.email);
  if (existing) {
    return NextResponse.json(
      { error: "Já existe um usuário cadastrado com este e-mail." },
      { status: 409 },
    );
  }

  const db = await ensureDb();
  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const passwordHash = hashPassword(data.password);

  await db.execute({
    sql: `
      INSERT INTO admin_users (
        id, name, email, role, password_hash, active, created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?)
    `,
    args: [
      id,
      data.name,
      data.email,
      data.role,
      passwordHash,
      session.email,
      now,
      now,
    ],
  });

  const created = await getAdminUserById(id);
  const safeUser = created
    ? {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        active: created.active,
        created_by: created.created_by,
        last_login_at: created.last_login_at,
        created_at: created.created_at,
        updated_at: created.updated_at,
      }
    : null;

  await recordAuditLog({
    actor: session,
    action: "user.create",
    entityType: "user",
    entityId: id,
    entityLabel: `${data.name} (${data.email})`,
    after: { name: data.name, email: data.email, role: data.role, active: true },
    request,
  });

  revalidatePath("/admin");

  return NextResponse.json({ user: safeUser }, { status: 201 });
}
