import { and, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { PrintRecapButton } from "@/components/yas-desk";
import { db } from "@/db";
import { brandPartners, campaigns, deliverableProofs } from "@/db/schema";
import { influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { salesEvents } from "@/db/schema/sales";
import { formatMoney } from "@/lib/money";
import { issuesReferralCode, kindLabel, metricText, publicDeliverables } from "@/lib/yas-ops";

export const dynamic = "force-dynamic";

export default async function ClientRecap({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.recapToken, token) });
  if (!campaign) notFound();
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.id, campaign.brandPartnerId) });
  const rows = await db
    .select({ proof: deliverableProofs, name: influencerProfiles.displayName })
    .from(deliverableProofs)
    .innerJoin(influencerProfiles, eq(deliverableProofs.influencerId, influencerProfiles.id))
    .where(eq(deliverableProofs.campaignId, campaign.id));
  const deliverables = publicDeliverables(rows.map(({ proof, name }) => ({
    status: proof.status,
    postUrl: proof.postUrl,
    creator: name,
    views: proof.views,
    saves: proof.saves,
    shares: proof.shares,
    likes: proof.likes,
    usageRights: proof.usageRights,
  })));
  const affiliate = issuesReferralCode(campaign.kind);
  const [clickRow] = affiliate
    ? await db.select({ clicks: sql<number>`coalesce(sum(${influencerCodes.clickCount}),0)::int` }).from(influencerCodes).where(eq(influencerCodes.campaignId, campaign.id))
    : [null];
  const sales = affiliate
    ? await db.select({
      currency: salesEvents.currency,
      net: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::bigint`,
    }).from(salesEvents).where(and(eq(salesEvents.campaignId, campaign.id), eq(salesEvents.attributionStatus, "attributed"))).groupBy(salesEvents.currency)
    : [];

  return (
    <main className="print-sheet mx-auto min-h-screen max-w-3xl bg-bg px-4 py-8 text-ink">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-accent">YAS Marketing</p>
          <h1 className="mt-2 h-app">{campaign.title}</h1>
          <p className="mt-1 text-sm text-muted">{brand?.name ?? "Brand"} · {kindLabel(campaign.kind)} · {campaign.status}</p>
        </div>
        <PrintRecapButton />
      </div>
      <p className="mt-6 whitespace-pre-wrap text-sm leading-6">{campaign.brief}</p>
      {campaign.eventCity ? <p className="mt-3 text-sm">Activation: {campaign.eventCity}{campaign.eventStartsAt ? ` · ${campaign.eventStartsAt.toISOString().slice(0, 10)}` : ""}</p> : null}
      {campaign.shippingNote ? <p className="mt-2 text-sm">Seeding: {campaign.shippingNote}</p> : null}
      <section className="mt-8 space-y-3">
        <h2 className="font-medium">Approved deliverables · {deliverables.length}</h2>
        {deliverables.length === 0 ? <p className="text-sm text-muted">No approved posts yet.</p> : deliverables.map((item) => (
          <article key={item.postUrl} className="rounded-xl border border-line p-4">
            <p className="font-medium">{item.creator}</p>
            <a className="break-all text-sm text-accent" href={item.postUrl}>{item.postUrl}</a>
            <p className="mt-2 text-sm">Views {metricText(item.views)} · Saves {metricText(item.saves)} · Shares {metricText(item.shares)} · Likes {metricText(item.likes)}</p>
            {item.usageRights ? <p className="mt-2 text-xs">Usage rights: YAS Marketing and the brand may feature this post.</p> : <p className="mt-2 text-xs text-muted">Usage rights not granted.</p>}
          </article>
        ))}
      </section>
      {affiliate ? (
        <section className="mt-8">
          <h2 className="font-medium">Attribution</h2>
          <p className="mt-2 text-sm">Clicks {Number(clickRow?.clicks ?? 0).toLocaleString()}</p>
          {sales.length === 0 ? <p className="text-sm text-muted">No attributed sales recorded.</p> : sales.map((row) => (
            <p key={row.currency} className="text-sm">Attributed sales {formatMoney(Number(row.net), row.currency.trim() || "CAD")}</p>
          ))}
        </section>
      ) : null}
    </main>
  );
}
