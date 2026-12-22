import { createClient, type Client, type Row } from "@libsql/client";
import type {
  AdminRole,
  AdminUser,
  AuditEntityType,
  AuditLogEntry,
  Lead,
  LeadStatus,
  LandStatus,
  Model3DId,
  Project,
  ProjectCategory,
  ProjectStatus,
  ProjectTier,
  ServiceType,
  StandardChoice,
} from "./types";
import { INITIAL_PROJECTS } from "./seed-data";

const globalForDb = globalThis as unknown as {
  __spauloLibsqlClient?: Client;
  __spauloDbInitPromise?: Promise<void>;
};

export function getDatabaseMode(): {
  mode: "turso-remote" | "sqlite-local";
  label: string;
} {
  const url = process.env.TURSO_DATABASE_URL?.trim() || "file:local.db";
  if (url.startsWith("libsql://") || url.startsWith("https://")) {
    return { mode: "turso-remote", label: "Turso Remoto" };
  }
  return { mode: "sqlite-local", label: "SQLite Local (file:local.db)" };
}

export function getDbClient(): Client {
  if (globalForDb.__spauloLibsqlClient) {
    return globalForDb.__spauloLibsqlClient;
  }

  const envUrl = process.env.TURSO_DATABASE_URL?.trim();
  const isVercelProd =
    process.env.VERCEL === "1" && process.env.NODE_ENV === "production";

  if (!envUrl && isVercelProd) {
    throw new Error(
      "TURSO_DATABASE_URL não configurada na Vercel. Defina TURSO_DATABASE_URL e TURSO_AUTH_TOKEN nas variáveis de ambiente do projeto.",
    );
  }

  const url = envUrl || "file:local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

  const client = createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });

  globalForDb.__spauloLibsqlClient = client;
  return client;
}

async function runSchemaAndSeed(): Promise<void> {
  const db = getDbClient();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      tier TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT NOT NULL,
      area_m2 INTEGER NOT NULL,
      bedrooms INTEGER NOT NULL DEFAULT 0,
      suites INTEGER NOT NULL DEFAULT 0,
      bathrooms INTEGER NOT NULL DEFAULT 0,
      parking INTEGER NOT NULL DEFAULT 0,
      floors INTEGER NOT NULL DEFAULT 1,
      has_pool INTEGER NOT NULL DEFAULT 0,
      has_double_height INTEGER NOT NULL DEFAULT 0,
      financing_eligible INTEGER NOT NULL DEFAULT 1,
      image_url TEXT NOT NULL,
      is_illustrative INTEGER NOT NULL DEFAULT 0,
      model_3d TEXT NOT NULL DEFAULT 'none',
      description TEXT NOT NULL,
      highlights_json TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      protocol TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT 'Teresina - PI',
      service_type TEXT NOT NULL,
      has_land TEXT NOT NULL,
      estimated_area_m2 INTEGER,
      standard TEXT NOT NULL DEFAULT 'sob_medida',
      budget_range TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'site_orcamento',
      status TEXT NOT NULL DEFAULT 'novo',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      password_hash TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT '',
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      seq INTEGER UNIQUE NOT NULL,
      created_at TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL DEFAULT '',
      entity_label TEXT NOT NULL DEFAULT '',
      before_json TEXT NOT NULL DEFAULT '',
      after_json TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      prev_hash TEXT NOT NULL,
      entry_hash TEXT NOT NULL
    )
  `);

  await db.execute(
    `CREATE INDEX IF NOT EXISTS idx_projects_order ON projects (featured DESC, display_order ASC, created_at DESC)`,
  );
  await db.execute(
    `CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at DESC)`,
  );
  await db.execute(
    `CREATE INDEX IF NOT EXISTS idx_audit_seq ON audit_logs (seq DESC)`,
  );
  await db.execute(
    `CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs (actor_email, created_at DESC)`,
  );

  await db.execute(`
    CREATE TABLE IF NOT EXISTS uploaded_media (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      uploaded_by TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    )
  `);

  const countRes = await db.execute(`SELECT COUNT(*) AS count FROM projects`);
  const total = Number(countRes.rows[0]?.count ?? 0);

  if (total === 0) {
    const now = new Date().toISOString();
    for (const item of INITIAL_PROJECTS) {
      await db.execute({
        sql: `
          INSERT OR IGNORE INTO projects (
            id, slug, title, subtitle, category, tier, status, location,
            area_m2, bedrooms, suites, bathrooms, parking, floors,
            has_pool, has_double_height, financing_eligible, image_url,
            is_illustrative, model_3d, description, highlights_json,
            featured, display_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          item.id,
          item.slug,
          item.title,
          item.subtitle,
          item.category,
          item.tier,
          item.status,
          item.location,
          item.area_m2,
          item.bedrooms,
          item.suites,
          item.bathrooms,
          item.parking,
          item.floors,
          item.has_pool ? 1 : 0,
          item.has_double_height ? 1 : 0,
          item.financing_eligible ? 1 : 0,
          item.image_url,
          item.is_illustrative ? 1 : 0,
          item.model_3d,
          item.description,
          JSON.stringify(item.highlights),
          item.featured ? 1 : 0,
          item.display_order,
          now,
          now,
        ],
      });
    }
  }
}

