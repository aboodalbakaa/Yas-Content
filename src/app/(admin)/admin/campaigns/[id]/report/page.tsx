import { notFound } from "next/navigation";
import { TrendChart } from "@/components/trend-chart";
import { Card, Stat } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";
import { campaignReport } from "@/server/queries/report";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const { id } = await params;
  const report = await campaignReport(id);
  if (!report) notFound();
  const views = Number(report.kpis?.views ?? 0);
  const likes = Number(report.kpis?.likes ?? 0);
  const clicks = Number(report.kpis?.clicks ?? 0);
  const engagement = views ? ((likes + Number(report.kpis?.comments ?? 0) + Number(report.kpis?.shares ?? 0) + Number(report.kpis?.saves ?? 0)) / views) * 100 : 0;
  const commission = Object.fromEntries(report.commission.map((row) => [row.type, Number(row.total)]));
  return (
    <article className="print-sheet space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8ec8ff]">Brand proof</p>
        <h1 className="text-3xl font-semibold">{report.campaign.title}</h1>
        <p className="text-white/60">{report.campaign.productName}</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Views" value={views.toLocaleString()} />
        <Stat label="Followers peak" value={Number(report.kpis?.followers ?? 0).toLocaleString()} />
        <Stat label="Likes" value={likes.toLocaleString()} />
        <Stat label="Clicks" value={clicks.toLocaleString()} />
        <Stat label="Engagement" value={`${engagement.toFixed(2)}%`} />
        <Stat label="Orders" value={String(report.sales?.orders ?? 0)} />
        <Stat label="Net sales" value={formatMoney(Number(report.sales?.net ?? 0), report.campaign.currency)} />
        <Stat label="YAS commission" value={formatMoney(commission.brand_commission ?? 0, report.campaign.currency)} />
        <Stat label="Influencer share" value={formatMoney(commission.influencer_commission ?? 0, report.campaign.currency)} />
      </div>
      <Card><TrendChart data={report.daily} /></Card>
      <Card>
        <h2 className="mb-3 font-medium">By influencer</h2>
        <table className="w-full text-left text-sm">
          <thead><tr className="text-white/45"><th>Creator</th><th>Orders</th><th>Net</th></tr></thead>
          <tbody>
            {report.byInfluencer.map((row) => (
              <tr key={row.influencerId ?? row.handle}><td>{row.name} @{row.handle}</td><td>{row.orders}</td><td>{formatMoney(Number(row.net), report.campaign.currency)}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </article>
  );
}
