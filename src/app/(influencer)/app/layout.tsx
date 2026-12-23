import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { InfluencerShell } from "@/components/shells";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export const dynamic = "force-dynamic";

export default async function InfluencerLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole("influencer");
  const path = (await headers()).get("x-pathname") ?? "";
  const profile = await db.query.influencerProfiles.findFirst({
    where: eq(influencerProfiles.userId, session.user.id),
  });
  const done = Boolean(profile?.onboardingCompletedAt);
  const allowed = path.startsWith("/app/onboarding") || path.startsWith("/app/settings");
  if (!done && !allowed) redirect("/app/onboarding");
  if (done && path.startsWith("/app/onboarding")) redirect("/app");
  return <InfluencerShell name={profile?.displayName || session.user.name}>{children}</InfluencerShell>;
}
