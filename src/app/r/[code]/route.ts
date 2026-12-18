import { and, eq, gte, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { influencerCodes, linkClicks } from "@/db/schema/influencers";
import { hashIp } from "@/lib/hmac";
import { clickIpSalt } from "@/lib/ip-salt";
import { normalizeCode } from "@/lib/codes";
import { rateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/http-url";
import { BOT_UA, buildDestination } from "@/lib/tracking";

export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code: raw } = await ctx.params;
  const code = normalizeCode(decodeURIComponent(raw));
  const ip = clientAddress(req.headers.get("x-forwarded-for"));
  try {
    await rateLimit(`click:${ip}`, 60, "1 m");
  } catch {
    return new Response("Too Many Requests", { status: 429 });
  }
  const match = await db
    .select({ code: influencerCodes, campaign: campaigns })
    .from(influencerCodes)
    .innerJoin(campaigns, eq(influencerCodes.campaignId, campaigns.id))
    .where(and(eq(influencerCodes.code, code), eq(influencerCodes.isActive, true)))
    .limit(1);
  const row = match[0];
  if (!row) notFound();

  const userAgent = req.headers.get("user-agent");
  let salt: string;
  try {
    salt = clickIpSalt({ salt: process.env.IP_HASH_SALT, nodeEnv: process.env.NODE_ENV });
  } catch {
    return new Response("Server misconfigured", { status: 500 });
  }
  const ipHash = hashIp(salt, ip);
  const bot = BOT_UA.test(userAgent ?? "");
  if (!bot) {
    const since = new Date(Date.now() - 30 * 60 * 1000);
    const recent = await db
      .select({ id: linkClicks.id })
      .from(linkClicks)
      .where(and(eq(linkClicks.codeId, row.code.id), eq(linkClicks.ipHash, ipHash), gte(linkClicks.clickedAt, since)))
      .limit(1);
    const countedUnique = recent.length === 0;
    await db.insert(linkClicks).values({
      codeId: row.code.id,
      ipHash,
      userAgent,
      referer: req.headers.get("referer"),
      countedUnique,
    });
    if (countedUnique) {
      await db
        .update(influencerCodes)
        .set({ clickCount: sql`${influencerCodes.clickCount} + 1` })
        .where(eq(influencerCodes.id, row.code.id));
    }
  }

  let destination: string;
  try {
    destination = buildDestination(row.campaign.destinationUrlTemplate, row.code.code, row.campaign.slug);
  } catch {
    return new Response("Campaign link is not a valid https URL", { status: 400 });
  }
  return new Response(null, {
    status: 302,
    headers: { location: destination, "cache-control": "no-store" },
  });
}
