import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { getEnv } from "@/env";
import { brandWebhookSecret } from "@/lib/hmac";
import { bpsToPercent } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function BrandDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.id, id) });
  if (!brand) notFound();
  let secret = "Set WEBHOOK_SIGNING_SECRET to reveal";
  try {
    secret = brandWebhookSecret(getEnv().WEBHOOK_SIGNING_SECRET, brand.id, brand.webhookSecretVersion);
  } catch { /* build or missing env */ }
  const origin = process.env.NEXT_PUBLIC_APP_URL || "";
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{brand.name}</h1>
      <Card>
        <p>Master code {brand.masterDiscountCode}</p>
        <p>YAS rate {bpsToPercent(brand.defaultYasRateBps)} of net sales</p>
        <p>Status {brand.status} · {brand.currency}</p>
      </Card>
      <Card>
        <p className="text-sm text-white/55">Webhook</p>
        <p className="mt-1 break-all font-mono text-xs">{origin}/api/webhooks/sales</p>
        <p className="mt-2 text-sm">Header X-YAS-Brand: {brand.slug}</p>
        <p className="mt-2 break-all font-mono text-xs">Secret v{brand.webhookSecretVersion}: {secret}</p>
      </Card>
    </div>
  );
}
