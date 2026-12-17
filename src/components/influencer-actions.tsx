"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, inputClass, textareaClass } from "./ui";

export function JoinActions({ campaignId, joined }: { campaignId: string; joined: boolean }) {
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
        <Button data-testid="join-campaign" disabled={pending} onClick={() => act("join")}>Join & get my code</Button>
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

export type ProfileFormValues = {
  displayName: string;
  handle: string;
  bio: string;
  country: string;
  city: string;
  platform: string;
  socialHandle: string;
  socialUrl: string;
  followers: string;
  engagement: string;
  niches: string;
  languages: string;
  payoutEmail: string;
  avatarUrl: string;
};

const emptyProfile: ProfileFormValues = {
  displayName: "",
  handle: "",
  bio: "",
  country: "US",
  city: "",
  platform: "instagram",
  socialHandle: "",
  socialUrl: "https://instagram.com/",
  followers: "10000",
  engagement: "350",
  niches: "beauty",
  languages: "en",
  payoutEmail: "",
  avatarUrl: "",
};

export function OnboardingForm({ initial }: { initial?: Partial<ProfileFormValues> }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileFormValues>({ ...emptyProfile, ...initial });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function finish() {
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
        primaryPlatform: form.platform,
        payoutEmail: form.payoutEmail || undefined,
        avatarUrl: form.avatarUrl || undefined,
        socials: [{
          platform: form.platform,
          handle: form.socialHandle || form.handle,
          url: form.socialUrl,
          followers: Number(form.followers),
          engagementRateBps: Number(form.engagement),
        }],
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

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Step {step + 1} of 3</p>
      {error ? <p className="text-sm text-negative">{error}</p> : null}
      {step === 0 ? (
        <div className="space-y-3">
          <Field label="Display name"><input className={inputClass} value={form.displayName} onChange={(e) => set("displayName", e.target.value)} /></Field>
          <Field label="Handle"><input className={inputClass} value={form.handle} onChange={(e) => set("handle", e.target.value.toLowerCase())} placeholder="maya.makes" /></Field>
          <Field label="Bio"><textarea className={textareaClass} rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} /></Field>
          <Field label="City"><input className={inputClass} value={form.city} onChange={(e) => set("city", e.target.value)} /></Field>
          <Field label="Portrait URL"><input className={inputClass} value={form.avatarUrl} onChange={(e) => set("avatarUrl", e.target.value)} placeholder="/images/creators/name.webp" /></Field>
        </div>
      ) : null}
      {step === 1 ? (
        <div className="space-y-3">
          <Field label="Primary platform">
            <select className={inputClass} value={form.platform} onChange={(e) => set("platform", e.target.value)}>
              {["tiktok", "instagram", "youtube", "snapchat", "x", "facebook"].map((platform) => <option key={platform}>{platform}</option>)}
            </select>
          </Field>
          <Field label="Social handle"><input className={inputClass} value={form.socialHandle} onChange={(e) => set("socialHandle", e.target.value)} /></Field>
          <Field label="Profile URL"><input className={inputClass} value={form.socialUrl} onChange={(e) => set("socialUrl", e.target.value)} /></Field>
          <Field label="Followers"><input className={inputClass} inputMode="numeric" value={form.followers} onChange={(e) => set("followers", e.target.value)} /></Field>
          <Field label="Engagement (basis points, 350 = 3.50%)"><input className={inputClass} inputMode="numeric" value={form.engagement} onChange={(e) => set("engagement", e.target.value)} /></Field>
        </div>
      ) : null}
      {step === 2 ? (
        <div className="space-y-3">
          <Field label="Niches, comma separated"><input className={inputClass} value={form.niches} onChange={(e) => set("niches", e.target.value)} /></Field>
          <Field label="Languages"><input className={inputClass} value={form.languages} onChange={(e) => set("languages", e.target.value)} /></Field>
          <Field label="Payout email"><input className={inputClass} type="email" value={form.payoutEmail} onChange={(e) => set("payoutEmail", e.target.value)} /></Field>
        </div>
      ) : null}
      <div className="flex gap-2">
        {step > 0 ? <Button variant="ghost" onClick={() => setStep((value) => value - 1)}>Back</Button> : null}
        {step < 2 ? <Button onClick={() => setStep((value) => value + 1)}>Continue</Button> : <Button onClick={finish}>Finish profile</Button>}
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
