import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { ensureDatabaseReady } from "@/server/bootstrap";

export const dynamic = "force-dynamic";

function publicError(error: unknown) {
  const message = error instanceof Error ? error.message : "Authentication failed";
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://redacted");
}

async function handleAuth(request: Request) {
  try {
    await ensureDatabaseReady();
    const handler = toNextJsHandler(getAuth());
    if (request.method === "POST") return await handler.POST(request);
    return await handler.GET(request);
  } catch (error) {
    console.error("auth route failed", error instanceof Error ? error.stack : error);
    return Response.json({ error: publicError(error) }, { status: 500 });
  }
}

export const GET = handleAuth;
export const POST = handleAuth;
