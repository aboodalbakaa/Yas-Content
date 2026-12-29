import { NextResponse } from "next/server";
import { refineRequestSchema } from "@/lib/ai/schema";
import { refineBrief } from "@/lib/ai/gemini";
import { rateLimit } from "@/lib/rate-limit";
import { requireApiRole } from "@/server/auth/guards";
import { handle, readJson } from "@/server/http";

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  await rateLimit(`ai:${session.user.id}`, 8, "1 m");
  await rateLimit(`ai-day:${session.user.id}`, 20, "1 h");
  const body = await readJson(req, refineRequestSchema);
  const result = await refineBrief(body.productName, body.roughBrief, body.platforms);
  return NextResponse.json(
    { source: result.source, model: result.model, ...result.draft },
    { headers: { "x-ai-source": result.source } },
  );
});
