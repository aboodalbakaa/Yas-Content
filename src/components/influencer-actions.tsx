"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { isHttpsUrl, isSiteImagePath, safePortraitSrc } from "@/lib/http-url";
import { YAS_HUBS, YAS_LANGUAGES } from "@/lib/yas-ops";
import { Button, Field, inputClass, textareaClass } from "./ui";

export function JoinActions({ campaignId, joined, affiliate = true }: { campaignId: string; joined: boolean; affiliate?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function act(path: "join" | "decline") {
    setPending(true);
    setError(null);
    const res = await fetch(`/api/campaigns/${campaignId}/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(path === "decline" ? { reason: "Not a fit right now" } : {}),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) setError(body.error?.message ?? "Could not update the campaign");
    setPending(false);
    router.refresh();
  }

  if (joined) return null;
  return (
    <div className="space-y-2">
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      <div className="flex gap-2">
        <Button data-testid="join-campaign" disabled={pending} onClick={() => act("join")}>{affiliate ? "Join & get my code" : "Join campaign"}</Button>
        <Button variant="ghost" disabled={pending} onClick={() => act("decline")}>Decline</Button>
      </div>
    </div>
  );
}

function useOrigin() {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
}

export function OriginLink({ path, label }: { path: string; label: string }) {
  const origin = useOrigin();
  return <CopyBlock label={label} value={origin ? `${origin}${path}` : path} />;
}

export function CopyBlock({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-line bg-bg p-3">
      <p className="text-xs uppercase tracking-wide text-faint">{label}</p>
      <p className="mt-1 break-all font-mono text-sm" data-testid={label === "Tracking link" ? "tracking-link" : "discount-code"}>{value}</p>
      <Button
        className="mt-3"
        variant="ghost"
        onClick={async () => {
          const share = navigator.share?.bind(navigator);
          if (share) {
            try {
              await share({ title: label, text: value });
              return;
            } catch { /* clipboard fallback */ }
          }
          await navigator.clipboard.writeText(value);
          setCopied(true);
        }}
      >
        {copied ? "Copied" : "Copy / share"}
      </Button>
    </div>
  );
}

export type SocialDraft = {
  platform: string;
  handle: string;
  url: string;
  followers: string;
  engagement: string;
};

export type ProfileFormValues = {
  displayName: string;
  handle: string;
  bio: string;
  country: string;
  city: string;
  socials: SocialDraft[];
  niches: string;
  languages: string;
  payoutEmail: string;
  avatarUrl: string;
  hub: string;
  inPerson: string;
  hstRegistered: string;
  hstNumber: string;
};

const emptySocials: SocialDraft[] = [
  { platform: "instagram", handle: "", url: "https://www.instagram.com/", followers: "", engagement: "" },
  { platform: "tiktok", handle: "", url: "https://www.tiktok.com/@", followers: "", engagement: "" },
];

const emptyProfile: ProfileFormValues = {
  displayName: "",
  handle: "",
  bio: "",
  country: "CA",
  city: "",
  socials: emptySocials,
  niches: "",
  languages: "English",
  payoutEmail: "",
  avatarUrl: "",
  hub: "Toronto / GTA",
  inPerson: "no",
  hstRegistered: "no",
  hstNumber: "",
};

const countries = [
  ["CA", "Canada"],
  ["US", "United States"],
  ["UK", "United Kingdom"],
  ["AU", "Australia"],
  ["FR", "France"],
] as const;

export function OnboardingForm({ initial, variant = "onboarding" }: { initial?: Partial<ProfileFormValues>; variant?: "onboarding" | "profile" }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileFormValues>({ ...emptyProfile, ...initial });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function finish() {
    if (form.avatarUrl.trim() && !isSiteImagePath(form.avatarUrl.trim())) {
      setError("Portrait must be a path under /images/");
      return;
    }
    if (form.socials.some((item) => item.url.trim() && !isHttpsUrl(item.url.trim()))) {
      setError("Social links must start with https://");
      return;
    }
    setError(null);
    const res = await fetch("/api/me/profile", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        displayName: form.displayName,
        handle: form.handle,
        bio: form.bio,
        country: form.country,
        city: form.city,
        languages: form.languages.split(",").map((item) => item.trim()).filter(Boolean),
        niches: form.niches.split(",").map((item) => item.trim()).filter(Boolean),
        primaryPlatform: form.socials.find((item) => item.handle)?.platform ?? "instagram",
        payoutEmail: form.payoutEmail || undefined,
        avatarUrl: form.avatarUrl || undefined,
        hub: form.hub,
        inPerson: form.inPerson === "yes",
        hstRegistered: form.hstRegistered === "yes",
        hstNumber: form.hstNumber,
        socials: form.socials.filter((item) => item.handle.trim() && isHttpsUrl(item.url.trim())).map((item) => ({
          platform: item.platform,
          handle: item.handle,
          url: item.url,
          followers: Number(item.followers || 0),
          engagementRateBps: Number(item.engagement || 0),
        })),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error?.message ?? "Could not save the profile");
      return;
    }
    router.push("/app");
    router.refresh();
  }

  const socialUrlError = form.socials.some((item) => item.url.trim() && !isHttpsUrl(item.url.trim()))
    ? "Social links must start with https://"
    : null;
  const portraitError = form.avatarUrl.trim() && !isSiteImagePath(form.avatarUrl.trim())
    ? "Portrait must be a path under /images/"
    : null;

  function continueStep() {
    if (step === 1 && socialUrlError) {
      setError(socialUrlError);
      return;
    }
    setError(null);
    setStep((value) => value + 1);
  }

  function setSocial(index: number, key: keyof SocialDraft, value: string) {
    setForm((current) => ({
      ...current,
      socials: current.socials.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item),
    }));
  }

  const identity = (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {safePortraitSrc(form.avatarUrl) ? (
          <img src={safePortraitSrc(form.avatarUrl) ?? ""} alt="" width={64} height={64} className="h-16 w-16 rounded-full border border-line object-cover" />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line text-sm text-faint">Photo</span>
        )}
        <Field label="Portrait URL"><input className={inputClass} value={form.avatarUrl} onChange={(e) => set("avatarUrl", e.target.value)} placeholder="/images/creators/name.webp" aria-invalid={Boolean(portraitError)} /></Field>
        {portraitError ? <p className="text-sm text-negative" role="alert">{portraitError}</p> : null}
      </div>
      <Field label="Display name"><input className={inputClass} value={form.displayName} onChange={(e) => set("displayName", e.target.value)} /></Field>
      <Field label="Handle"><input className={inputClass} value={form.handle} onChange={(e) => set("handle", e.target.value.toLowerCase())} placeholder="maya.glows" /></Field>
      <Field label="Bio"><textarea className={textareaClass} rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} /></Field>
      <Field label="Country">
        <select className={inputClass} value={form.country} onChange={(e) => set("country", e.target.value)}>
          {countries.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </select>
      </Field>
      <Field label="Hub / City">
        <select className={inputClass} value={form.hub} onChange={(e) => set("hub", e.target.value)}>
          {YAS_HUBS.map((hub) => <option key={hub}>{hub}</option>)}
        </select>
      </Field>
      <label className="flex min-h-12 items-center gap-2 text-sm">
        <input type="checkbox" checked={form.inPerson === "yes"} onChange={(e) => set("inPerson", e.target.checked ? "yes" : "no")} />
        Available for in-person events, pop-ups and sampling
      </label>
      <Field label="City"><input className={inputClass} value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Toronto, ON" /></Field>
    </div>
  );

  const socialFields = (
    <div className="space-y-4">
      {form.socials.map((social, index) => (
        <div key={social.platform} className="space-y-3 rounded-xl border border-line p-3">
          <p className="text-sm font-medium capitalize">{social.platform}</p>
          <Field label="Handle"><input className={inputClass} value={social.handle} onChange={(e) => setSocial(index, "handle", e.target.value)} /></Field>
          <Field label="Profile URL"><input className={inputClass} value={social.url} onChange={(e) => setSocial(index, "url", e.target.value)} aria-invalid={Boolean(social.url.trim() && !isHttpsUrl(social.url.trim()))} /></Field>
          {social.url.trim() && !isHttpsUrl(social.url.trim()) ? <p className="text-sm text-negative" role="alert">Social links must start with https://</p> : null}
          <Field label="Followers"><input className={inputClass} inputMode="numeric" value={social.followers} onChange={(e) => setSocial(index, "followers", e.target.value)} /></Field>
          <Field label="Engagement basis points"><input className={inputClass} inputMode="numeric" value={social.engagement} onChange={(e) => setSocial(index, "engagement", e.target.value)} /></Field>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {variant === "onboarding" ? <p className="text-sm text-muted">Step {step + 1} of 3</p> : null}
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      {variant === "profile" || step === 0 ? identity : null}
      {variant === "profile" || step === 1 ? socialFields : null}
      {variant === "profile" || step === 2 ? (
        <div className="space-y-3">
          <Field label="Niches, comma separated"><input className={inputClass} value={form.niches} onChange={(e) => set("niches", e.target.value)} /></Field>
          <fieldset className="space-y-2">
            <legend className="text-sm">Languages</legend>
            {YAS_LANGUAGES.map((language) => {
              const selected = form.languages.split(",").map((item) => item.trim());
              return (
                <label key={language} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={selected.includes(language)} onChange={() => {
                    const next = selected.includes(language) ? selected.filter((item) => item !== language) : [...selected, language];
                    set("languages", next.filter(Boolean).join(", "));
                  }} />
                  {language}
                </label>
              );
            })}
          </fieldset>
          <Field label="Payout email"><input className={inputClass} type="email" value={form.payoutEmail} onChange={(e) => set("payoutEmail", e.target.value)} /></Field>
          <label className="flex min-h-12 items-center gap-2 text-sm">
            <input type="checkbox" checked={form.hstRegistered === "yes"} onChange={(e) => set("hstRegistered", e.target.checked ? "yes" : "no")} />
            HST/GST registered
          </label>
          {form.hstRegistered === "yes" ? <Field label="GST/HST number"><input className={inputClass} value={form.hstNumber} onChange={(e) => set("hstNumber", e.target.value)} /></Field> : null}
        </div>
      ) : null}
      <div className="flex gap-2">
        {variant === "profile" ? <Button onClick={finish}>Save profile</Button> : (
          <>
            {step > 0 ? <Button variant="ghost" onClick={() => setStep((value) => value - 1)}>Back</Button> : null}
            {step < 2 ? <Button onClick={continueStep} disabled={step === 1 && Boolean(socialUrlError)}>Continue</Button> : <Button onClick={finish}>Finish profile</Button>}
          </>
        )}
      </div>
    </div>
  );
}

export function StudioClient({ campaigns }: { campaigns: { id: string; title: string; platforms: string[] }[] }) {
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [platform, setPlatform] = useState(campaigns[0]?.platforms[0] ?? "tiktok");
  const [format, setFormat] = useState("short_video");
  const [tone, setTone] = useState("authentic");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/ai/generate-content", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ campaignId, platform, format, tone }),
    });
    const body = await res.json();
    if (!res.ok) setError(body.error?.message ?? "Generation failed");
    else setResult(body);
    setLoading(false);
  }

  async function saveDraft() {
    if (!result) return;
    setError(null);
    setNotice(null);
    const beats = (result.script as { beats: { line: string }[] }).beats.map((beat) => beat.line).join("\n");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          campaignId,
          platform,
          title: String((result.hooks as string[])[0] ?? "Draft"),
          script: beats,
          caption: String((result.captions as string[])[0] ?? ""),
          aiGenerated: true,
          submit: false,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error?.message ?? "Could not save the draft");
        return;
      }
      setNotice("Saved");
    } catch {
      setError("Could not save the draft");
    }
  }

  return (
    <div className="space-y-4">
      <Field label="Joined campaign">
        <select className={inputClass} value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
          {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.title}</option>)}
        </select>
      </Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Platform">
          <select className={inputClass} value={platform} onChange={(e) => setPlatform(e.target.value)}>
            {["tiktok", "instagram", "youtube", "snapchat", "x", "facebook"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Format">
          <select className={inputClass} value={format} onChange={(e) => setFormat(e.target.value)}>
            {["short_video", "story", "carousel", "long_video", "post"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Tone">
          <select className={inputClass} value={tone} onChange={(e) => setTone(e.target.value)}>
            {["authentic", "energetic", "luxury", "funny", "educational"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
      </div>
      <Button data-testid="studio-generate" onClick={generate} disabled={loading || !campaignId}>{loading ? "Writing…" : "Generate"}</Button>
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      {result ? (
        <div className="space-y-3 rounded-xl border border-line p-4">
          {result.source === "fallback" ? <span data-testid="template-mode-badge" className="rounded-full bg-amber-400/15 px-2 py-1 text-xs text-warning">Template mode</span> : <span className="text-xs text-positive">Gemini</span>}
          <h3 className="font-medium">Hooks</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink">{(result.hooks as string[]).map((hook) => <li key={hook}>{hook}</li>)}</ul>
          <h3 className="font-medium">Script</h3>
          <ol className="space-y-2 text-sm">
            {((result.script as { beats: { label: string; line: string; visual: string }[] }).beats).map((beat) => (
              <li key={beat.label}><span className="text-accent">{beat.label}.</span> {beat.line} <span className="text-faint">({beat.visual})</span></li>
            ))}
          </ol>
          <p className="text-sm">{(result.script as { cta: string }).cta}</p>
          <h3 className="font-medium">Captions</h3>
          {(result.captions as string[]).map((caption) => <p key={caption} className="text-sm text-ink">{caption}</p>)}
          <p className="text-sm text-muted">{(result.hashtags as string[]).join(" ")}</p>
          <p className="text-xs text-faint">{String(result.disclosure)}</p>
          <Button variant="ghost" onClick={saveDraft}>Save as draft</Button>
          {notice ? <p className="text-sm text-positive">{notice}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

export function SettingsActions() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <Field label="Current password">
        <input className={inputClass} type="password" minLength={10} autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
      </Field>
      <Field label="New password">
        <input className={inputClass} type="password" minLength={10} autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      </Field>
      <Button onClick={async () => {
        const { authClient } = await import("@/lib/auth-client");
        const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
        setMessage(result.error?.message ?? "Password updated");
      }}>Update password</Button>
      <Button variant="ghost" onClick={async () => {
        await fetch("/api/auth/sign-out", { method: "POST" });
        router.push("/");
        router.refresh();
      }}>Sign out</Button>
      <Button variant="danger" onClick={async () => {
        if (!confirm("Delete this account? This cannot be undone.")) return;
        await fetch("/api/me", { method: "DELETE" });
        router.push("/");
        router.refresh();
      }}>Delete account</Button>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
    </div>
  );
}
