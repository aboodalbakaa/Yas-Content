import Link from "next/link";
import { desc } from "drizzle-orm";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function InfluencersPage({ searchParams }: { searchParams: Promise<{ niche?: string; platform?: string }> }) {
  await requireRole("admin");
  const query = await searchParams;
  const rows = await db.select().from(influencerProfiles).orderBy(desc(influencerProfiles.totalFollowers));
  const filtered = rows.filter((row) => {
    if (query.niche && !row.niches.includes(query.niche)) return false;
    if (query.platform && row.primaryPlatform !== query.platform) return false;
    return true;
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Influencers</h1>
      <form className="flex gap-2">
        <input name="niche" placeholder="niche" defaultValue={query.niche} className="min-h-11 rounded-xl border border-white/10 bg-black/30 px-3" />
        <input name="platform" placeholder="platform" defaultValue={query.platform} className="min-h-11 rounded-xl border border-white/10 bg-black/30 px-3" />
        <button className="min-h-11 rounded-full bg-white/10 px-4">Filter</button>
      </form>
      {filtered.map((row) => (
        <Link key={row.id} href={`/admin/influencers/${row.id}`}><Card><p className="font-medium">{row.displayName}</p><p className="text-sm text-white/55">@{row.handle} · {row.totalFollowers.toLocaleString()} · {(row.avgEngagementBps / 100).toFixed(2)}% · {row.niches.join(", ")}</p></Card></Link>
      ))}
    </div>
  );
}
