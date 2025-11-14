import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const COOKIE = process.env.JWT_COOKIE_NAME || 'strapi_jwt';

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE);
  return NextResponse.json({ ok: true });
}
