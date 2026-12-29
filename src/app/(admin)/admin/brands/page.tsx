import Link from "next/link";
import { desc } from "drizzle-orm";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { bpsToPercent } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function BrandsPage() {
  await requireRole("admin");
  const brands = await db.select().from(brandPartners).orderBy(desc(brandPartners.createdAt));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="h-app">Brand partners</h1><Link className="inline-flex h-11 items-center rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-fg" href="/admin/brands/new">New brand</Link></div>
      {brands.map((brand) => (
        <Link key={brand.id} href={`/admin/brands/${brand.id}`}><Card><div className="flex justify-between"><div><p className="font-medium">{brand.name}</p><p className="text-sm text-muted">{brand.masterDiscountCode} · {bpsToPercent(brand.defaultYasRateBps)}</p></div><Badge>{brand.status}</Badge></div></Card></Link>
      ))}
    </div>
  );
}
