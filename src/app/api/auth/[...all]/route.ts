import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { clientAddress } from "@/lib/http-url";
import { rateLimit } from "@/lib/rate-limit";
import { ApiError } from "@/lib/errors";
import { ensureDatabaseReady } from "@/server/bootstrap";

export const dynamic = "force-dynamic";

function publicError(error: unknown) {
  const message = error instanceof Error ? error.message : "Authentication failed";
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://redacted");
}

async function handleAuth(request: Request) {
  try {
    const path = new URL(request.url).pathname;
    const ip = clientAddress(request.headers.get("x-forwarded-for"));
    if (path.endsWith("/sign-up/email")) {
      await rateLimit(`signup:${ip}`, 8, "1 h");
    }
    if (path.endsWith("/sign-in/email")) {
      await rateLimit(`signin:${ip}`, 20, "1 h");
    }
    await ensureDatabaseReady();
    const handler = toNextJsHandler(getAuth());
    if (request.method === "POST") return await handler.POST(request);
    return await handler.GET(request);
  } catch (error) {
    if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
    console.error("auth route failed", error instanceof Error ? error.stack : error);
    return Response.json({ error: publicError(error) }, { status: 500 });
  }
}

export const GET = handleAuth;
export const POST = handleAuth;
