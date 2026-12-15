import { NextResponse } from 'next/server';
import { getMediaFilesStore, addMediaFileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  const media = await getMediaFilesStore();
  return NextResponse.json(media);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.url || !body?.name) {
      return NextResponse.json({ success: false, message: 'Name and URL are required' }, { status: 400 });
    }
    const isVideo =
      body.type === 'video' || /\.(mp4|mov|webm)$/i.test(String(body.url));
    const media = await addMediaFileStore({
      name: String(body.name).trim(),
      url: String(body.url).trim(),
      size: typeof body.size === 'number' ? body.size : 0,
      type: isVideo ? 'video' : 'image',
      mimeType: body.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg'),
    });
    return NextResponse.json({ success: true, media }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to save media record' }, { status: 500 });
  }
}
