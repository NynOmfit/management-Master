import { NextResponse, type NextRequest } from "next/server";

// First, cheap gate: no session cookie → login page.
// The real checks (valid session, admin vs staff, record ownership) happen on the server
// in every page and every action — never only here.
const PUBLIC = ["/login", "/avatar", "/api/avatar"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return NextResponse.next();
  if (!request.cookies.get("mm_session")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|icon.svg|favicon.ico|.*\\.(?:woff2?|png|svg|ico)$).*)"],
};
