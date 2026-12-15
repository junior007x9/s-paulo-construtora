import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { COMPANY } from "@/lib/company";
import { ensureDb, listLeads } from "@/lib/db";
import { LAND_LABELS, SERVICE_LABELS, STANDARD_LABELS } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/utils";
import { leadCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const recentSubmissions = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (recentSubmissions.get(ip) ?? []).filter(
    (t) => now - t < WINDOW_MS,
  );
  if (list.length >= MAX_PER_WINDOW) {
    recentSubmissions.set(ip, list);
    return true;
  }
  list.push(now);
  recentSubmissions.set(ip, list);
  return false;
}

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (error) {
    console.error("GET /api/leads error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar orçamentos." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Muitas solicitações seguidas. Aguarde um minuto e tente novamente." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = leadCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Revise os campos destacados.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, protocol: "SP-IGNORED" },
      { status: 201 },
    );
  }

  try {
    const db = await ensureDb();
    const id = `lead-${crypto.randomUUID().slice(0, 10)}`;
    const code = crypto.randomInt(10000, 99999);
    const protocol = `SP-${new Date().getFullYear()}-${code}`;
    const now = new Date().toISOString();

    await db.execute({
      sql: `
        INSERT INTO leads (
          id, protocol, name, phone, email, city, service_type, has_land,
          estimated_area_m2, standard, budget_range, message, source,
          status, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'novo', '', ?, ?)
      `,
      args: [
        id,
        protocol,
        data.name,
        data.phone,
        data.email ?? "",
        data.city,
        data.service_type,
        data.has_land,
        data.estimated_area_m2 ?? null,
        data.standard,
        data.budget_range ?? "",
        data.message ?? "",
        data.source,
        now,
        now,
      ],
    });

    const summaryLines = [
      `Olá! Acabei de enviar uma solicitação de orçamento pelo site da ${COMPANY.name}.`,
      `• Protocolo: ${protocol}`,
      `• Nome: ${data.name}`,
      `• Serviço: ${SERVICE_LABELS[data.service_type]}`,
      `• Terreno: ${LAND_LABELS[data.has_land]}`,
      data.estimated_area_m2 ? `• Área estimada: ${data.estimated_area_m2} m²` : null,
      `• Padrão: ${STANDARD_LABELS[data.standard]}`,
      data.budget_range ? `• Faixa: ${data.budget_range}` : null,
      data.city ? `• Cidade/Bairro: ${data.city}` : null,
      data.message ? `• Observações: ${data.message}` : null,
    ].filter(Boolean);

    const whatsappUrl = buildWhatsAppUrl(
      COMPANY.phoneDigits,
      summaryLines.join("\n"),
    );

    revalidatePath("/admin");

    return NextResponse.json(
      { ok: true, id, protocol, whatsappUrl },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json(
      { error: "Não foi possível registrar seu orçamento agora. Tente pelo WhatsApp." },
      { status: 500 },
    );
  }
}
