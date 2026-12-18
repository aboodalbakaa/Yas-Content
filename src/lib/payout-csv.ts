export type PayoutCsvRow = {
  name: string;
  email: string;
  province: string;
  campaign: string;
  amount: string;
  status: string;
  reference: string;
  hstRegistered?: string;
  hstNumber?: string;
};

function cell(value: string) {
  return `"${value.replaceAll("\"", "\"\"")}"`;
}

export function payoutCsv(rows: PayoutCsvRow[]) {
  const header = "Creator Name,Email,Province,Campaign,Currency (CAD),Amount,Status,Reference,HST/GST Registered,HST/GST Number";
  const lines = rows.map((row) => [row.name, row.email, row.province, row.campaign, "CAD", row.amount, row.status, row.reference, row.hstRegistered ?? "no", row.hstNumber ?? ""].map(cell).join(","));
  return [header, ...lines].join("\n");
}

export function provinceFromCity(city: string | null) {
  const part = city?.split(",").at(-1)?.trim() ?? "";
  return part || "";
}
