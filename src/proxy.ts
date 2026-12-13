import { NextResponse, type NextRequest } from "next/server";

// Optimistic only: no session cookie → back to the gate. The real check is dal.verifySession().
const OPEN = /^\/library(\/?$|\/(sign-in|denied|about|auth)(\/|$))/;

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (OPEN.test(pathname) || req.cookies.has("lib_session")) return NextResponse.next();
  if (pathname.startsWith("/library/img/") || pathname.startsWith("/library/search") || pathname.startsWith("/library/export"))
    return new NextResponse(null, { status: 401 });
  return NextResponse.redirect(new URL("/library", req.url));
}

export const config = { matcher: "/library/:path*" };
