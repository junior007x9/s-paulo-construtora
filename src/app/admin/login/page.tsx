import { redirect } from "next/navigation";
import {
  isAdminAuthenticated,
  isAdminConfigured,
  isMasterKeyConfigured,
} from "@/lib/auth";
import { countActiveUsers } from "@/lib/db";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }
  const activeUsers = await countActiveUsers().catch(() => 0);
  return (
    <AdminLoginForm
      configured={isAdminConfigured()}
      masterConfigured={isMasterKeyConfigured()}
      hasUsers={activeUsers > 0}
    />
  );
}
