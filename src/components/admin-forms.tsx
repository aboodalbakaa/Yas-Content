"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";
import { Button, Card, Field, inputClass, textareaClass } from "./ui";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message ?? "Request failed");
  return data;
}

export function BrandForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await post("/api/brands", {
        name: form.get("name"),
        currency: form.get("currency") || "CAD",
        defaultYasRateBps: Math.round(Number(form.get("rate")) * 100),
        masterDiscountCode: form.get("master"),
        contactName: form.get("contact"),
        contactEmail: form.get("email") || undefined,
        website: form.get("website") || undefined,
      });
      router.push(`/admin/brands/${data.brand.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      <Field label="Brand name"><input name="name" required className={inputClass} /></Field>
      <Field label="Master discount code"><input name="master" required className={inputClass} /></Field>
      <Field label="YAS rate % of net sales"><input name="rate" required type="number" min="0" max="100" step="0.01" defaultValue="15" className={inputClass} /></Field>
      <Field label="Currency"><input name="currency" defaultValue="CAD" maxLength={3} className={inputClass} /></Field>
      <Field label="Contact name"><input name="contact" className={inputClass} /></Field>
      <Field label="Contact email"><input name="email" type="email" className={inputClass} /></Field>
      <Field label="Website"><input name="website" placeholder="https://" className={inputClass} /></Field>
      <Button type="submit">Save brand</Button>
    </form>
  );
}

export function CampaignForm({ brands }: { brands: { id: string; name: string; defaultYasRateBps: number; masterDiscountCode: string }[] }) {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [messages, setMessages] = useState("");
  const [dos, setDos] = useState("");
  const [donts, setDonts] = useState("");
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [productName, setProductName] = useState("");

  async function refine() {
    const res = await fetch("/api/ai/refine-brief", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productName: productName || "Product", roughBrief: brief || "A product worth sharing.", platforms: ["tiktok", "instagram"] }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error?.message ?? "Refine failed"); return; }
    setBrief(data.brief);
    setMessages((data.keyMessages as string[]).join("\n"));
    setDos((data.dos as string[]).join("\n"));
    setDonts((data.donts as string[]).join("\n"));
    setSource(data.source);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const data = await post("/api/campaigns", {
        brandPartnerId: form.get("brand"),
        title: form.get("title"),
        productName,
        productUrl: form.get("url"),
        brief,
        keyMessages: messages.split("\n").map((line) => line.trim()).filter(Boolean),
        dos: dos.split("\n").map((line) => line.trim()).filter(Boolean),
        donts: donts.split("\n").map((line) => line.trim()).filter(Boolean),
        platforms: String(form.get("platforms")).split(",").map((item) => item.trim()),
        influencerSplitBps: Math.round(Number(form.get("split")) * 100),
        customerDiscountPct: Number(form.get("discount")),
        destinationUrlTemplate: form.get("destination"),
        status: form.get("status"),
        openEnrollment: form.get("enrollment") !== "invite",
        kind: form.get("kind"),
        eventCity: String(form.get("eventCity") ?? ""),
        shippingNote: String(form.get("shippingNote") ?? ""),
      });
      router.push(`/admin/campaigns/${data.campaign.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      <Field label="Brand">
        <select name="brand" className={inputClass} required>{brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select>
      </Field>
      <Field label="Campaign type">
        <select name="kind" className={inputClass} defaultValue="affiliate">
          <option value="paid_ugc">Paid Content / UGC</option>
          <option value="seeding">Product Seeding / Sampling</option>
          <option value="event">Event / Pop-up / Activation Attendance</option>
          <option value="affiliate">Promo Code / Affiliate</option>
        </select>
      </Field>
      <Field label="Event city"><input name="eventCity" className={inputClass} placeholder="Toronto / GTA" /></Field>
      <Field label="Shipping note"><input name="shippingNote" className={inputClass} placeholder="Only for product seeding" /></Field>
      <Field label="Campaign title"><input name="title" required className={inputClass} /></Field>
      <Field label="Product name"><input required className={inputClass} value={productName} onChange={(e) => setProductName(e.target.value)} /></Field>
      <Field label="Product URL"><input name="url" required className={inputClass} placeholder="https://brand.example/product" /></Field>
      <Field label="Platforms (comma)"><input name="platforms" defaultValue="tiktok,instagram" className={inputClass} /></Field>
      <Field label="Influencer share of YAS commission %"><input name="split" type="number" defaultValue="40" className={inputClass} /></Field>
      <Field label="Customer discount %"><input name="discount" type="number" defaultValue="15" className={inputClass} /></Field>
      <Field label="Destination URL template"><input name="destination" required className={inputClass} placeholder="https://brand.example/discount/{code}" /></Field>
      <Field label="Status">
        <select name="status" className={inputClass} defaultValue="draft"><option>draft</option><option>active</option><option>paused</option><option>ended</option></select>
      </Field>
      <Field label="Who can join">
        <select name="enrollment" className={inputClass} defaultValue="open"><option value="open">Open to any creator</option><option value="invite">Invite only</option></select>
      </Field>
      <Field label="Brief"><textarea className={textareaClass} rows={5} value={brief} onChange={(e) => setBrief(e.target.value)} required /></Field>
      <Button type="button" variant="ghost" onClick={refine}>Refine brief</Button>
      {source ? <p className="text-xs text-faint">Brief source: {source}</p> : null}
      <Field label="Key messages"><textarea className={textareaClass} rows={3} value={messages} onChange={(e) => setMessages(e.target.value)} /></Field>
      <Field label="Do"><textarea className={textareaClass} rows={2} value={dos} onChange={(e) => setDos(e.target.value)} /></Field>
      <Field label="Don't"><textarea className={textareaClass} rows={2} value={donts} onChange={(e) => setDonts(e.target.value)} /></Field>
      <Button type="submit">Create campaign</Button>
    </form>
  );
}

export function AssignForm({ campaignId, influencers }: { campaignId: string; influencers: { id: string; displayName: string; handle: string }[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <form className="space-y-3" onSubmit={async (event) => {
      event.preventDefault();
      await post(`/api/campaigns/${campaignId}/assign`, { influencerIds: selected });
      router.refresh();
    }}>
      <div className="max-h-64 space-y-2 overflow-auto">
        {influencers.map((influencer) => (
          <label key={influencer.id} className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={selected.includes(influencer.id)} onChange={(e) => setSelected((current) => e.target.checked ? [...current, influencer.id] : current.filter((id) => id !== influencer.id))} />
            {influencer.displayName} <span className="text-faint">@{influencer.handle}</span>
          </label>
        ))}
      </div>
      <Button type="submit" disabled={!selected.length}>Push to selected</Button>
    </form>
  );
}

export function SalesImport({ brands }: { brands: { id: string; name: string }[] }) {
  const [result, setResult] = useState<string>("");
  return (
    <form className="space-y-3" onSubmit={async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const res = await fetch("/api/sales/import", { method: "POST", body: form });
      setResult(JSON.stringify(await res.json(), null, 2));
    }}>
      <Field label="Brand">
        <select name="brandPartnerId" className={inputClass}>{brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select>
      </Field>
      <Field label="CSV"><input name="file" type="file" accept=".csv,text/csv" required className={inputClass} /></Field>
      <Field label="Mode">
        <select name="dryRun" className={inputClass} defaultValue="true">
          <option value="true">Dry run preview</option>
          <option value="false">Commit import</option>
        </select>
      </Field>
      <Button type="submit">Upload</Button>
      <a className="inline-flex h-11 items-center text-sm text-accent" href="/api/sales/sample">Download sample CSV</a>
      <Button type="button" variant="ghost" onClick={async () => {
        const res = await fetch("/api/sales/sample", { method: "POST" });
        setResult(JSON.stringify(await res.json(), null, 2));
      }}>Import sample month</Button>
      {result ? <pre className="overflow-auto rounded-xl bg-bg p-3 text-xs">{result}</pre> : null}
    </form>
  );
}

export function PayoutDesk({ rows }: { rows: { id: string; influencerId: string | null; currency: string; amountMinor: number; name: string }[] }) {
  const router = useRouter();
  const [reference, setReference] = useState("PAY-");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = `${row.influencerId ?? "none"}:${row.currency}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function pay(ids: string[]) {
    setError(null);
    const chosen = rows.filter((row) => ids.includes(row.id));
    const keys = new Set(chosen.map((row) => `${row.influencerId}:${row.currency}`));
    if (keys.size !== 1) {
      setError("Select entries for one creator and one currency.");
      return;
    }
    try {
      await post("/api/payouts/mark-paid", { entryIds: ids, payoutReference: reference });
      setSelected([]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark paid");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={async () => { await post("/api/payouts/approve", { allEligible: true }); router.refresh(); }}>Approve eligible</Button>
        <input className={inputClass + " max-w-xs"} value={reference} onChange={(e) => setReference(e.target.value)} aria-label="Payout reference" />
        <Button variant="ghost" onClick={() => pay(selected)} disabled={!selected.length}>Mark selected paid</Button>
      </div>
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      {[...groups.entries()].map(([key, group]) => (
        <Card key={key}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{group[0]?.name} · {group[0]?.currency}</p>
            <Button variant="ghost" onClick={() => pay(group.map((row) => row.id))}>Pay this creator</Button>
          </div>
          <ul className="space-y-2">
            {group.map((row) => (
              <li key={row.id}>
                <label className="flex min-h-11 items-center gap-3 text-sm">
                  <input type="checkbox" checked={selected.includes(row.id)} onChange={() => toggle(row.id)} aria-label={`Select ${row.name} ${row.currency}`} />
                  <span>{formatMoney(row.amountMinor, row.currency)}</span>
                </label>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

export function ReviewButtons({ id }: { id: string }) {
  const router = useRouter();
  async function setStatus(status: string) {
    await fetch(`/api/submissions/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status, reviewNote: "Reviewed by YAS" }) });
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      <Button onClick={() => setStatus("approved")}>Approve</Button>
      <Button variant="ghost" onClick={() => setStatus("changes_requested")}>Changes</Button>
      <Button variant="ghost" onClick={() => setStatus("live")}>Mark live</Button>
    </div>
  );
}

export function ProvisionButton({ id }: { id: string }) {
  const router = useRouter();
  return <Button variant="ghost" onClick={async () => {
    await fetch(`/api/codes/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ provisionedInStoreAt: new Date().toISOString(), isActive: true }) });
    router.refresh();
  }}>Mark active in store</Button>;
}
