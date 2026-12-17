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
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Brand partners</h1><Link className="inline-flex min-h-11 items-center rounded-full bg-[#3898ec] px-4 text-sm" href="/admin/brands/new">New brand</Link></div>
      {brands.map((brand) => (
        <Link key={brand.id} href={`/admin/brands/${brand.id}`}><Card><div className="flex justify-between"><div><p className="font-medium">{brand.name}</p><p className="text-sm text-white/55">{brand.masterDiscountCode} · {bpsToPercent(brand.defaultYasRateBps)}</p></div><Badge>{brand.status}</Badge></div></Card></Link>
      ))}
    </div>
  );
}
