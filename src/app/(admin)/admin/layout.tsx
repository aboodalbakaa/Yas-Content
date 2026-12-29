import { AdminShell } from "@/components/shells";
import { requireRole } from "@/server/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("admin");
  return <AdminShell name={session.user.name}>{children}</AdminShell>;
}
