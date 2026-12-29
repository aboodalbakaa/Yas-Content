"use client";

import { useMemo, useState } from "react";
import { Badge, inputClass } from "@/components/ui";
import { ReviewTaps } from "@/components/yas-desk";
import { safePortraitSrc } from "@/lib/http-url";
import { YAS_HUBS, YAS_LANGUAGES } from "@/lib/yas-ops";

export type DeskSocial = { platform: string; handle: string; url: string; followers: number };
export type DeskCreator = {
  id: string;
  name: string;
  email: string;
  handle: string;
  city: string;
  bio: string;
  niches: string[];
  avatarUrl: string | null;
  followers: number;
  engagementPct: string;
  campaigns: number;
  salesLabel: string;
  commissionLabel: string;
  status: string;
  hub: string;
  inPerson: boolean;
  languages: string[];
  hstRegistered: boolean;
  socials: DeskSocial[];
  enrollments: { campaign: string; status: string; code: string | null; link: string | null }[];
  proofs: { title: string; when: string; views: number; likes: number }[];
  payouts: { label: string; status: string }[];
};

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function Portrait({ name, src }: { name: string; src: string | null }) {
  const safe = safePortraitSrc(src);
  if (!safe) {
    return <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-card text-sm font-semibold">{initials(name)}</span>;
  }
  return <img src={safe} alt="" width={56} height={56} className="h-14 w-14 rounded-full border border-line object-cover" />;
}

export function InfluencerDesk({ creators }: { creators: DeskCreator[] }) {
  const [hub, setHub] = useState("all");
  const [inPerson, setInPerson] = useState(false);
  const [language, setLanguage] = useState("all");
  const visible = useMemo(() => creators.filter((creator) => {
    if (hub !== "all" && creator.hub !== hub) return false;
    if (inPerson && !creator.inPerson) return false;
    if (language !== "all" && !creator.languages.includes(language)) return false;
    return true;
  }), [creators, hub, inPerson, language]);
  const [openId, setOpenId] = useState<string | null>(creators[0]?.id ?? null);
  const open = visible.find((creator) => creator.id === openId) ?? visible[0] ?? null;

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
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
      <div className="space-y-3">
        {visible.map((creator) => (
          <div key={creator.id} role="button" tabIndex={0} onClick={() => setOpenId(creator.id)} onKeyDown={(event) => { if (event.key === "Enter") setOpenId(creator.id); }} className="w-full rounded-xl border border-line bg-card p-4 text-left">
            <div className="flex gap-3">
              <Portrait name={creator.name} src={creator.avatarUrl} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{creator.name}</p>
                    <p className="text-sm text-muted">{creator.email} · {creator.hub}{creator.city ? ` · ${creator.city}` : ""}</p>
                  </div>
                  <Badge tone={creator.status === "approved" ? "positive" : "warning"}>{creator.status.replaceAll("_", " ")}</Badge>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{creator.bio}</p>
                <p className="num mt-2 text-xs text-faint">{creator.followers.toLocaleString()} followers · {creator.engagementPct} engagement · {creator.campaigns} campaigns · {creator.salesLabel} sales · {creator.commissionLabel} commission</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {creator.inPerson ? <span className="rounded-[6px] border border-line px-2 py-0.5 text-xs">In-person</span> : null}
                  {creator.languages.map((language) => <span key={language} className="rounded-[6px] border border-line px-2 py-0.5 text-xs text-muted">{language}</span>)}
                  {creator.niches.map((niche) => <span key={niche} className="rounded-[6px] border border-line px-2 py-0.5 text-xs text-muted">{niche}</span>)}
                  {creator.hstRegistered ? <span className="rounded-[6px] border border-line px-2 py-0.5 text-xs">HST/GST</span> : null}
                </div>
                <div className="mt-3" onClick={(event) => event.stopPropagation()}><ReviewTaps id={creator.id} kind="creator" /></div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {creator.socials.map((social) => (
                    <a key={social.url} href={social.url} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="rounded-[6px] border border-line px-2 py-1 text-xs">
                      {social.platform} @{social.handle} · {social.followers.toLocaleString()}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {open ? (
        <aside className="h-fit rounded-xl border border-line bg-card p-4 lg:sticky lg:top-20">
          <div className="flex items-center gap-3">
            <Portrait name={open.name} src={open.avatarUrl} />
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.025em]">{open.name}</h2>
              <p className="text-sm text-muted">@{open.handle}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6">{open.bio}</p>
          <div className="mt-4 space-y-2">
            {open.socials.map((social) => (
              <a key={social.url} href={social.url} target="_blank" rel="noopener noreferrer" className="block text-sm text-accent">
                {social.platform} · @{social.handle} · {social.followers.toLocaleString()}
              </a>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-semibold">Campaigns</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {open.enrollments.map((row) => (
              <li key={`${row.campaign}-${row.code}`}>
                <p>{row.campaign} · {row.status}</p>
                {row.code ? <p className="num text-muted">{row.code} · {row.link}</p> : null}
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-sm font-semibold">Proof</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {open.proofs.map((proof) => <li key={proof.title}>{proof.when} · {proof.title} · {proof.views.toLocaleString()} views · {proof.likes.toLocaleString()} likes</li>)}
          </ul>
          <h3 className="mt-5 text-sm font-semibold">Payouts</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted">
            {open.payouts.map((row) => <li key={row.label}>{row.label} · {row.status}</li>)}
          </ul>
          <div className="mt-5"><ReviewTaps id={open.id} kind="creator" /></div>
        </aside>
      ) : null}
    </div>
    </div>
  );
}
