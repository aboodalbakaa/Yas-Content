import { describe, expect, it } from "vitest";
import { rateLimit } from "@/lib/rate-limit";
import { assertSalesCsvRowCount } from "@/lib/csv-limit";
import { blankToUndefined } from "@/env";
import { clickIpSalt } from "@/lib/ip-salt";
import { resolveAuthSecret } from "@/lib/auth-secret";
import { clientAddress, isHttpUrl, isHttpsUrl, isSiteImagePath, publicAppOrigin, safePortraitSrc } from "@/lib/http-url";
import { profileSchema } from "@/server/schemas";
import { isReservedAdminEmail } from "@/server/admin-bootstrap";
import { csvCell, payoutCsv } from "@/lib/payout-csv";
import { socialSchema } from "@/server/schemas";
import { buildDestination } from "@/lib/tracking";
import { poolConfig } from "@/lib/pg-config";
import { adminCredentials, adminEnvConfigured, adminEnvProblem } from "@/server/admin-bootstrap";
import { needsCreatorBackfill } from "@/server/creator-roster";
import { assertSeedIdentity, seedIsAllowed } from "@/lib/seed-guard";
import { resolveExternalEventId, SaleEventError, sumAppliedRefunds, holdDaysFromWindow } from "@/lib/sale-events";

describe("refund event ids", () => {
  it("rejects a refund that would reuse the order id", () => {
    expect(() => resolveExternalEventId("refund", "LUM-1", undefined)).toThrow(SaleEventError);
    expect(() => resolveExternalEventId("refund", "LUM-1", "   ")).toThrow(/unique event_id/);
  });

  it("keeps two partial refunds distinct when each has an event id", () => {
    expect(resolveExternalEventId("refund", "LUM-1", "RF-1")).toBe("RF-1");
    expect(resolveExternalEventId("refund", "LUM-1", "RF-2")).toBe("RF-2");
  });

  it("still defaults a sale and a cancel", () => {
    expect(resolveExternalEventId("sale", "LUM-1", undefined)).toBe("LUM-1");
    expect(resolveExternalEventId("cancel", "LUM-1", undefined)).toBe("cancel:LUM-1");
  });
});

describe("applied refunds", () => {
  const parent = "sale-1";
  it("ignores needs-review and unlinked refunds", () => {
    const total = sumAppliedRefunds([
      { amountMinor: 1000, parentSaleEventId: parent, attributionStatus: "attributed", eventType: "refund" },
      { amountMinor: 9000, parentSaleEventId: parent, attributionStatus: "needs_review", eventType: "refund" },
      { amountMinor: 5000, parentSaleEventId: null, attributionStatus: "needs_review", eventType: "refund" },
      { amountMinor: 2000, parentSaleEventId: "other", attributionStatus: "attributed", eventType: "refund" },
    ], parent);
    expect(total).toBe(1000);
  });
});

describe("original hold window", () => {
  it("derives hold days from the sale eligibility date", () => {
    const occurred = new Date("2026-01-01T00:00:00Z");
    const eligible = new Date("2026-01-31T00:00:00Z");
    expect(holdDaysFromWindow(occurred, eligible)).toBe(30);
  });
});

describe("seed guard", () => {
  it("refuses to promote a demo email that belongs to someone else", () => {
    expect(() => assertSeedIdentity("real-user", "demo_admin", "admin@yas-demo.example")).toThrow(/another user/);
    expect(() => assertSeedIdentity("demo_admin", "demo_admin", "admin@yas-demo.example")).not.toThrow();
  });

  it("allows demo data only on a local non-production database", () => {
    expect(seedIsAllowed({ databaseUrl: "postgres://db.example/yas" })).toBe(false);
    expect(seedIsAllowed({ nodeEnv: "production", databaseUrl: "postgres://127.0.0.1/yas" })).toBe(false);
    expect(seedIsAllowed({ nodeEnv: "development", databaseUrl: "postgres://127.0.0.1/yas" })).toBe(true);
    expect(seedIsAllowed({ nodeEnv: "production", databaseUrl: "postgres://db.example/yas" })).toBe(false);
  });
});

describe("auth secret", () => {
  it("keeps an explicit secret and otherwise derives a stable one", () => {
    const explicit = "a".repeat(40);
    expect(resolveAuthSecret({ BETTER_AUTH_SECRET: explicit })).toBe(explicit);
    expect(resolveAuthSecret({ DATABASE_URL: "postgres://db/yas", ADMIN_PASSWORD: "long-enough" })).toBeNull();
  });
});

describe("creator portraits", () => {
  it("backfills placeholder socials and keeps finished profiles", () => {
    expect(needsCreatorBackfill({ avatarUrl: null, socials: [{ url: "https://instagram.example/maya" }] })).toBe(true);
    expect(needsCreatorBackfill({
      avatarUrl: "/images/creators/maya-chen.webp",
      socials: [
        { url: "https://www.instagram.com/maya.chen.glows" },
        { url: "https://www.tiktok.com/@maya.chen.glows" },
      ],
    })).toBe(false);
  });
});

describe("postgres pool", () => {
  it("turns on SSL for a remote database and leaves local connections alone", () => {
    expect(poolConfig("postgres://user:secret@127.0.0.1:5432/yas")).toEqual({
      connectionString: "postgres://user:secret@127.0.0.1:5432/yas",
    });
    expect(poolConfig("postgres://user:secret@db.internal:5432/yas?sslmode=require", {})).toEqual({
      connectionString: "postgres://user:secret@db.internal:5432/yas",
      ssl: { rejectUnauthorized: true },
    });
  });
});

