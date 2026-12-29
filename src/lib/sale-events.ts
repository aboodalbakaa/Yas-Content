export type SaleEventType = "sale" | "refund" | "cancel";

export class SaleEventError extends Error {}

/** Sales may default the event id to the order id. Refunds must name their own id. */
export function resolveExternalEventId(type: SaleEventType, orderId: string, eventId?: string | null): string {
  const explicit = eventId?.trim();
  if (type === "refund") {
    if (!explicit) {
      throw new SaleEventError("Refunds require a unique event_id so a second partial refund is not dropped");
    }
    return explicit;
  }
  if (explicit) return explicit;
  if (type === "cancel") return `cancel:${orderId}`;
  return orderId;
}

export type AppliedRefund = {
  amountMinor: number;
  parentSaleEventId: string | null;
  attributionStatus: string;
  eventType: string;
};

/** Refunds count only after they are linked to the original sale and not left in review. */
export function sumAppliedRefunds(rows: AppliedRefund[], parentSaleEventId: string): number {
  return rows.reduce((sum, row) => {
    const applied =
      (row.eventType === "refund" || row.eventType === "cancel") &&
      row.parentSaleEventId === parentSaleEventId &&
      row.attributionStatus !== "needs_review";
    return applied ? sum + row.amountMinor : sum;
  }, 0);
}

export function holdDaysFromWindow(occurredAt: Date, eligibleAt: Date): number {
  const days = Math.round((eligibleAt.getTime() - occurredAt.getTime()) / 86_400_000);
  return Math.max(0, days);
}

export function eligibleAtFromHold(occurredAt: Date, holdDays: number): Date {
  return new Date(occurredAt.getTime() + holdDays * 86_400_000);
}
