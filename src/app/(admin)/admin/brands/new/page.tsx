import { BrandForm } from "@/components/admin-forms";
import { requireRole } from "@/server/auth/guards";

export default async function NewBrandPage() {
  await requireRole("admin");
  return <div className="mx-auto max-w-xl space-y-4"><h1 className="text-2xl font-semibold">New brand partner</h1><BrandForm /></div>;
}
