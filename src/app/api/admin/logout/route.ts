import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  isSecureRequest,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (session) {
    await recordAuditLog({
      actor: session,
      action: "auth.logout",
      entityType: "auth",
      entityId: session.id,
      entityLabel: `${session.name} (${session.email})`,
      request,
    });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
