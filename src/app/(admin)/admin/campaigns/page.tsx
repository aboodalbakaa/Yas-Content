import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { brandPartners, campaigns } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignsAdminPage() {
  await requireRole("admin");
  const rows = await db.select({ campaign: campaigns, brand: brandPartners.name }).from(campaigns).innerJoin(brandPartners, eq(campaigns.brandPartnerId, brandPartners.id)).orderBy(desc(campaigns.createdAt));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="h-app">Campaigns</h1><Link className="inline-flex h-11 items-center rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-fg" href="/admin/campaigns/new">New campaign</Link></div>
      {rows.map((row) => (
        <Link key={row.campaign.id} href={`/admin/campaigns/${row.campaign.id}`}><Card><div className="flex justify-between"><div><p className="font-medium">{row.campaign.title}</p><p className="text-sm text-muted">{row.brand}</p></div><Badge>{row.campaign.status}</Badge></div></Card></Link>
      ))}
    </div>
  );
}
