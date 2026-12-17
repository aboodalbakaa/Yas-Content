import { createHash, randomBytes } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "../src/db";
import { accounts, users } from "../src/db/schema/auth";
import { brandPartners } from "../src/db/schema/brands";
import { campaigns } from "../src/db/schema/campaigns";
import { contentSubmissions } from "../src/db/schema/content";
import { campaignAssignments, influencerCodes, influencerProfiles, linkClicks, type SocialAccount } from "../src/db/schema/influencers";
import { kpiSnapshots } from "../src/db/schema/kpi";
import { payoutLedger } from "../src/db/schema/ledger";
import { notifications } from "../src/db/schema/notifications";
import { salesEvents } from "../src/db/schema/sales";
import { recordSaleEvent } from "../src/server/services/sales";
import { assertSeedIdentity, seedIsAllowed } from "../src/lib/seed-guard";

function uuidFromKey(key: string) {
  const chars = createHash("sha256").update(`yas:${key}`).digest("hex").slice(0, 32).split("");
  chars[12] = "4";
  chars[16] = "a";
  const s = chars.join("");
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const brands = [
  { slug: "lumora-skin", name: "Lumora Skin (Demo)", currency: "USD", rate: 1500, code: "LUMORAVIP", site: "https://lumora.example" },
  { slug: "kinetik-fuel", name: "Kinetik Fuel (Demo)", currency: "USD", rate: 1200, code: "KINETIK10", site: "https://kinetik.example" },
  { slug: "nordhaven-coffee", name: "Nordhaven Coffee Co. (Demo)", currency: "USD", rate: 1000, code: "NORDHAVEN", site: "https://nordhaven.example" },
  { slug: "aurelia-home", name: "Aurelia Home Fragrance (Demo)", currency: "USD", rate: 1800, code: "AURELIA20", site: "https://aurelia.example" },
];

const campaignDefs = [
  { slug: "glow-serum-launch", brand: "lumora-skin", title: "Glow Serum Launch", product: "Glow Serum", platforms: ["tiktok", "instagram"] as const, split: 4000, discount: 15, status: "active" as const, path: "/products/glow-serum" },
  { slug: "kinetik-summer-push", brand: "kinetik-fuel", title: "Kinetik Pre-Workout Summer Push", product: "Pre-Workout", platforms: ["tiktok", "youtube"] as const, split: 3500, discount: 10, status: "active" as const, path: "/products/pre-workout" },
  { slug: "nordhaven-cold-brew", brand: "nordhaven-coffee", title: "Nordhaven Cold Brew Week", product: "Cold Brew", platforms: ["instagram", "snapchat"] as const, split: 4500, discount: 10, status: "active" as const, path: "/products/cold-brew" },
  { slug: "aurelia-gift-guide", brand: "aurelia-home", title: "Aurelia Candle Gift Guide", product: "Candle", platforms: ["instagram", "youtube"] as const, split: 4000, discount: 20, status: "active" as const, path: "/products/candle" },
  { slug: "lumora-barrier-waitlist", brand: "lumora-skin", title: "Barrier Cream Waitlist", product: "Barrier Cream", platforms: ["instagram"] as const, split: 4000, discount: 10, status: "draft" as const, path: "/products/barrier" },
  { slug: "kinetik-winter-drop", brand: "kinetik-fuel", title: "Winter Shaker Drop", product: "Shaker", platforms: ["tiktok"] as const, split: 3000, discount: 10, status: "ended" as const, path: "/products/shaker" },
];

const creators = [
  { handle: "maya.makes.demo", name: "Maya Chen (Demo)", email: "maya@yas-demo.example", niche: ["beauty"], platform: "instagram" as const, followers: 180000, er: 420 },
  { handle: "jonah.lifts.demo", name: "Jonah Hale (Demo)", email: "jonah@yas-demo.example", niche: ["fitness"], platform: "tiktok" as const, followers: 640000, er: 310 },
  { handle: "lina.eats.demo", name: "Lina Ortega (Demo)", email: "lina@yas-demo.example", niche: ["food"], platform: "instagram" as const, followers: 92000, er: 510 },
  { handle: "noor.nests.demo", name: "Noor Rahman (Demo)", email: "noor@yas-demo.example", niche: ["home"], platform: "youtube" as const, followers: 54000, er: 280 },
  { handle: "theo.clicks.demo", name: "Theo Park (Demo)", email: "theo@yas-demo.example", niche: ["tech"], platform: "youtube" as const, followers: 210000, er: 180 },
  { handle: "sasha.moves.demo", name: "Sasha Brooks (Demo)", email: "sasha@yas-demo.example", niche: ["fitness"], platform: "tiktok" as const, followers: 88000, er: 640 },
  { handle: "priya.glow.demo", name: "Priya Shah (Demo)", email: "priya@yas-demo.example", niche: ["beauty"], platform: "snapchat" as const, followers: 8000, er: 950 },
  { handle: "omar.brew.demo", name: "Omar Haddad (Demo)", email: "omar@yas-demo.example", niche: ["food", "lifestyle"], platform: "instagram" as const, followers: 41000, er: 390 },
];

function passwordOrRandom(name: string) {
  const existing = process.env[name];
  if (existing) return { password: existing, generated: false };
  const password = randomBytes(18).toString("base64url");
  console.log(`${name}=${password}`);
  return { password, generated: true };
}

async function upsertUser(id: string, name: string, email: string, role: "admin" | "influencer", password: string) {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  assertSeedIdentity(existing[0]?.id, id, email);
  if (!existing[0]) {
    await db.insert(users).values({ id, name, email, emailVerified: true, role });
  } else {
    await db.update(users).set({ name, role, updatedAt: new Date() }).where(eq(users.id, id));
  }
  const hash = await hashPassword(password);
  await db.insert(accounts).values({
    id: `acc_${id}`,
    accountId: id,
    providerId: "credential",
    userId: id,
    password: hash,
  }).onConflictDoUpdate({
    target: accounts.id,
    set: { password: hash, accountId: id, userId: id, updatedAt: new Date() },
  });
  return id;
}

export async function seed(options?: { bootstrapEmpty?: boolean }) {
  if (!options?.bootstrapEmpty && !seedIsAllowed({
    nodeEnv: process.env.NODE_ENV,
    allowDemoSeed: process.env.ALLOW_DEMO_SEED,
    databaseUrl: process.env.DATABASE_URL,
  })) {
    throw new Error("Refusing to seed. Set ALLOW_DEMO_SEED=true for production or any non-local database.");
  }
  const adminPassword = passwordOrRandom("DEMO_ADMIN_PASSWORD");
  const creatorPassword = passwordOrRandom("DEMO_INFLUENCER_PASSWORD");
  const adminId = await upsertUser("demo_admin", "YAS Admin (Demo)", "admin@yas-demo.example", "admin", adminPassword.password);
  const rand = mulberry32(20261217);
  const today = new Date();
  today.setUTCHours(12, 0, 0, 0);

  for (const brand of brands) {
    const id = uuidFromKey(`brand:${brand.slug}`);
    await db.insert(brandPartners).values({
      id,
      name: brand.name,
      slug: brand.slug,
      website: brand.site,
      logoUrl: `/demo/${brand.slug}.svg`,
      contactName: "Partnerships (Demo)",
      contactEmail: `hello@${brand.slug}.example`,
      status: "active",
      currency: brand.currency,
      defaultYasRateBps: brand.rate,
      masterDiscountCode: brand.code,
      masterAffiliateUrl: `${brand.site}/discount/${brand.code}`,
      createdById: adminId,
    }).onConflictDoUpdate({
      target: brandPartners.slug,
      set: { name: brand.name, defaultYasRateBps: brand.rate, masterDiscountCode: brand.code, updatedAt: new Date() },
    });
  }

  for (const item of campaignDefs) {
    const brandId = uuidFromKey(`brand:${item.brand}`);
    const brand = brands.find((row) => row.slug === item.brand)!;
    await db.insert(campaigns).values({
      id: uuidFromKey(`campaign:${item.slug}`),
      brandPartnerId: brandId,
      title: item.title,
      slug: item.slug,
      productName: item.product,
      productUrl: `${brand.site}${item.path}`,
      productImageUrl: `/demo/${item.brand}.svg`,
      brief: `${item.product} from ${brand.name}. Show the product in a real routine, mention the ${item.discount}% offer, and keep every claim inside this note.`,
      keyMessages: [`Show ${item.product} clearly`, `Mention the ${item.discount}% code`, "Invite a save without promising results"],
      dos: ["Use #ad", "Show the product in hand", "Read the code once"],
      donts: ["No medical or income claims", "No competitor attacks"],
      platforms: [...item.platforms],
      status: item.status,
      currency: "USD",
      yasRateBps: brand.rate,
      influencerSplitBps: item.split,
      customerDiscountPct: item.discount,
      masterDiscountCode: brand.code,
      destinationUrlTemplate: `${brand.site}/discount/{code}?redirect=${item.path}`,
      holdDays: 30,
      createdById: adminId,
    }).onConflictDoUpdate({
      target: campaigns.slug,
      set: { title: item.title, status: item.status, brief: `${item.product} from ${brand.name}. Show the product in a real routine, mention the ${item.discount}% offer, and keep every claim inside this note.`, updatedAt: new Date() },
    });
  }

  const activeCampaigns = campaignDefs.filter((item) => item.status === "active");
  for (const creator of creators) {
    const userId = await upsertUser(uuidFromKey(`user:${creator.handle}`), creator.name, creator.email, "influencer", creatorPassword.password);
    const socials: SocialAccount[] = [{
      platform: creator.platform,
      handle: creator.handle,
      url: `https://${creator.platform}.example/${creator.handle}`,
      followers: creator.followers,
      engagementRateBps: creator.er,
    }];
    await db.insert(influencerProfiles).values({
      id: uuidFromKey(`profile:${creator.handle}`),
      userId,
      displayName: creator.name,
      handle: creator.handle,
      bio: `${creator.niche[0]} creator working with YAS Marketing campaigns.`,
      country: "US",
      city: "Austin",
      languages: ["en"],
      niches: creator.niche,
      primaryPlatform: creator.platform,
      socials,
      totalFollowers: creator.followers,
      avgEngagementBps: creator.er,
      payoutEmail: creator.email,
      onboardingCompletedAt: new Date(today.getTime() - 80 * 86400000),
    }).onConflictDoUpdate({
      target: influencerProfiles.handle,
      set: { displayName: creator.name, totalFollowers: creator.followers, avgEngagementBps: creator.er, userId, updatedAt: new Date() },
    });
  }

  const profiles = await db.select().from(influencerProfiles);
  const profileByHandle = new Map(profiles.map((row) => [row.handle, row]));
  let assignmentCount = 0;
  for (const creator of creators) {
    const profile = profileByHandle.get(creator.handle)!;
    for (const [index, campaign] of activeCampaigns.entries()) {
      const joined = creator.handle === "maya.makes.demo" ? index < 3 : (index + creator.handle.length) % 3 !== 0;
      const status = joined ? "joined" : index % 5 === 0 ? "declined" : "invited";
      if (assignmentCount >= 22 && status !== "joined") continue;
      const id = uuidFromKey(`asg:${campaign.slug}:${creator.handle}`);
      await db.insert(campaignAssignments).values({
        id,
        campaignId: uuidFromKey(`campaign:${campaign.slug}`),
        influencerId: profile.id,
        status,
        invitedById: adminId,
        respondedAt: status === "invited" ? null : new Date(today.getTime() - 20 * 86400000),
      }).onConflictDoUpdate({
        target: [campaignAssignments.campaignId, campaignAssignments.influencerId],
        set: { status, updatedAt: new Date() },
      });
      assignmentCount += 1;
      if (status !== "joined") continue;
      const campaignRow = campaignDefs.find((item) => item.slug === campaign.slug)!;
      const brand = brands.find((item) => item.slug === campaignRow.brand)!;
      const { buildInfluencerCode } = await import("../src/lib/codes");
      const code = buildInfluencerCode(creator.handle, campaignRow.product, campaignRow.discount);
      await db.insert(influencerCodes).values({
        id: uuidFromKey(`code:${code}`),
        code,
        assignmentId: id,
        campaignId: uuidFromKey(`campaign:${campaign.slug}`),
        influencerId: profile.id,
        brandPartnerId: uuidFromKey(`brand:${brand.slug}`),
        masterDiscountCode: brand.code,
        yasRateBps: brand.rate,
        influencerSplitBps: campaignRow.split,
        customerDiscountPct: campaignRow.discount,
        isActive: true,
        provisionedInStoreAt: rand() > 0.15 ? new Date(today.getTime() - 10 * 86400000) : null,
      }).onConflictDoUpdate({
        target: influencerCodes.code,
        set: { isActive: true, updatedAt: new Date() },
      });
    }
  }

  const seedCampaignIds = new Set(campaignDefs.map((item) => uuidFromKey(`campaign:${item.slug}`)));
  const codes = (await db.select().from(influencerCodes).orderBy(asc(influencerCodes.code)))
    .filter((code) => seedCampaignIds.has(code.campaignId));
  const submissions = ["draft", "submitted", "approved", "live", "changes_requested"] as const;
  for (let i = 0; i < 30; i += 1) {
    const code = codes[i % codes.length]!;
    const status = submissions[i % submissions.length]!;
    await db.insert(contentSubmissions).values({
      id: uuidFromKey(`sub:${i}`),
      assignmentId: code.assignmentId,
      campaignId: code.campaignId,
      influencerId: code.influencerId,
      platform: i % 2 === 0 ? "tiktok" : "instagram",
      title: `Demo post ${i + 1}`,
      script: "Hook, proof, offer, disclosure.",
      caption: "Paid partnership. #ad",
      postUrl: status === "live" ? `https://social.example/p/${i}` : null,
      aiGenerated: i % 2 === 0,
      status,
      submittedAt: status === "draft" ? null : new Date(today.getTime() - i * 86400000),
    }).onConflictDoNothing();
  }

  const kpiRows = [];
  for (const profile of profiles) {
    for (let day = 0; day < 90; day += 1) {
      const captured = new Date(today.getTime() - day * 86400000).toISOString().slice(0, 10);
      const growth = 1 + (90 - day) * 0.002;
      kpiRows.push({
        id: uuidFromKey(`kpi:${profile.id}:${captured}`),
        influencerId: profile.id,
        platform: profile.primaryPlatform ?? "instagram",
        capturedOn: captured,
        followers: Math.round(profile.totalFollowers * growth * (0.98 + rand() * 0.04)),
        views: Math.round(profile.totalFollowers * 0.08 * (0.6 + rand())),
        likes: Math.round(profile.totalFollowers * 0.01 * rand()),
        comments: Math.round(20 * rand()),
        shares: Math.round(10 * rand()),
        saves: Math.round(12 * rand()),
        clicks: Math.round(30 * rand()),
        source: "seed" as const,
      });
    }
  }
  for (let i = 0; i < kpiRows.length; i += 200) {
    await db.insert(kpiSnapshots).values(kpiRows.slice(i, i + 200)).onConflictDoNothing();
  }

  await db.delete(linkClicks).where(inArray(linkClicks.codeId, codes.map((code) => code.id)));
  const clickRows = [];
  for (let i = 0; i < 6000; i += 1) {
    const code = codes[Math.floor(rand() * codes.length)]!;
    const clickedAt = new Date(today.getTime() - Math.floor(rand() * 60) * 86400000 - Math.floor(rand() * 86400000));
    clickRows.push({
      codeId: code.id,
      clickedAt,
      ipHash: createHash("sha256").update(`seed-ip-${Math.floor(rand() * 1800)}`).digest("hex"),
      userAgent: "demo",
      countedUnique: rand() > 0.25,
    });
  }
  for (let i = 0; i < clickRows.length; i += 500) {
    await db.insert(linkClicks).values(clickRows.slice(i, i + 500));
  }
  for (const code of codes) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(linkClicks).where(and(eq(linkClicks.codeId, code.id), eq(linkClicks.countedUnique, true)));
    await db.update(influencerCodes).set({ clickCount: Number(count) }).where(eq(influencerCodes.id, code.id));
  }

  const orderBase = 450;
  for (let i = 0; i < orderBase; i += 1) {
    const occurredAt = new Date(today.getTime() - (i % 75) * 86400000);
    const net = 2000 + ((i * 137) % 18000);
    let kind: "attributed" | "house" | "none" | "fx" | "orphan" = "attributed";
    if (i === 0) kind = "fx";
    else if (i === 1) kind = "orphan";
    else if (i % 10 === 0) kind = "house";
    else if (i % 14 === 0) kind = "none";
    const code = codes[i % codes.length]!;
    const brandId = kind === "house" ? uuidFromKey("brand:lumora-skin") : code.brandPartnerId;
    const discountCodes = kind === "attributed" ? [code.code] : kind === "house" ? ["LUMORAVIP"] : kind === "none" ? ["NOMATCH"] : [code.code];
    if (kind === "orphan") {
      await recordSaleEvent({
        brandPartnerId: brandId,
        eventType: "refund",
        source: "seed",
        externalOrderId: "SEED-ORPHAN",
        externalEventId: "SEED-ORPHAN-RF",
        occurredAt,
        currency: "USD",
        amountMinor: 500,
        discountCodes: [],
      });
      continue;
    }
    await recordSaleEvent({
      brandPartnerId: brandId,
      eventType: "sale",
      source: "seed",
      externalOrderId: `SEED-${String(i).padStart(4, "0")}`,
      externalEventId: `SEED-${String(i).padStart(4, "0")}`,
      occurredAt,
      currency: kind === "fx" ? "EUR" : "USD",
      amountMinor: net,
      grossAmountMinor: net + 500,
      discountAmountMinor: 500,
      discountCodes,
    });
    if (kind === "attributed" && i % 12 === 0) {
      await recordSaleEvent({
        brandPartnerId: brandId,
        eventType: "refund",
        source: "seed",
        externalOrderId: `SEED-${String(i).padStart(4, "0")}`,
        externalEventId: `SEED-RF-${String(i).padStart(4, "0")}`,
        occurredAt: new Date(occurredAt.getTime() + 3 * 86400000),
        currency: "USD",
        amountMinor: Math.floor(net / 3),
        discountCodes: [code.code],
      });
    }
  }

  const seeded = await db.select().from(salesEvents).where(eq(salesEvents.source, "seed"));
  for (const sale of seeded) {
    const ageDays = (today.getTime() - sale.occurredAt.getTime()) / 86400000;
    const status = ageDays > 60 ? "paid" : ageDays > 30 ? "approved" : "pending";
    await db.update(payoutLedger).set({
      status,
      approvedAt: status === "pending" ? null : sale.occurredAt,
      paidAt: status === "paid" ? sale.occurredAt : null,
      payoutReference: status === "paid" ? `DEMO-PAYOUT-${sale.externalOrderId}` : null,
      updatedAt: new Date(),
    }).where(eq(payoutLedger.saleEventId, sale.id));
  }

  const everyone = await db.select({ id: users.id }).from(users);
  await db.delete(notifications).where(inArray(notifications.userId, everyone.map((row) => row.id)));
  const notes = everyone.flatMap((user) => [
    { userId: user.id, type: "system" as const, title: "Welcome to YAS", body: "Your demo workspace is ready." },
    { userId: user.id, type: "campaign_invite" as const, title: "Campaign pushed", body: "A YAS campaign is waiting.", href: "/app/campaigns" },
    { userId: user.id, type: "sale_attributed" as const, title: "Sale attributed", body: "A code matched an order." },
    { userId: user.id, type: "payout_approved" as const, title: "Payout approved", body: "An entry cleared the hold window.", href: "/app/earnings" },
    { userId: user.id, type: "campaign_update" as const, title: "Brief updated", body: "Review the latest key messages." },
  ]);
  await db.insert(notifications).values(notes);

  const [counts] = await db.select({
    brands: sql<number>`(select count(*) from brand_partners)::int`,
    campaigns: sql<number>`(select count(*) from campaigns)::int`,
    influencers: sql<number>`(select count(*) from influencer_profiles)::int`,
    codes: sql<number>`(select count(*) from influencer_codes)::int`,
    sales: sql<number>`(select count(*) from sales_events)::int`,
    ledger: sql<number>`(select count(*) from payout_ledger)::int`,
    clicks: sql<number>`(select count(*) from link_clicks)::int`,
  }).from(users).limit(1);
  console.log(JSON.stringify({ ...counts, adminPrinted: adminPassword.generated, influencerPrinted: creatorPassword.generated }));
}

const entry = process.argv[1] ?? "";
if (entry.includes("seed.ts")) {
  seed().then(() => process.exit(0)).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
