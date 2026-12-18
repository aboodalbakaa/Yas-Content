"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { YAS_HUBS, YAS_LANGUAGES } from "@/lib/yas-ops";
import { Button, Field, inputClass } from "./ui";

export function ReviewTaps({ id, kind }: { id: string; kind: "creator" | "proof" }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function send(status: string) {
    setPending(true);
    const path = kind === "creator" ? `/api/admin/influencers/${id}/approve` : `/api/admin/proofs/${id}`;
    await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) });
    setPending(false);
    router.refresh();
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <button type="button" disabled={pending} className="min-h-12 rounded-[6px] border border-line bg-card px-3 text-sm" onClick={() => send("coordinator_ok")}>Coordinator pre-check</button>
      <button type="button" disabled={pending} className="min-h-12 rounded-[6px] bg-accent px-3 text-sm text-accent-fg" onClick={() => send("approved")}>Final approved</button>
      <button type="button" disabled={pending} className="min-h-12 rounded-[6px] border border-line px-3 text-sm" onClick={() => send("needs_revision")}>Needs revision</button>
    </div>
  );
}

export function CopyRecapLink({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);
  const href = typeof window === "undefined" ? `/recap/${token}` : `${window.location.origin}/recap/${token}`;
  return (
    <Button variant="ghost" onClick={async () => {
      await navigator.clipboard.writeText(href);
      setCopied(true);
    }}>{copied ? "Recap link copied" : "Copy Client Recap Link"}</Button>
  );
}

export function DeliverableForm({ campaignId }: { campaignId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [usageRights, setUsageRights] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const number = (name: string) => {
      const raw = String(form.get(name) ?? "").trim();
      return raw ? Number(raw) : null;
    };
    const res = await fetch(`/api/campaigns/${campaignId}/proofs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        postUrl: String(form.get("postUrl") ?? ""),
        views: number("views"),
        saves: number("saves"),
        shares: number("shares"),
        likes: number("likes"),
        usageRights,
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error?.message ?? "Could not save the post");
      return;
    }
    setError(null);
    router.refresh();
  }

  return (
    <form className="space-y-3" onSubmit={onSubmit}>
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      <Field label="Instagram or TikTok post URL"><input name="postUrl" required className={inputClass} placeholder="https://www.instagram.com/p/..." /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Views"><input name="views" inputMode="numeric" className={inputClass} /></Field>
        <Field label="Saves"><input name="saves" inputMode="numeric" className={inputClass} /></Field>
        <Field label="Shares"><input name="shares" inputMode="numeric" className={inputClass} /></Field>
        <Field label="Likes"><input name="likes" inputMode="numeric" className={inputClass} /></Field>
      </div>
      <label className="flex min-h-12 items-center gap-2 text-sm">
        <input type="checkbox" checked={usageRights} onChange={(event) => setUsageRights(event.target.checked)} />
        Allow YAS Marketing and the brand to feature this post and its metrics in campaign recaps and case studies
      </label>
      <Button type="submit">Submit deliverable</Button>
    </form>
  );
}

export function AssignmentOps({ campaignId, kind, shippingStatus, checkedIn }: { campaignId: string; kind: string; shippingStatus: string; checkedIn: boolean }) {
  const router = useRouter();
  if (kind !== "seeding" && kind !== "event") return null;
  return (
    <form className="space-y-3" onSubmit={async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      await fetch(`/api/campaigns/${campaignId}/ops`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          shippingStatus: kind === "seeding" ? String(form.get("shippingStatus") ?? "") : undefined,
          checkedIn: kind === "event" ? form.get("checkedIn") === "on" : undefined,
        }),
      });
      router.refresh();
    }}>
      {kind === "seeding" ? <Field label="Shipping status"><input name="shippingStatus" defaultValue={shippingStatus} className={inputClass} placeholder="Kit requested, or address confirmed" /></Field> : null}
      {kind === "event" ? <label className="flex min-h-12 items-center gap-2 text-sm"><input name="checkedIn" type="checkbox" defaultChecked={checkedIn} /> Checked in at the activation</label> : null}
      <Button type="submit">Save</Button>
    </form>
  );
}

export function PrintRecapButton() {
  return <button type="button" className="no-print min-h-12 rounded-[6px] bg-accent px-4 text-sm text-accent-fg" onClick={() => window.print()}>Print / Save PDF</button>;
}

export function HubFilters({ creators, children }: { creators: { id: string; hub: string; inPerson: boolean; languages: string[] }[]; children: (ids: string[]) => ReactNode }) {
  const [hub, setHub] = useState("all");
  const [inPerson, setInPerson] = useState(false);
  const [language, setLanguage] = useState("all");
  const ids = useMemo(() => creators.filter((creator) => {
    if (hub !== "all" && creator.hub !== hub) return false;
    if (inPerson && !creator.inPerson) return false;
    if (language !== "all" && !creator.languages.includes(language)) return false;
    return true;
  }).map((creator) => creator.id), [creators, hub, inPerson, language]);
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <select className={inputClass} value={hub} onChange={(event) => setHub(event.target.value)} aria-label="Hub">
          <option value="all">All hubs</option>
          {YAS_HUBS.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className={inputClass} value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Language">
          <option value="all">All languages</option>
          {YAS_LANGUAGES.map((item) => <option key={item}>{item}</option>)}
        </select>
        <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={inPerson} onChange={(event) => setInPerson(event.target.checked)} /> In-person only</label>
      </div>
      {children(ids)}
    </div>
  );
}
