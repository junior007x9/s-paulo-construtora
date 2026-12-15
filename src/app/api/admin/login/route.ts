import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyAdminPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Informe a senha." }, { status: 400 });
  }

  const check = verifyAdminPassword(parsed.data.password);
  if (!check.configured) {
    return NextResponse.json(
      {
        error:
          "Painel não configurado: defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET (mín. 16 caracteres) nas variáveis de ambiente.",
      },
      { status: 503 },
    );
  }

  if (!check.ok) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Não foi possível criar a sessão." },
      { status: 500 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({ ...getSessionCookieOptions(request), value: token });
  return response;
}
