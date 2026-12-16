import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * First gate only: sends visitors without a session cookie to the login page, including for /admin paths that do not exist.
 * It cannot verify the token, so every page and Server Action still calls requireAdmin() (src/server/admin.ts).
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login" || pathname === "/admin/login/") return NextResponse.next();
  const has = req.cookies.has("authjs.session-token") || req.cookies.has("__Secure-authjs.session-token");
  if (has) return NextResponse.next();
  return NextResponse.redirect(new URL("/admin/login/", req.url));
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
