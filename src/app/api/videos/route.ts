import { NextRequest, NextResponse } from 'next/server';
import { listVideos } from '@/lib/google';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('google_access_token')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const folderId = request.nextUrl.searchParams.get('folderId');
    const videos = await listVideos(accessToken, folderId || undefined);

    return NextResponse.json({ videos });
  } catch (error) {
    console.error('List videos error:', error);
    return NextResponse.json(
      { error: 'Failed to list videos' },
      { status: 500 }
    );
  }
}