describe("first admin credentials", () => {
  it("requires an email and a password of at least 10 characters", () => {
    expect(adminCredentials({ ADMIN_EMAIL: "ops@yas.example", ADMIN_PASSWORD: "long-enough" })).toEqual({
      email: "ops@yas.example",
      password: "long-enough",
    });
    expect(adminCredentials({ ADMIN_EMAIL: "ops@yas.example", ADMIN_PASSWORD: "short" })).toBeNull();
    expect(adminCredentials({})).toBeNull();
    expect(adminEnvConfigured({ ADMIN_EMAIL: "ops@yas.example", ADMIN_PASSWORD: "x" })).toBe(true);
    expect(adminEnvConfigured({})).toBe(false);
    expect(adminEnvProblem({})).toBe("admin_email_missing");
    expect(adminEnvProblem({ ADMIN_EMAIL: "ops@yas.example", ADMIN_PASSWORD: "short" })).toBe("admin_password_too_short");
  });
});

describe("rate limit without redis", () => {
  it("rejects the request past the window", async () => {
    const key = `unit-${Math.random()}`;
    await rateLimit(key, 2, "1 m");
    await rateLimit(key, 2, "1 m");
    await expect(rateLimit(key, 2, "1 m")).rejects.toThrow(/Too many requests/);
  });
});

describe("hardening", () => {
  it("accepts only http and https social links", () => {
    expect(isHttpUrl("https://instagram.com/maya")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("data:text/html,hi")).toBe(false);
    expect(isHttpsUrl("https://instagram.com/maya")).toBe(true);
    expect(isHttpsUrl("http://instagram.com/maya")).toBe(false);
    expect(socialSchema.safeParse({
      platform: "instagram",
      handle: "maya",
      url: "javascript:alert(1)",
      followers: 1,
    }).success).toBe(false);
    expect(socialSchema.safeParse({
      platform: "instagram",
      handle: "maya",
      url: "http://instagram.com/maya",
      followers: 1,
    }).success).toBe(false);
  });

  it("keeps portraits on this site and blocks the reserved admin email", () => {
    expect(isSiteImagePath("/images/creators/maya-chen.webp")).toBe(true);
    expect(isSiteImagePath("//evil.example/pixel.webp")).toBe(false);
    expect(isSiteImagePath("https://evil.example/pixel.webp")).toBe(false);
    expect(isSiteImagePath("/images/../secret.webp")).toBe(false);
    expect(safePortraitSrc("https://tracker.example/p.gif")).toBeNull();
    expect(profileSchema.safeParse({
      displayName: "Maya",
      handle: "maya.glows",
      languages: [],
      niches: ["beauty"],
      socials: [],
      avatarUrl: "https://tracker.example/p.gif",
    }).success).toBe(false);
    expect(isReservedAdminEmail("Ops@Yas.Example", { ADMIN_EMAIL: "ops@yas.example" })).toBe(true);
    expect(isReservedAdminEmail("maya@creator.example", { ADMIN_EMAIL: "ops@yas.example" })).toBe(false);
  });

  it("never builds a localhost tracking origin in production", () => {
    expect(publicAppOrigin({ NODE_ENV: "production" })).toBe("https://yas-influencer.apps.grok.bot");
    expect(publicAppOrigin({ NODE_ENV: "production", NEXT_PUBLIC_APP_URL: "http://localhost:3000" })).toBe("https://yas-influencer.apps.grok.bot");
    expect(clientAddress("1.1.1.1, 10.0.0.8")).toBe("10.0.0.8");
    expect(() => buildDestination("javascript:alert(1)", "CODE", "slug")).toThrow(/https/);
  });

  it("formats the Canadian payout CSV", () => {
    const csv = payoutCsv([{ name: "Maya Chen", email: "maya@creator.example", province: "ON", campaign: "Sahajan", amount: "$12.00", status: "approved", reference: "PAY-1" }]);
    expect(csv).toContain("HST/GST Registered");
    expect(csv).toContain("CAD");
    expect(csv).toContain("Maya Chen");
  });

  it("neutralizes spreadsheet formulas in CSV cells", () => {
    for (const value of ["=CMD|'/c calc'", "+SUM(1,2)", "-1+1", "@foo", "  =hidden"]) {
      expect(csvCell(value).startsWith(`"'`)).toBe(true);
    }
    const csv = payoutCsv([{ name: "=CMD|'/c calc'", email: "+SUM(1,2)", province: "-1+1", campaign: "@foo", amount: "$12.00", status: "approved", reference: "PAY-1" }]);
    expect(csv).toContain(`"'=CMD|'/c calc'"`);
    expect(csv).toContain(`"'+SUM(1,2)"`);
    expect(csv).toContain(`"'-1+1"`);
    expect(csv).toContain(`"'@foo"`);
  });
});

describe("csv and env polish", () => {
  it("rejects a CSV over 10000 rows", () => {
    expect(() => assertSalesCsvRowCount(10001)).toThrow(/10000/);
    expect(() => assertSalesCsvRowCount(10000)).not.toThrow();
  });

  it("fails closed on a missing production IP salt", () => {
    expect(() => clickIpSalt({ nodeEnv: "production" })).toThrow(/IP_HASH_SALT/);
    expect(clickIpSalt({ nodeEnv: "development" })).toBe("dev-salt");
    expect(clickIpSalt({ salt: "real-salt", nodeEnv: "production" })).toBe("real-salt");
  });

  it("turns blank optional env values into undefined", () => {
    expect(blankToUndefined("")).toBeUndefined();
    expect(blankToUndefined("  ")).toBeUndefined();
    expect(blankToUndefined("set")).toBe("set");
  });
});
