import { NextResponse } from 'next/server';
import { getVideographyStore, saveVideographyStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await getVideographyStore();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.title || !body?.imageUrl) {
      return NextResponse.json(
        { success: false, message: 'Title and imageUrl are required' },
        { status: 400 }
      );
    }
    const item = await saveVideographyStore(body);
    revalidateSitePaths();
    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to create videography item' }, { status: 500 });
  }
}
