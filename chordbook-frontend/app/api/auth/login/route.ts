import { NextResponse } from 'next/server';
import { setAuthCookie } from '../../../../lib/authCookie.server';

const API = process.env.API_URL_INTERNAL;

export async function POST(req: Request) {
  try {
    if (!API) {
      return NextResponse.json({ error: 'API_URL_INTERNAL is not configured' }, { status: 500 });
    }

    const body: unknown = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { identifier, password } = body as {
      identifier?: unknown;
      password?: unknown;
    };
    if (typeof identifier !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Identifier and password are required' }, { status: 400 });
    }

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

    await setAuthCookie(data.jwt);

    return NextResponse.json({ user: data.user });
  } catch (error) {
    const status = error instanceof SyntaxError ? 400 : 502;
    const message =
      error instanceof SyntaxError
        ? 'Invalid JSON body'
        : error instanceof Error
          ? error.message
          : 'Authentication service unavailable';
    return NextResponse.json({ error: message }, { status });
  }
}
