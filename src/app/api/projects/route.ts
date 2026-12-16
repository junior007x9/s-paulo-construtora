import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAuditLog } from "@/lib/audit";
import { getAdminSession } from "@/lib/auth";
import { ensureDb, getProjectById, listProjects } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { projectInputSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const projects = await listProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar projetos." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = projectInputSchema.safeParse(body);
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
    const data = parsed.data;
    const db = await ensureDb();
    const id = `proj-${crypto.randomUUID().slice(0, 8)}`;
    const baseSlug = slugify(data.title) || id;
    const existing = await db.execute({
      sql: `SELECT id FROM projects WHERE slug = ? LIMIT 1`,
      args: [baseSlug],
    });
    const slug = existing.rows.length > 0 ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    const now = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO projects (
          id, slug, title, subtitle, category, tier, status, location,
          area_m2, bedrooms, suites, bathrooms, parking, floors,
          has_pool, has_double_height, financing_eligible, image_url,
          is_illustrative, model_3d, description, highlights_json,
          featured, display_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        slug,
        data.title,
        data.subtitle,
        data.category,
        data.tier,
        data.status,
        data.location,
        data.area_m2,
        data.bedrooms,
        data.suites,
        data.bathrooms,
        data.parking,
        data.floors,
        data.has_pool ? 1 : 0,
        data.has_double_height ? 1 : 0,
        data.financing_eligible ? 1 : 0,
        data.image_url,
        data.is_illustrative ? 1 : 0,
        data.model_3d,
        data.description,
        JSON.stringify(data.highlights),
        data.featured ? 1 : 0,
        data.display_order,
        now,
        now,
      ],
    });

    const created = await getProjectById(id);

    await recordAuditLog({
      actor: session,
      action: "project.create",
      entityType: "project",
      entityId: id,
      entityLabel: data.title,
      after: created,
      request,
    });

    revalidatePath("/");
    revalidatePath(`/projetos/${slug}`);
    revalidatePath("/admin");

    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Erro ao criar projeto." },
      { status: 500 },
    );
  }
}
