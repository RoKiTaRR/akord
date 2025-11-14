import { NextRequest, NextResponse } from 'next/server';
import { authPost } from '../../../../lib/authPost.server';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  try {
    const updated = await authPost(`/api/songs/${id}`, body, 'PUT');
    return NextResponse.json(updated);
  } catch (e:any) {
    return NextResponse.json({ error: e.message }, { status: 401 });
  }
}
