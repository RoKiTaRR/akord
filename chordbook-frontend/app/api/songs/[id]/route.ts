import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { authPost } from '../../../../lib/authPost.server';
import { errorResponse } from '../../../../lib/apiError';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await authPost(`/api/songs/${id}`, body, 'PUT');
    revalidateTag('songs');
    revalidateTag(`song-${id}`);
    revalidatePath('/songs');
    revalidatePath(`/songs/${id}`);
    return NextResponse.json(updated);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await authPost(`/api/songs/${id}`, undefined, 'DELETE');
    revalidateTag('songs');
    revalidateTag(`song-${id}`);
    revalidatePath('/songs');
    revalidatePath(`/songs/${id}`);
    return NextResponse.json(deleted);
  } catch (error) {
    return errorResponse(error);
  }
}
