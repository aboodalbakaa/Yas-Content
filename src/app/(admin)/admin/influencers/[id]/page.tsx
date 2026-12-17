import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { influencerProfiles, kpiSnapshots } from "@/db/schema";
import { payoutLedger } from "@/db/schema/ledger";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function InfluencerAdmin({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.id, id) });
  if (!profile) notFound();
  const kpis = await db.select().from(kpiSnapshots).where(eq(kpiSnapshots.influencerId, id)).limit(14);
  const ledger = await db.select().from(payoutLedger).where(eq(payoutLedger.influencerId, id)).limit(20);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{profile.displayName}</h1>
      <Card><p>@{profile.handle} · {profile.primaryPlatform} · {profile.totalFollowers.toLocaleString()} followers</p><p className="text-sm text-white/60">{profile.bio}</p></Card>
      <Card><p className="font-medium">Recent KPIs</p>{kpis.map((row) => <p key={row.id} className="text-sm">{row.capturedOn} · {row.views} views · {row.likes} likes</p>)}</Card>
      <Card><p className="font-medium">Earnings</p>{ledger.map((row) => <p key={row.id} className="text-sm">{row.entryType} {formatMoney(row.amountMinor, row.currency)} {row.status}</p>)}</Card>
    </div>
  );
}
