import { NextRequest, NextResponse } from 'next/server';

const cookieName = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export function middleware(request: NextRequest) {
  if (request.cookies.has(cookieName)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  matcher: ['/editor/:path*', '/me', '/my-songs/:path*', '/profile'],
};
