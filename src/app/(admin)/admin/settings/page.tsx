import { Card } from "@/components/ui";
import { requireRole } from "@/server/auth/guards";

export default async function AdminSettings() {
  await requireRole("admin");
  const origin = process.env.NEXT_PUBLIC_APP_URL || "";
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Card>
        <p className="font-medium">Webhook</p>
        <p className="mt-2 text-sm text-white/70">POST {origin}/api/webhooks/sales with X-YAS-Brand, X-YAS-Timestamp, and X-YAS-Signature. Sign timestamp.rawBody with the brand secret.</p>
        <p className="mt-2 text-sm text-white/70">Create more admins with POST /api/admin/users. Public sign-up cannot choose a role.</p>
      </Card>
    </div>
  );
}
