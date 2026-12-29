export const MAX_SALES_CSV_ROWS = 10_000;

export function assertSalesCsvRowCount(rowCount: number) {
  if (rowCount > MAX_SALES_CSV_ROWS) {
    throw new Error(`CSV has ${rowCount} rows. The limit is ${MAX_SALES_CSV_ROWS}. Split the file and import again.`);
  }
}
