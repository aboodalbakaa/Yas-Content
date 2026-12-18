import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError } from "@/lib/errors";

export { ApiError };

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function handle<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json(
          { error: { code: error.code, message: error.message, details: error.details } },
          { status: error.status },
        );
      }
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: { code: "invalid_request", message: "Invalid request", details: error.flatten() } },
          { status: 400 },
        );
      }
      console.error(error);
      return NextResponse.json(
        { error: { code: "internal", message: "Something went wrong" } },
        { status: 500 },
      );
    }
  };
}

export async function readJson<T>(req: Request, schema: { safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: ZodError } }): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "invalid_request", "Expected JSON");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "invalid_request", "Invalid request", parsed.error.flatten());
  }
  return parsed.data;
}
