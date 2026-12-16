import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getAdminUserById } from "./db";
import type { AdminRole, AdminSessionUser } from "./types";

export const ADMIN_COOKIE_NAME = "spaulo_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return secret;
}

function getMasterPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  return password;
}

export function isSessionSecretConfigured(): boolean {
  return getSessionSecret() !== null;
}

export function isMasterKeyConfigured(): boolean {
  return getSessionSecret() !== null && getMasterPassword() !== null;
}

export function isAdminConfigured(): boolean {
  return getSessionSecret() !== null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = crypto.createHash("sha256").update(a).digest();
  const bufB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyMasterPassword(candidate: string): {
  ok: boolean;
  configured: boolean;
} {
  const password = getMasterPassword();
  const secret = getSessionSecret();
  if (!password || !secret) return { ok: false, configured: false };
  return { ok: safeEqualStrings(candidate, password), configured: true };
}

interface SessionPayload {
  uid: string;
  name: string;
  email: string;
  role: AdminRole;
  isEnvMaster?: boolean;
  exp: number;
  nonce: string;
}

export function createSessionToken(user: AdminSessionUser): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("base64url");
  const payloadObj: SessionPayload = {
    uid: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEnvMaster: user.isEnvMaster,
    exp,
    nonce,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export function parseAndVerifySessionToken(
  token: string | undefined,
): AdminSessionUser | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expected = signPayload(payload, secret);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<SessionPayload> & { sub?: string };

    if (typeof decoded.exp !== "number") return null;
    if (decoded.exp <= Math.floor(Date.now() / 1000)) return null;

    // Backwards-compatible legacy master cookie
    if (decoded.sub === "admin" && !decoded.uid) {
      return {
        id: "env-master",
        name: "Proprietário (Chave Mestra)",
        email: "master@sistema.local",
        role: "owner",
        isEnvMaster: true,
      };
    }

    if (
      !decoded.uid ||
      !decoded.name ||
      !decoded.email ||
      (decoded.role !== "owner" &&
        decoded.role !== "admin" &&
        decoded.role !== "editor")
    ) {
      return null;
    }

    return {
      id: decoded.uid,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      isEnvMaster: Boolean(decoded.isEnvMaster),
    };
  } catch {
    return null;
  }
}

/**
 * Resolves the active admin session and verifies against `admin_users`
 * that database-backed accounts are still active and reflects latest role/name.
 */
export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  const parsed = parseAndVerifySessionToken(token);
  if (!parsed) return null;

  if (parsed.isEnvMaster || parsed.id === "env-master") {
    return parsed;
  }

  const dbUser = await getAdminUserById(parsed.id);
  if (!dbUser || !dbUser.active) {
    return null;
  }

  return {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    isEnvMaster: false,
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export function canDeleteRecords(role: AdminRole): boolean {
  return role === "owner" || role === "admin";
}

export function canManageUsersAndAudit(role: AdminRole): boolean {
  return role === "owner";
}

export function isSecureRequest(request?: Request): boolean {
  if (!request) return process.env.NODE_ENV === "production";
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0]?.trim() === "https";
  return request.url.startsWith("https://");
}

export function getSessionCookieOptions(request?: Request) {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
