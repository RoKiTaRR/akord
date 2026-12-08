import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API = process.env.API_URL_INTERNAL!;
const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json();

    const res = await fetch(`${API}/api/auth/local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
      cache: 'no-store',
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Authentication failed' },
        { status: res.status }
      );
    }

    if (!data?.jwt) {
      return NextResponse.json({ error: 'Invalid response from authentication service' }, { status: 502 });
    }

    const cookieStore = await cookies();
    cookieStore.set({
      name: COOKIE,
      value: data.jwt,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({ user: data.user });
  } catch (error) {
    const status = error instanceof SyntaxError ? 400 : 502;
    const message = error instanceof Error ? error.message : 'Authentication service unavailable';
    return NextResponse.json({ error: message }, { status });
  }
}