export async function ensureDb(): Promise<Client> {
  if (!globalForDb.__spauloDbInitPromise) {
    globalForDb.__spauloDbInitPromise = runSchemaAndSeed().catch((err) => {
      globalForDb.__spauloDbInitPromise = undefined;
      throw err;
    });
  }
  await globalForDb.__spauloDbInitPromise;
  return getDbClient();
}

function parseHighlights(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function rowToProject(row: Row): Project {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ""),
    category: String(row.category) as ProjectCategory,
    tier: String(row.tier) as ProjectTier,
    status: String(row.status) as ProjectStatus,
    location: String(row.location),
    area_m2: Number(row.area_m2),
    bedrooms: Number(row.bedrooms ?? 0),
    suites: Number(row.suites ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    parking: Number(row.parking ?? 0),
    floors: Number(row.floors ?? 1),
    has_pool: Number(row.has_pool ?? 0) === 1,
    has_double_height: Number(row.has_double_height ?? 0) === 1,
    financing_eligible: Number(row.financing_eligible ?? 1) === 1,
    image_url: String(row.image_url),
    is_illustrative: Number(row.is_illustrative ?? 0) === 1,
    model_3d: String(row.model_3d ?? "none") as Model3DId,
    description: String(row.description),
    highlights: parseHighlights(row.highlights_json),
    featured: Number(row.featured ?? 0) === 1,
    display_order: Number(row.display_order ?? 100),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function rowToLead(row: Row): Lead {
  return {
    id: String(row.id),
    protocol: String(row.protocol),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email ?? ""),
    city: String(row.city ?? "Teresina - PI"),
    service_type: String(row.service_type) as ServiceType,
    has_land: String(row.has_land) as LandStatus,
    estimated_area_m2:
      row.estimated_area_m2 === null || row.estimated_area_m2 === undefined
        ? null
        : Number(row.estimated_area_m2),
    standard: String(row.standard ?? "sob_medida") as StandardChoice,
    budget_range: String(row.budget_range ?? ""),
    message: String(row.message ?? ""),
    source:
      String(row.source) === "simulador_caixa"
        ? "simulador_caixa"
        : "site_orcamento",
    status: String(row.status ?? "novo") as LeadStatus,
    notes: String(row.notes ?? ""),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function listProjects(): Promise<Project[]> {
  const db = await ensureDb();
  const res = await db.execute(
    `SELECT * FROM projects ORDER BY featured DESC, display_order ASC, created_at DESC`,
  );
  return res.rows.map(rowToProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const db = await ensureDb();
  const res = await db.execute({
    sql: `SELECT * FROM projects WHERE slug = ? LIMIT 1`,
    args: [slug],
  });
  return res.rows[0] ? rowToProject(res.rows[0]) : null;
}

export async function getProjectById(id: string): Promise<Project | null> {
  const db = await ensureDb();
  const res = await db.execute({
    sql: `SELECT * FROM projects WHERE id = ? LIMIT 1`,
    args: [id],
  });
  return res.rows[0] ? rowToProject(res.rows[0]) : null;
}

export async function listLeads(): Promise<Lead[]> {
  const db = await ensureDb();
  const res = await db.execute(
    `SELECT * FROM leads ORDER BY created_at DESC`,
  );
  return res.rows.map(rowToLead);
}

export function rowToAdminUser(row: Row): AdminUser {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as AdminRole,
    active: Number(row.active ?? 0) === 1,
    created_by: String(row.created_by ?? ""),
    last_login_at:
      row.last_login_at === null || row.last_login_at === undefined
        ? null
        : String(row.last_login_at),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export interface AdminUserWithHash extends AdminUser {
  password_hash: string;
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  const db = await ensureDb();
  const res = await db.execute(
    `SELECT id, name, email, role, active, created_by, last_login_at, created_at, updated_at FROM admin_users ORDER BY created_at ASC`,
  );
  return res.rows.map(rowToAdminUser);
}

export async function getAdminUserByEmail(
  email: string,
): Promise<AdminUserWithHash | null> {
  const db = await ensureDb();
  const res = await db.execute({
    sql: `SELECT * FROM admin_users WHERE lower(email) = lower(?) LIMIT 1`,
    args: [email.trim()],
  });
  const row = res.rows[0];
  if (!row) return null;
  return {
    ...rowToAdminUser(row),
    password_hash: String(row.password_hash),
  };
}

export async function getAdminUserById(
  id: string,
): Promise<AdminUserWithHash | null> {
  const db = await ensureDb();
  const res = await db.execute({
    sql: `SELECT * FROM admin_users WHERE id = ? LIMIT 1`,
    args: [id],
  });
  const row = res.rows[0];
  if (!row) return null;
  return {
    ...rowToAdminUser(row),
    password_hash: String(row.password_hash),
  };
}

export async function countActiveUsers(): Promise<number> {
  const db = await ensureDb();
  const res = await db.execute(
    `SELECT COUNT(*) AS count FROM admin_users WHERE active = 1`,
  );
  return Number(res.rows[0]?.count ?? 0);
}

export async function countActiveOwners(): Promise<number> {
  const db = await ensureDb();
  const res = await db.execute(
    `SELECT COUNT(*) AS count FROM admin_users WHERE active = 1 AND role = 'owner'`,
  );
  return Number(res.rows[0]?.count ?? 0);
}

export function rowToAuditLog(row: Row): AuditLogEntry {
  return {
    id: String(row.id),
    seq: Number(row.seq),
    created_at: String(row.created_at),
    actor_id: String(row.actor_id),
    actor_name: String(row.actor_name),
    actor_email: String(row.actor_email),
    actor_role: String(row.actor_role) as AdminRole,
    action: String(row.action),
    entity_type: String(row.entity_type) as AuditEntityType,
    entity_id: String(row.entity_id ?? ""),
    entity_label: String(row.entity_label ?? ""),
    before_json: String(row.before_json ?? ""),
    after_json: String(row.after_json ?? ""),
    ip_address: String(row.ip_address ?? ""),
    user_agent: String(row.user_agent ?? ""),
    prev_hash: String(row.prev_hash),
    entry_hash: String(row.entry_hash),
  };
}

export async function listAuditLogs(limit = 200): Promise<AuditLogEntry[]> {
  const db = await ensureDb();
  const safeLimit = Math.min(Math.max(limit, 1), 1000);
  const res = await db.execute({
    sql: `SELECT * FROM audit_logs ORDER BY seq DESC LIMIT ?`,
    args: [safeLimit],
  });
  return res.rows.map(rowToAuditLog);
}

export interface StoredMedia {
  id: string;
  filename: string;
  mime_type: string;
  data_base64: string;
  size_bytes: number;
  uploaded_by: string;
  created_at: string;
}

export async function saveUploadedMedia(media: StoredMedia): Promise<void> {
  const db = await ensureDb();
  await db.execute({
    sql: `
      INSERT INTO uploaded_media (
        id, filename, mime_type, data_base64, size_bytes, uploaded_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      media.id,
      media.filename,
      media.mime_type,
      media.data_base64,
      media.size_bytes,
      media.uploaded_by,
      media.created_at,
    ],
  });
}

export async function getUploadedMedia(
  id: string,
): Promise<StoredMedia | null> {
  const db = await ensureDb();
  const res = await db.execute({
    sql: `SELECT * FROM uploaded_media WHERE id = ? LIMIT 1`,
    args: [id],
  });
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: String(row.id),
    filename: String(row.filename),
    mime_type: String(row.mime_type),
    data_base64: String(row.data_base64),
    size_bytes: Number(row.size_bytes),
    uploaded_by: String(row.uploaded_by ?? ""),
    created_at: String(row.created_at),
  };
}
