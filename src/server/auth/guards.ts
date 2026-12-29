import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ApiError } from "@/lib/errors";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export function homeForRole(role: string | null | undefined) {
  return role === "admin" ? "/admin" : "/app";
}

export async function requireRole(role: "admin" | "influencer") {
  const session = await getSession();
  const headerStore = await headers();
  const path = headerStore.get("x-pathname") || (role === "admin" ? "/admin" : "/app");
  if (!session) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (session.user.role !== role) redirect(homeForRole(session.user.role));
  return session;
}

export async function requireApiRole(role?: "admin" | "influencer") {
  const session = await getSession();
  if (!session) throw new ApiError(401, "unauthorized", "Sign in required");
  if (role && session.user.role !== role) {
    throw new ApiError(403, "forbidden", "You do not have access to this action");
  }
  return session;
}
