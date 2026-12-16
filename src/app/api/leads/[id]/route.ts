import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import { canDeleteRecords, getAdminSession } from "@/lib/auth";
import { ensureDb, rowToLead } from "@/lib/db";
import { leadUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos." },
      { status: 400 },
    );
  }

  try {
    const { id } = await context.params;
    const db = await ensureDb();
    const existing = await db.execute({
      sql: `SELECT * FROM leads WHERE id = ? LIMIT 1`,
      args: [id],
    });
    if (!existing.rows[0]) {
      return NextResponse.json(
        { error: "Orçamento não encontrado." },
        { status: 404 },
      );
    }

    const current = rowToLead(existing.rows[0]);
    const now = new Date().toISOString();

    await db.execute({
      sql: `UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?`,
      args: [
        parsed.data.status ?? current.status,
        parsed.data.notes ?? current.notes,
        now,
        id,
      ],
    });

    const refreshed = await db.execute({
      sql: `SELECT * FROM leads WHERE id = ? LIMIT 1`,
      args: [id],
    });

    const updatedLead = rowToLead(refreshed.rows[0]);

    await recordAuditLog({
      actor: session,
      action: "lead.update",
      entityType: "lead",
      entityId: id,
      entityLabel: `${current.protocol} (${current.name})`,
      before: { status: current.status, notes: current.notes },
      after: { status: updatedLead.status, notes: updatedLead.notes },
      request,
    });

    revalidatePath("/admin");

    return NextResponse.json({ lead: updatedLead });
  } catch (error) {
    console.error("PATCH /api/leads/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar orçamento." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!canDeleteRecords(session.role)) {
    return NextResponse.json(
      { error: "Seu perfil (Editor) não permite excluir orçamentos." },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const db = await ensureDb();
    const existing = await db.execute({
      sql: `SELECT * FROM leads WHERE id = ? LIMIT 1`,
      args: [id],
    });
    const current = existing.rows[0] ? rowToLead(existing.rows[0]) : null;
    await db.execute({ sql: `DELETE FROM leads WHERE id = ?`, args: [id] });

    if (current) {
      await recordAuditLog({
        actor: session,
        action: "lead.delete",
        entityType: "lead",
        entityId: id,
        entityLabel: `${current.protocol} (${current.name})`,
        before: current,
        request,
      });
    }

    revalidatePath("/admin");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/leads/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao excluir orçamento." },
      { status: 500 },
    );
  }
}
