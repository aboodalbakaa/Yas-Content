import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { importSampleMonth, sampleCsv } from "@/server/services/sample-month";

export const GET = handle(async () => {
  await requireApiRole("admin");
  return new Response(sampleCsv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=yas-sales-template.csv" },
  });
});

export const POST = handle(async () => {
  await requireApiRole("admin");
  return json(await importSampleMonth());
});
