import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { getEnv } from "@/env";
import { ApiError } from "@/lib/errors";
import { brandWebhookSecret, safeEqual, signWebhook } from "@/lib/hmac";
import { parseMoney } from "@/lib/money";
import { rateLimit } from "@/lib/rate-limit";
import { handle, json } from "@/server/http";
import { SaleEventError, resolveExternalEventId } from "@/lib/sale-events";
import { recordSaleEvent } from "@/server/services/sales";

const eventSchema = z.object({
  type: z.enum(["sale", "refund", "cancel"]),
  orderId: z.string().min(1),
  eventId: z.string().min(1).optional(),
  occurredAt: z.string().datetime(),
  currency: z.string().length(3),
  netAmount: z.string(),
  grossAmount: z.string().optional(),
  discountAmount: z.string().optional(),
  discountCodes: z.array(z.string()).optional(),
});

const bodySchema = z.object({ events: z.array(eventSchema).max(500) });

export const POST = handle(async (req) => {
  const raw = await req.text();
  const slug = req.headers.get("x-yas-brand") ?? "";
  const timestamp = req.headers.get("x-yas-timestamp") ?? "";
  const signature = req.headers.get("x-yas-signature") ?? "";
  const brand = slug
    ? await db.query.brandPartners.findFirst({ where: eq(brandPartners.slug, slug) })
    : null;
  const secret = brand
    ? brandWebhookSecret(getEnv().WEBHOOK_SIGNING_SECRET, brand.id, brand.webhookSecretVersion)
    : "";
  const expected = secret ? signWebhook(secret, timestamp, raw) : "";
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!brand || !signature || !Number.isFinite(age) || age > 300 || !safeEqual(signature, expected)) {
    throw new ApiError(401, "unauthorized", "Invalid signature");
  }
  await rateLimit(`webhook:${brand.id}`, 120, "1 m");
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    throw new ApiError(400, "invalid_request", "Expected JSON");
  }
  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) throw new ApiError(400, "invalid_request", "Invalid request", parsed.error.flatten());

  const results = [];
  for (const event of parsed.data.events) {
    try {
      const eventId = resolveExternalEventId(event.type, event.orderId, event.eventId);
      const result = await recordSaleEvent({
        brandPartnerId: brand.id,
        eventType: event.type,
        source: "webhook",
        externalOrderId: event.orderId,
        externalEventId: eventId,
        occurredAt: new Date(event.occurredAt),
        currency: event.currency,
        amountMinor: parseMoney(event.netAmount, event.currency),
        grossAmountMinor: event.grossAmount ? parseMoney(event.grossAmount, event.currency) : null,
        discountAmountMinor: event.discountAmount ? parseMoney(event.discountAmount, event.currency) : null,
        discountCodes: event.discountCodes ?? [],
        rawPayload: event,
      });
      results.push({ orderId: event.orderId, eventId, status: result.status });
    } catch (error) {
      results.push({
        orderId: event.orderId,
        eventId: event.eventId ?? null,
        status: "error",
        message: error instanceof SaleEventError || error instanceof Error ? error.message : "error",
      });
    }
  }
  const created = results.filter((row) => row.status === "created" || row.status === "needs_review").length;
  const duplicates = results.filter((row) => row.status === "duplicate").length;
  return json({ received: results.length, created, duplicates, results });
});
