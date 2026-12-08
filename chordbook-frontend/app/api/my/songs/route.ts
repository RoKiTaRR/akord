import { NextResponse } from 'next/server';
import { authFetch } from '../../../../lib/authFetch.server';
import { errorResponse } from '../../../../lib/apiError';

export async function GET() {
  try {
    const data = await authFetch('/api/my/songs');
    return NextResponse.json(data);
  } catch (error) {
    return errorResponse(error);
  }
}
