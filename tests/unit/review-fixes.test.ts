import { describe, expect, it } from "vitest";
import { rateLimit } from "@/lib/rate-limit";
import { assertSalesCsvRowCount } from "@/lib/csv-limit";
import { blankToUndefined } from "@/env";
import { clickIpSalt } from "@/lib/ip-salt";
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

  it("does not treat a missing NODE_ENV as permission to seed a remote database", () => {
    expect(seedIsAllowed({ databaseUrl: "postgres://db.example/yas" })).toBe(false);
    expect(seedIsAllowed({ nodeEnv: "production", databaseUrl: "postgres://127.0.0.1/yas" })).toBe(false);
    expect(seedIsAllowed({ nodeEnv: "development", databaseUrl: "postgres://127.0.0.1/yas" })).toBe(true);
    expect(seedIsAllowed({ allowDemoSeed: "true", nodeEnv: "production", databaseUrl: "postgres://db.example/yas" })).toBe(true);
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
