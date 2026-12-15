import { NextResponse } from 'next/server';
import { getShowreelStore, saveShowreelStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const showreel = await getShowreelStore();
  return NextResponse.json(showreel);
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const updated = await saveShowreelStore(body);
    revalidateSitePaths();
    return NextResponse.json({ success: true, showreel: updated, savedAt: updated.updatedAt });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update showreel' }, { status: 500 });
  }
}
