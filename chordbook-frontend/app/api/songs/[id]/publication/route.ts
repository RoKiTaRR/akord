import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { authPost } from '../../../../../lib/authPost.server';
import { errorResponse } from '../../../../../lib/apiError';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const result = await authPost(`/api/songs/${id}/publication`, body, 'PUT');
    revalidateTag('songs');
    revalidateTag(`song-${id}`);
    revalidatePath('/songs');
    revalidatePath(`/songs/${id}`);
    revalidatePath('/my-songs');
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
