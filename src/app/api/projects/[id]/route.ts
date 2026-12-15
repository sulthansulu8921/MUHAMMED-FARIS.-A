import { NextResponse } from 'next/server';
import { saveProjectStore, deleteProjectStore, getProjectByIdStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const existing = await getProjectByIdStore(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }
    const body = await request.json();
    const updated = await saveProjectStore({
      ...body,
      title: typeof body?.title === 'string' && body.title.trim() ? body.title.trim() : existing.title,
      id: params.id,
    });
    revalidateSitePaths();
    return NextResponse.json({ success: true, project: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update project' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteProjectStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }
    revalidateSitePaths();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete project' }, { status: 500 });
  }
}
