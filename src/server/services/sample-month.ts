import "server-only";
import { db } from "@/db";
import { influencerCodes } from "@/db/schema/influencers";
import { ApiError } from "@/lib/errors";
import { recordSaleEvent } from "@/server/services/sales";

export async function importSampleMonth() {
  const code = await db.query.influencerCodes.findFirst();
  if (!code) throw new ApiError(404, "not_found", "Add a creator code before importing a sample month");
  const orderId = `SAMPLE-MONTH-${code.code}`;
  return recordSaleEvent({
    brandPartnerId: code.brandPartnerId,
    eventType: "sale",
    source: "manual",
    externalOrderId: orderId,
    externalEventId: orderId,
    occurredAt: new Date("2026-12-01T15:00:00Z"),
    currency: "CAD",
    amountMinor: 8990,
    discountCodes: [code.code],
    rawPayload: { sample: true, code: code.code },
  });
}

export const sampleCsv = `order_id,event_type,occurred_at,currency,net_amount,discount_codes
YAS-CSV-1001,sale,2026-12-02T15:00:00Z,CAD,49.90,MAYA-SAHAJAN15
`;
