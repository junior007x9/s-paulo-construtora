import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureDb, rowToLead } from "@/lib/db";
import { leadUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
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

    revalidatePath("/admin");

    return NextResponse.json({ lead: rowToLead(refreshed.rows[0]) });
  } catch (error) {
    console.error("PATCH /api/leads/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar orçamento." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const db = await ensureDb();
    await db.execute({ sql: `DELETE FROM leads WHERE id = ?`, args: [id] });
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
