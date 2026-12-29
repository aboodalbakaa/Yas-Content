import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  try {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete("x-pathname");
    requestHeaders.set("x-pathname", request.nextUrl.pathname);
    if (!getSessionCookie(request)) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  } catch {
    return NextResponse.next();
  }
}

export const config = { matcher: ["/app/:path*", "/admin/:path*"] };
