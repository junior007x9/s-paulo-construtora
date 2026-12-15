import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDatabaseMode, listLeads, listProjects } from "@/lib/db";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const [projects, leads] = await Promise.all([listProjects(), listLeads()]);
  const db = getDatabaseMode();

  return (
    <AdminDashboard
      initialProjects={projects}
      initialLeads={leads}
      dbLabel={db.label}
      dbMode={db.mode}
    />
  );
}
