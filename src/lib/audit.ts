import crypto from "node:crypto";
import { ensureDb, getDbClient } from "./db";
import type { AuditEntityType, AuditLogEntry, AdminRole } from "./types";

export interface AuditActor {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

export interface RecordAuditParams {
  actor: AuditActor;
  action: string;
  entityType: AuditEntityType;
  entityId?: string | null;
  entityLabel?: string | null;
  before?: unknown;
  after?: unknown;
  request?: Request;
}

export function extractRequestMeta(request?: Request): {
  ip: string;
  userAgent: string;
} {
  if (!request) return { ip: "sistema", userAgent: "server" };
  const xff = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip =
    xff?.split(",")[0]?.trim() ||
    realIp?.trim() ||
    "127.0.0.1";
  const userAgent = (request.headers.get("user-agent") || "desconhecido").slice(
    0,
    240,
  );
  return { ip, userAgent };
}

function safeJsonString(value: unknown): string {
  if (value === undefined || value === null) return "";
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
}

export function computeAuditEntryHash(fields: {
  prevHash: string;
  seq: number;
  createdAt: string;
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  entityLabel: string;
  beforeJson: string;
  afterJson: string;
  ipAddress: string;
}): string {
  const canonical = [
    fields.prevHash,
    String(fields.seq),
    fields.createdAt,
    fields.actorId,
    fields.actorEmail,
    fields.actorRole,
    fields.action,
    fields.entityType,
    fields.entityId,
    fields.entityLabel,
    fields.beforeJson,
    fields.afterJson,
    fields.ipAddress,
  ].join("|");

  return crypto.createHash("sha256").update(canonical).digest("hex");
}

/**
 * Appends an immutable, SHA-256 hash-chained audit record into `audit_logs`.
 * Never throws into caller flows if logging encounters a transient collision; retries once on seq conflict.
 */
export async function recordAuditLog(params: RecordAuditParams): Promise<void> {
  const { ip, userAgent } = extractRequestMeta(params.request);
  const beforeJson = safeJsonString(params.before);
  const afterJson = safeJsonString(params.after);
  const entityId = params.entityId ?? "";
  const entityLabel = params.entityLabel ?? "";

  const db = await ensureDb();

  for (let attempt = 0; attempt < 3; attempt++) {
    const last = await db.execute(
      `SELECT seq, entry_hash FROM audit_logs ORDER BY seq DESC LIMIT 1`,
    );
    const prevSeq = last.rows[0] ? Number(last.rows[0].seq) : 0;
    const prevHash = last.rows[0]
      ? String(last.rows[0].entry_hash)
      : "GENESIS";
    const seq = prevSeq + 1;
    const id = `aud-${crypto.randomUUID().slice(0, 10)}`;
    const createdAt = new Date().toISOString();

    const entryHash = computeAuditEntryHash({
      prevHash,
      seq,
      createdAt,
      actorId: params.actor.id,
      actorEmail: params.actor.email,
      actorRole: params.actor.role,
      action: params.action,
      entityType: params.entityType,
      entityId,
      entityLabel,
      beforeJson,
      afterJson,
      ipAddress: ip,
    });

    try {
      await db.execute({
        sql: `
          INSERT INTO audit_logs (
            id, seq, created_at, actor_id, actor_name, actor_email, actor_role,
            action, entity_type, entity_id, entity_label,
            before_json, after_json, ip_address, user_agent,
            prev_hash, entry_hash
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          id,
          seq,
          createdAt,
          params.actor.id,
          params.actor.name,
          params.actor.email,
          params.actor.role,
          params.action,
          params.entityType,
          entityId,
          entityLabel,
          beforeJson,
          afterJson,
          ip,
          userAgent,
          prevHash,
          entryHash,
        ],
      });
      return;
    } catch (err) {
      if (attempt === 2) {
        console.error("Failed to record audit log:", err);
      }
    }
  }
}

export interface AuditIntegrityReport {
  valid: boolean;
  totalChecked: number;
  brokenAtSeq: number | null;
  reason: string | null;
  latestHash: string | null;
}

export async function verifyAuditChain(): Promise<AuditIntegrityReport> {
  await ensureDb();
  const db = getDbClient();
  const res = await db.execute(
    `SELECT * FROM audit_logs ORDER BY seq ASC`,
  );

  let expectedPrevHash = "GENESIS";
  let expectedSeq = 1;
  let latestHash: string | null = null;

  for (const row of res.rows) {
    const seq = Number(row.seq);
    const prevHash = String(row.prev_hash);
    const storedHash = String(row.entry_hash);

    if (seq !== expectedSeq) {
      return {
        valid: false,
        totalChecked: res.rows.length,
        brokenAtSeq: seq,
        reason: `Sequência interrompida: esperado #${expectedSeq}, encontrado #${seq} (possível exclusão de registro).`,
        latestHash,
      };
    }

    if (prevHash !== expectedPrevHash) {
      return {
        valid: false,
        totalChecked: res.rows.length,
        brokenAtSeq: seq,
        reason: `Encadeamento quebrado no registro #${seq} (prev_hash divergente).`,
        latestHash,
      };
    }

    const recomputed = computeAuditEntryHash({
      prevHash,
      seq,
      createdAt: String(row.created_at),
      actorId: String(row.actor_id),
      actorEmail: String(row.actor_email),
      actorRole: String(row.actor_role),
      action: String(row.action),
      entityType: String(row.entity_type),
      entityId: String(row.entity_id ?? ""),
      entityLabel: String(row.entity_label ?? ""),
      beforeJson: String(row.before_json ?? ""),
      afterJson: String(row.after_json ?? ""),
      ipAddress: String(row.ip_address ?? ""),
    });

    if (recomputed !== storedHash) {
      return {
        valid: false,
        totalChecked: res.rows.length,
        brokenAtSeq: seq,
        reason: `Hash SHA-256 inválido no registro #${seq} (conteúdo modificado após gravação).`,
        latestHash,
      };
    }

    expectedPrevHash = storedHash;
    latestHash = storedHash;
    expectedSeq += 1;
  }

  return {
    valid: true,
    totalChecked: res.rows.length,
    brokenAtSeq: null,
    reason: null,
    latestHash,
  };
}

export function sanitizeAuditEntryForExport(entry: AuditLogEntry) {
  return {
    seq: entry.seq,
    created_at: entry.created_at,
    actor_name: entry.actor_name,
    actor_email: entry.actor_email,
    actor_role: entry.actor_role,
    action: entry.action,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    entity_label: entry.entity_label,
    ip_address: entry.ip_address,
    user_agent: entry.user_agent,
    before: entry.before_json ? JSON.parse(entry.before_json) : null,
    after: entry.after_json ? JSON.parse(entry.after_json) : null,
    prev_hash: entry.prev_hash,
    entry_hash: entry.entry_hash,
  };
}
