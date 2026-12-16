import { NextResponse } from "next/server";
import {
  getAdminSession,
  isAdminConfigured,
  isMasterKeyConfigured,
} from "@/lib/auth";
import { countActiveUsers } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const [user, activeUsers] = await Promise.all([
    getAdminSession(),
    countActiveUsers().catch(() => 0),
  ]);
  return NextResponse.json({
    authenticated: user !== null,
    user,
    configured: isAdminConfigured(),
    masterConfigured: isMasterKeyConfigured(),
    hasUsers: activeUsers > 0,
  });
}
