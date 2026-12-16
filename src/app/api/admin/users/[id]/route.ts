import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import {
  canManageUsersAndAudit,
  getAdminSession,
  hashPassword,
} from "@/lib/auth";
import { countActiveOwners, ensureDb, getAdminUserById } from "@/lib/db";
import { adminUserUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!canManageUsersAndAudit(session.role)) {
    return NextResponse.json(
      { error: "Apenas o proprietário pode editar usuários." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json(
      { error: first || "Dados inválidos." },
      { status: 400 },
    );
  }

  const { id } = await context.params;
  const current = await getAdminUserById(id);
  if (!current) {
    return NextResponse.json(
      { error: "Usuário não encontrado." },
      { status: 404 },
    );
  }

  const patch = parsed.data;
  const nextRole = patch.role ?? current.role;
  const nextActive = patch.active ?? current.active;

  // Guard against removing the last active owner when not using env master
  if (
    current.role === "owner" &&
    current.active &&
    (nextRole !== "owner" || !nextActive)
  ) {
    const activeOwners = await countActiveOwners();
    if (activeOwners <= 1 && !session.isEnvMaster) {
      return NextResponse.json(
        {
          error:
            "Não é possível desativar ou rebaixar o único Proprietário ativo.",
        },
        { status: 400 },
      );
    }
  }

  const db = await ensureDb();
  const now = new Date().toISOString();
  const nextName = patch.name ?? current.name;
  const nextHash = patch.password
    ? hashPassword(patch.password)
    : current.password_hash;

  await db.execute({
    sql: `
      UPDATE admin_users
      SET name = ?, role = ?, active = ?, password_hash = ?, updated_at = ?
      WHERE id = ?
    `,
    args: [nextName, nextRole, nextActive ? 1 : 0, nextHash, now, id],
  });

  const updated = await getAdminUserById(id);
  const safeUser = updated
    ? {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        active: updated.active,
        created_by: updated.created_by,
        last_login_at: updated.last_login_at,
        created_at: updated.created_at,
        updated_at: updated.updated_at,
      }
    : null;

  let action = "user.update";
  if (patch.password && !patch.name && patch.role === undefined && patch.active === undefined) {
    action = "user.password_reset";
  } else if (patch.active === false && current.active) {
    action = "user.deactivate";
  } else if (patch.active === true && !current.active) {
    action = "user.reactivate";
  }

  await recordAuditLog({
    actor: session,
    action,
    entityType: "user",
    entityId: id,
    entityLabel: `${nextName} (${current.email})`,
    before: {
      name: current.name,
      role: current.role,
      active: current.active,
    },
    after: {
      name: nextName,
      role: nextRole,
      active: nextActive,
      ...(patch.password ? { passwordReset: true } : {}),
    },
    request,
  });

  revalidatePath("/admin");
  return NextResponse.json({ user: safeUser });
}
