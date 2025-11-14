import { NextRequest, NextResponse } from 'next/server';
import { authPost } from '../../../lib/authPost.server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  try {
    const created = await authPost('/api/songs', body, 'POST');
    return NextResponse.json(created);
  } catch (e:any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
