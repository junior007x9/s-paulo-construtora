import { NextResponse } from "next/server";
import { ensureDb, getDatabaseMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await ensureDb();
    const projects = await db.execute(`SELECT COUNT(*) AS count FROM projects`);
    return NextResponse.json({
      ok: true,
      database: getDatabaseMode(),
      projectsCount: Number(projects.rows[0]?.count ?? 0),
    });
  } catch (error) {
    console.error("GET /api/health error:", error);
    return NextResponse.json(
      {
        ok: false,
        database: getDatabaseMode(),
        error: error instanceof Error ? error.message : "Database unavailable",
      },
      { status: 500 },
    );
  }
}
