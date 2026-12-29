import { randomUUID } from "crypto";
import Papa from "papaparse";
import { assertSalesCsvRowCount } from "@/lib/csv-limit";
import { parseMoney } from "@/lib/money";
import { SaleEventError, resolveExternalEventId } from "@/lib/sale-events";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { importSalesRows, type SaleInput } from "@/server/services/sales";

export const POST = handle(async (req) => {
  await requireApiRole("admin");
  const form = await req.formData();
  const file = form.get("file");
  const brandPartnerId = String(form.get("brandPartnerId") ?? "");
  const dryRun = String(form.get("dryRun") ?? "true") !== "false";
  if (!(file instanceof File)) {
    return json({ error: { code: "invalid_request", message: "CSV file is required" } }, 400);
  }
  if (file.size > 5 * 1024 * 1024) {
    return json({ error: { code: "invalid_request", message: "CSV must be 5 MB or smaller" } }, 400);
  }
  const text = await file.text();
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
  try {
    assertSalesCsvRowCount(parsed.data.length);
  } catch (error) {
    return json({ error: { code: "invalid_request", message: error instanceof Error ? error.message : "Too many rows" } }, 400);
  }
  const records = parsed.data;
  const batchId = randomUUID();
  const rows: SaleInput[] = [];
  const errors: { row: number; message: string }[] = [];
  records.forEach((record, index) => {
    const row = index + 2;
    try {
      const currency = (record.currency || record.Currency || "USD").trim();
      const eventType = ((record.event_type || record.eventType || "sale").trim().toLowerCase() || "sale") as SaleInput["eventType"];
      if (!["sale", "refund", "cancel"].includes(eventType)) throw new Error("event_type must be sale, refund, or cancel");
      const orderId = (record.order_id || record.orderId || "").trim();
      if (!orderId) throw new Error("order_id is required");
      const net = record.net_amount || record.netAmount;
      if (!net) throw new Error("net_amount is required");
      const codes = (record.discount_codes || record.discountCodes || "")
        .split(/[;,]/)
        .map((code) => code.trim())
        .filter(Boolean);
      rows.push({
        brandPartnerId,
        eventType,
        source: "csv",
        externalOrderId: orderId,
        externalEventId: resolveExternalEventId(eventType, orderId, record.event_id || record.eventId),
        occurredAt: new Date(record.occurred_at || record.occurredAt || new Date().toISOString()),
        currency,
        amountMinor: parseMoney(net, currency),
        grossAmountMinor: record.gross_amount ? parseMoney(record.gross_amount, currency) : null,
        discountAmountMinor: record.discount_amount ? parseMoney(record.discount_amount, currency) : null,
        discountCodes: codes,
        importBatchId: batchId,
        rawPayload: record,
      });
    } catch (error) {
      const message = error instanceof SaleEventError || error instanceof Error ? error.message : "Invalid row";
      errors.push({ row, message });
    }
  });
  const summary = await importSalesRows({ brandPartnerId, rows, dryRun, errors });
  return json({ ...summary, batchId });
});
