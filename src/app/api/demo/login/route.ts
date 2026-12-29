import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { handle } from "@/server/http";
import { z } from "zod";
import { readJson } from "@/server/http";

const bodySchema = z.object({ role: z.enum(["admin", "influencer"]) });

export const POST = handle(async (req) => {
  if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    throw new ApiError(404, "not_found", "Not found");
  }
  await rateLimit(`demo:${req.headers.get("x-forwarded-for") ?? "local"}`, 10, "1 m");
  const body = await readJson(req, bodySchema);
  const email = body.role === "admin" ? "admin@yas-demo.example" : "maya@yas-demo.example";
  const password = body.role === "admin" ? process.env.DEMO_ADMIN_PASSWORD : process.env.DEMO_INFLUENCER_PASSWORD;
  if (!password) throw new ApiError(500, "demo_unconfigured", "Demo password is not configured");
  return auth.api.signInEmail({
    body: { email, password },
    headers: await headers(),
    asResponse: true,
  });
});
