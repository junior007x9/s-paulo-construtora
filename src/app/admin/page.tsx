import { redirect } from "next/navigation";
import { verifyAuditChain, type AuditIntegrityReport } from "@/lib/audit";
import { canManageUsersAndAudit, getAdminSession } from "@/lib/auth";
import {
  getDatabaseMode,
  listAdminUsers,
  listAuditLogs,
  listLeads,
  listProjects,
} from "@/lib/db";
import type { AdminUser, AuditLogEntry } from "@/lib/types";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

const EMPTY_INTEGRITY: AuditIntegrityReport = {
  valid: true,
  totalChecked: 0,
  brokenAtSeq: null,
  reason: null,
  latestHash: null,
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const isOwner = canManageUsersAndAudit(session.role);
  const [projects, leads] = await Promise.all([listProjects(), listLeads()]);

  let users: AdminUser[] = [];
  let auditLogs: AuditLogEntry[] = [];
  let auditIntegrity: AuditIntegrityReport = EMPTY_INTEGRITY;

  if (isOwner) {
    [users, auditLogs, auditIntegrity] = await Promise.all([
      listAdminUsers(),
      listAuditLogs(200),
      verifyAuditChain(),
    ]);
  }

  const db = getDatabaseMode();

  return (
    <AdminDashboard
      currentUser={session}
      initialProjects={projects}
      initialLeads={leads}
      initialUsers={users}
      initialAuditLogs={auditLogs}
      initialAuditIntegrity={auditIntegrity}
      dbLabel={db.label}
      dbMode={db.mode}
    />
  );
}
