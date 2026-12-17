import { CampaignForm } from "@/components/admin-forms";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function NewCampaignPage() {
  await requireRole("admin");
  const brands = await db.select().from(brandPartners);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">New campaign</h1>
      <CampaignForm brands={brands.map((brand) => ({ id: brand.id, name: brand.name, defaultYasRateBps: brand.defaultYasRateBps, masterDiscountCode: brand.masterDiscountCode }))} />
    </div>
  );
}
