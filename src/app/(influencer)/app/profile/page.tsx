import { eq } from "drizzle-orm";
import { OnboardingForm } from "@/components/influencer-actions";
import { Card } from "@/components/ui";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function ProfilePage() {
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      {profile ? (
        <Card>
          <p className="font-medium">{profile.displayName}</p>
          <p className="text-sm text-white/55">@{profile.handle} · {profile.niches.join(", ")}</p>
          <p className="mt-2 text-sm text-white/70">{profile.bio}</p>
        </Card>
      ) : null}
      <OnboardingForm />
    </div>
  );
}
