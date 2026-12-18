import { Card } from "@/components/ui";
import { requireRole } from "@/server/auth/guards";

export default async function AdminSettings() {
  await requireRole("admin");
  const origin = process.env.NEXT_PUBLIC_APP_URL || "";
  return (
    <div className="space-y-4">
      <h1 className="h-app">Settings</h1>
      <Card>
        <p className="font-medium">Order webhook</p>
        <p className="mt-2 text-sm text-muted">POST https://yas-influencer.apps.grok.bot/api/webhooks/orders</p>
        <p className="num mt-2 text-xs text-faint">Headers: x-yas-brand, x-yas-timestamp, x-yas-signature (HMAC-SHA256 of timestamp.body)</p>
      </Card>
      <Card>
        <p className="font-medium">Webhook</p>
        <p className="mt-2 text-sm text-muted">POST {origin}/api/webhooks/sales with X-YAS-Brand, X-YAS-Timestamp, and X-YAS-Signature. Sign timestamp.rawBody with the brand secret.</p>
        <p className="mt-2 text-sm text-muted">Create more admins with POST /api/admin/users. Public sign-up cannot choose a role.</p>
      </Card>
    </div>
  );
}
