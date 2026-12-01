import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const ADMIN_SESSION_COOKIE_NAME = "admin_session";
const PORTAL_SESSION_COOKIE_NAME = "portal_session";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.pathname;

  if (url === "/blog/best-dermatologist-coimbatore-hair-loss-treatment") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/blog/best-dermatologist-for-hair-loss-treatment-in-coimbatore";
    return NextResponse.redirect(redirectUrl, 301);
  }

  if (url.startsWith("/portal")) {
    const isLoginPage = url === "/portal/login";
    const sessionCookie = request.cookies.get(PORTAL_SESSION_COOKIE_NAME)?.value;

    if (isLoginPage) {
      if (sessionCookie) {
        return NextResponse.redirect(new URL("/portal", request.url));
      }
      return NextResponse.next();
    }

    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/portal/login", request.url));
    }

    return NextResponse.next();
  }

  if (url.startsWith("/admin")) {
    const sessionCookie = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;

    if (!sessionCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/admin/blogs/:path*",
    "/blog/best-dermatologist-coimbatore-hair-loss-treatment",
    "/portal",
    "/portal/:path*",
  ],
};

