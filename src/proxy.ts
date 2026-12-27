import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "adorbit_session";

// Optimistic check only: full session verification happens in the
// dashboard layout. This just keeps logged-out visitors off /dashboard.
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (!hasSession && request.nextUrl.pathname.startsWith("/dashboard")) {
    const url = new URL("/login", request.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
