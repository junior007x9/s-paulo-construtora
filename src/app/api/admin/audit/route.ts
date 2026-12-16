import { NextResponse } from "next/server";
import { sanitizeAuditEntryForExport, verifyAuditChain } from "@/lib/audit";
import { canManageUsersAndAudit, getAdminSession } from "@/lib/auth";
import { listAuditLogs } from "@/lib/db";

export const dynamic = "force-dynamic";

function csvEscape(val: string | number | null | undefined): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (!canManageUsersAndAudit(session.role)) {
    return NextResponse.json(
      { error: "Apenas o proprietário pode consultar a auditoria." },
      { status: 403 },
    );
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format");
  const limitParam = Number(url.searchParams.get("limit") || "300");
  const limit = Number.isFinite(limitParam) ? limitParam : 300;

  const [logs, integrity] = await Promise.all([
    listAuditLogs(limit),
    verifyAuditChain(),
  ]);

  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

  if (format === "csv") {
    const header = [
      "seq",
      "data_utc",
      "usuario",
      "email",
      "perfil",
      "acao",
      "entidade",
      "id_entidade",
      "referencia",
      "ip",
      "user_agent",
      "antes",
      "depois",
      "hash_anterior",
      "hash_sha256",
    ].join(",");

    const rows = logs.map((l) =>
      [
        l.seq,
        l.created_at,
        l.actor_name,
        l.actor_email,
        l.actor_role,
        l.action,
        l.entity_type,
        l.entity_id,
        l.entity_label,
        l.ip_address,
        l.user_agent,
        l.before_json,
        l.after_json,
        l.prev_hash,
        l.entry_hash,
      ]
        .map(csvEscape)
        .join(","),
    );

    const csv = "\uFEFF" + [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="auditoria-spaulo-${stamp}.csv"`,
      },
    });
  }

  if (format === "json") {
    const report = {
      generatedAt: new Date().toISOString(),
      exportedBy: {
        name: session.name,
        email: session.email,
        role: session.role,
      },
      integrity,
      entries: logs.map(sanitizeAuditEntryForExport),
    };
    return new NextResponse(JSON.stringify(report, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="auditoria-spaulo-${stamp}.json"`,
      },
    });
  }

  return NextResponse.json({ logs, integrity });
}
