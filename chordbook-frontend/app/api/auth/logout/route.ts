import { NextResponse } from 'next/server';
import { clearAuthCookie } from '../../../../lib/authCookie.server';

export async function POST() {
  await clearAuthCookie();
  return NextResponse.json({ ok: true });
}
