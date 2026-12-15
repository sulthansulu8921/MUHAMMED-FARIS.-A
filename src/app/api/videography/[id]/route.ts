import { NextResponse } from 'next/server';
import { saveVideographyStore, deleteVideographyStore, getVideographyStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const items = await getVideographyStore();
    const existing = items.find((v) => v.id === params.id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Videography item not found' }, { status: 404 });
    }
    const body = await request.json();
    const updated = await saveVideographyStore({
      ...body,
      title: body?.title || existing.title,
      imageUrl: body?.imageUrl || existing.imageUrl,
      id: params.id,
    });
    revalidateSitePaths();
    return NextResponse.json({ success: true, item: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update videography item' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteVideographyStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Videography item not found' }, { status: 404 });
    }
    revalidateSitePaths();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete videography item' }, { status: 500 });
  }
}
