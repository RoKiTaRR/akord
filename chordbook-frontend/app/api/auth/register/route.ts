import { NextResponse } from 'next/server';
import { setAuthCookie } from '../../../../lib/authCookie.server';

const API = process.env.API_URL_INTERNAL;

export async function POST(request: Request) {
  try {
    if (!API) {
      return NextResponse.json({ error: 'API_URL_INTERNAL is not configured' }, { status: 500 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { username, email, password } = body as {
      username?: unknown;
      email?: unknown;
      password?: unknown;
    };
    if (
      typeof username !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      return NextResponse.json({ error: 'Invalid registration details' }, { status: 400 });
    }

    const response = await fetch(`${API}/api/auth/local/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username.trim(),
        email: email.trim(),
        password,
      }),
      cache: 'no-store',
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Registration failed' },
        { status: response.status }
      );
    }

    if (!data?.jwt || !data?.user) {
      return NextResponse.json(
        { error: 'Invalid response from authentication service' },
        { status: 502 }
      );
    }

    await setAuthCookie(data.jwt);
    return NextResponse.json({ user: data.user }, { status: 201 });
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
