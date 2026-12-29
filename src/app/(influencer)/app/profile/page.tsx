import { eq } from "drizzle-orm";
import { OnboardingForm, type ProfileFormValues, type SocialDraft } from "@/components/influencer-actions";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { normalizeLanguages } from "@/lib/yas-ops";
import { requireRole } from "@/server/auth/guards";

function profileValues(profile: {
  displayName: string;
  handle: string;
  bio: string | null;
  country: string | null;
  city: string | null;
  primaryPlatform: string | null;
  socials: { platform: string; handle: string; url: string; followers: number; engagementRateBps?: number }[];
  totalFollowers: number;
  avgEngagementBps: number;
  niches: string[];
  languages: string[];
  payoutEmail: string | null;
  avatarUrl: string | null;
  hub: string;
  inPerson: boolean;
  hstRegistered: boolean;
  hstNumber: string | null;
}): ProfileFormValues {
  return {
    displayName: profile.displayName,
    handle: profile.handle,
    bio: profile.bio ?? "",
    country: (profile.country ?? "CA").trim() || "CA",
    city: profile.city ?? "",
    socials: (["instagram", "tiktok"] as const).map((platform): SocialDraft => {
      const match = profile.socials.find((item) => item.platform === platform);
      return {
        platform,
        handle: match?.handle ?? "",
        url: match?.url ?? (platform === "tiktok" ? "https://www.tiktok.com/@" : "https://www.instagram.com/"),
        followers: String(match?.followers ?? ""),
        engagement: String(match?.engagementRateBps ?? ""),
      };
    }),
    niches: profile.niches.join(", "),
    languages: (normalizeLanguages(profile.languages).length ? normalizeLanguages(profile.languages) : profile.languages).join(", "),
    payoutEmail: profile.payoutEmail ?? "",
    avatarUrl: profile.avatarUrl ?? "",
    hub: profile.hub,
    inPerson: profile.inPerson ? "yes" : "no",
    hstRegistered: profile.hstRegistered ? "yes" : "no",
    hstNumber: profile.hstNumber ?? "",
  };
}

export default async function ProfilePage() {
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  return (
    <div className="space-y-4">
      <h1 className="h-app">Profile</h1>
      {profile ? (
        <Card>
          <p className="font-medium">{profile.displayName}</p>
          <p className="text-sm text-muted">@{profile.handle} · {profile.niches.join(", ")}</p>
          <p className="mt-2 text-sm text-muted">{profile.bio}</p>
        </Card>
      ) : null}
      <OnboardingForm variant="profile" initial={profile ? profileValues(profile) : undefined} />
    </div>
  );
}
