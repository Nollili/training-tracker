import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  AUTH_ADMIN_ONLY_PREFIXES,
  AUTH_PROTECTED_PREFIXES
} from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/tokens";

function startsWithPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const payload = accessToken ? await verifyAccessToken(accessToken) : null;

  if ((pathname === "/login" || pathname === "/register") && payload) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (startsWithPrefix(pathname, AUTH_PROTECTED_PREFIXES) && !payload) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (payload && startsWithPrefix(pathname, AUTH_ADMIN_ONLY_PREFIXES) && payload.role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
