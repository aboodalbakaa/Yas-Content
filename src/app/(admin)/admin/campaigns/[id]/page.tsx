import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignForm, ProvisionButton, ReviewButtons } from "@/components/admin-forms";
import { CopyRecapLink, ReviewTaps } from "@/components/yas-desk";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { campaigns, contentSubmissions, deliverableProofs } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { salesEvents } from "@/db/schema/sales";
import { kindLabel } from "@/lib/yas-ops";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const { tab = "overview" } = await searchParams;
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) });
  if (!campaign) notFound();
  const influencers = await db.select().from(influencerProfiles);
  const assigned = await db.select({ assignment: campaignAssignments, profile: influencerProfiles, code: influencerCodes })
    .from(campaignAssignments)
    .innerJoin(influencerProfiles, eq(campaignAssignments.influencerId, influencerProfiles.id))
    .leftJoin(influencerCodes, eq(influencerCodes.assignmentId, campaignAssignments.id))
    .where(eq(campaignAssignments.campaignId, id));
  const submissions = await db.select().from(contentSubmissions).where(eq(contentSubmissions.campaignId, id));
  const proofs = await db.select({ proof: deliverableProofs, name: influencerProfiles.displayName })
    .from(deliverableProofs)
    .innerJoin(influencerProfiles, eq(deliverableProofs.influencerId, influencerProfiles.id))
    .where(eq(deliverableProofs.campaignId, id));
  const sales = await db.select().from(salesEvents).where(eq(salesEvents.campaignId, id)).limit(20);
  const tabs = ["overview", "influencers", "codes", "content", "sales"];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="h-app">{campaign.title}</h1><p className="text-sm text-muted">{kindLabel(campaign.kind)} · {campaign.productName} · {campaign.status}</p></div>
        <div className="flex flex-wrap gap-2">
          <CopyRecapLink token={campaign.recapToken} />
          <Link className="inline-flex min-h-11 items-center text-sm text-accent" href={`/admin/campaigns/${id}/report`}>Brand proof</Link>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto text-sm">
        {tabs.map((item) => <Link key={item} aria-current={tab === item ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-[6px] px-3 ${tab === item ? "bg-accent text-accent-fg" : "bg-card"}`} href={`?tab=${item}`}>{item}</Link>)}
      </div>
      {tab === "overview" ? <Card><p className="whitespace-pre-wrap text-sm">{campaign.brief}</p></Card> : null}
      {tab === "influencers" ? <Card><AssignForm campaignId={id} influencers={influencers.map((row) => ({ id: row.id, displayName: row.displayName, handle: row.handle }))} /></Card> : null}
      {tab === "codes" ? (
        <div className="space-y-3">
          <a className="inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm" href={`/api/campaigns/${id}/codes.csv`}>Export codes CSV</a>
          {assigned.filter((row) => row.code).map((row) => (
            <Card key={row.code!.id}>
              <p className="font-mono">{row.code!.code}</p>
              <p className="text-sm text-muted">@{row.profile.handle} · master {row.code!.masterDiscountCode}</p>
              {row.code!.provisionedInStoreAt ? <Badge tone="green">Provisioned</Badge> : <ProvisionButton id={row.code!.id} />}
            </Card>
          ))}
        </div>
      ) : null}
      {tab === "content" ? (
        <div className="space-y-3">
          {proofs.map(({ proof, name }) => (
            <Card key={proof.id}>
              <p className="font-medium">{name}</p>
              <a className="break-all text-sm text-accent" href={proof.postUrl} target="_blank" rel="noopener noreferrer">{proof.postUrl}</a>
              <p className="text-sm text-muted">{proof.status} · views {proof.views ?? "—"} · saves {proof.saves ?? "—"} · shares {proof.shares ?? "—"} · likes {proof.likes ?? "—"}{proof.usageRights ? " · usage rights" : ""}</p>
              <div className="mt-3"><ReviewTaps id={proof.id} kind="proof" /></div>
            </Card>
          ))}
          {submissions.map((submission) => (
            <Card key={submission.id}><p>{submission.title ?? submission.platform} · {submission.status}</p><ReviewButtons id={submission.id} /></Card>
          ))}
        </div>
      ) : null}
      {tab === "sales" ? sales.map((sale) => (
        <Card key={sale.id}><p>{sale.externalOrderId} · {sale.attributionStatus} · {sale.amountMinor}</p></Card>
      )) : null}
    </div>
  );
}
