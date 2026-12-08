import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { authPost } from '../../../lib/authPost.server';
import { errorResponse } from '../../../lib/apiError';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await authPost('/api/songs', body, 'POST');
    const song = created?.data?.data ?? created?.data;
    revalidateTag('songs');
    revalidatePath('/songs');
    if (song?.id) {
      revalidateTag(`song-${song.id}`);
      revalidatePath(`/songs/${song.id}`);
    }
    return NextResponse.json(created);
  } catch (error) {
    return errorResponse(error);
  }
}
