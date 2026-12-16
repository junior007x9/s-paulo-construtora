import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import { canDeleteRecords, getAdminSession } from "@/lib/auth";
import { ensureDb, getProjectById } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { projectUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const project = await getProjectById(id);
    if (!project) {
      return NextResponse.json(
        { error: "Projeto não encontrado." },
        { status: 404 },
      );
    }
    return NextResponse.json({ project });
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao buscar projeto." },
      { status: 500 },
    );
  }
}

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

  const parsed = projectUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados inválidos.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { id } = await context.params;
    const current = await getProjectById(id);
    if (!current) {
      return NextResponse.json(
        { error: "Projeto não encontrado." },
        { status: 404 },
      );
    }

    const patch = parsed.data;
    const db = await ensureDb();
    const nextTitle = patch.title ?? current.title;
    let nextSlug = current.slug;

    if (patch.title && patch.title !== current.title) {
      const candidate = slugify(patch.title) || current.slug;
      const collision = await db.execute({
        sql: `SELECT id FROM projects WHERE slug = ? AND id != ? LIMIT 1`,
        args: [candidate, id],
      });
      nextSlug =
        collision.rows.length > 0 ? `${candidate}-${id.slice(-4)}` : candidate;
    }

    const now = new Date().toISOString();

    await db.execute({
      sql: `
        UPDATE projects SET
          slug = ?,
          title = ?,
          subtitle = ?,
          category = ?,
          tier = ?,
          status = ?,
          location = ?,
          area_m2 = ?,
          bedrooms = ?,
          suites = ?,
          bathrooms = ?,
          parking = ?,
          floors = ?,
          has_pool = ?,
          has_double_height = ?,
          financing_eligible = ?,
          image_url = ?,
          is_illustrative = ?,
          model_3d = ?,
          description = ?,
          highlights_json = ?,
          featured = ?,
          display_order = ?,
          updated_at = ?
        WHERE id = ?
      `,
      args: [
        nextSlug,
        nextTitle,
        patch.subtitle ?? current.subtitle,
        patch.category ?? current.category,
        patch.tier ?? current.tier,
        patch.status ?? current.status,
        patch.location ?? current.location,
        patch.area_m2 ?? current.area_m2,
        patch.bedrooms ?? current.bedrooms,
        patch.suites ?? current.suites,
        patch.bathrooms ?? current.bathrooms,
        patch.parking ?? current.parking,
        patch.floors ?? current.floors,
        (patch.has_pool ?? current.has_pool) ? 1 : 0,
        (patch.has_double_height ?? current.has_double_height) ? 1 : 0,
        (patch.financing_eligible ?? current.financing_eligible) ? 1 : 0,
        patch.image_url ?? current.image_url,
        (patch.is_illustrative ?? current.is_illustrative) ? 1 : 0,
        patch.model_3d ?? current.model_3d,
        patch.description ?? current.description,
        JSON.stringify(patch.highlights ?? current.highlights),
        (patch.featured ?? current.featured) ? 1 : 0,
        patch.display_order ?? current.display_order,
        now,
        id,
      ],
    });

    const updated = await getProjectById(id);

    await recordAuditLog({
      actor: session,
      action: "project.update",
      entityType: "project",
      entityId: id,
      entityLabel: updated?.title ?? current.title,
      before: current,
      after: updated,
      request,
    });

    revalidatePath("/");
    revalidatePath(`/projetos/${current.slug}`);
    revalidatePath(`/projetos/${nextSlug}`);
    revalidatePath("/admin");

    return NextResponse.json({ project: updated });
  } catch (error) {
    console.error("PATCH /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar projeto." },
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
      { error: "Seu perfil (Editor) não permite excluir projetos." },
      { status: 403 },
    );
  }

  try {
    const { id } = await context.params;
    const current = await getProjectById(id);
    if (!current) {
      return NextResponse.json(
        { error: "Projeto não encontrado." },
        { status: 404 },
      );
    }

    const db = await ensureDb();
    await db.execute({ sql: `DELETE FROM projects WHERE id = ?`, args: [id] });

    await recordAuditLog({
      actor: session,
      action: "project.delete",
      entityType: "project",
      entityId: id,
      entityLabel: current.title,
      before: current,
      request,
    });

    revalidatePath("/");
    revalidatePath(`/projetos/${current.slug}`);
    revalidatePath("/admin");

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { error: "Erro ao remover projeto." },
      { status: 500 },
    );
  }
}
