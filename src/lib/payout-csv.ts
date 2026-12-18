export type PayoutCsvRow = {
  name: string;
  email: string;
  province: string;
  campaign: string;
  amount: string;
  status: string;
  reference: string;
};

function cell(value: string) {
  return `"${value.replaceAll("\"", "\"\"")}"`;
}

export function payoutCsv(rows: PayoutCsvRow[]) {
  const header = "Creator Name,Email,Province,Campaign,Currency (CAD),Amount,Status,Reference";
  const lines = rows.map((row) => [row.name, row.email, row.province, row.campaign, "CAD", row.amount, row.status, row.reference].map(cell).join(","));
  return [header, ...lines].join("\n");
}

export function provinceFromCity(city: string | null) {
  const part = city?.split(",").at(-1)?.trim() ?? "";
  return part || "";
}
