import { NextResponse } from 'next/server';
import { authFetch } from '../../../../lib/authFetch.server';

export async function GET() {
  try {
    const data = await authFetch('/api/my/songs');
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
