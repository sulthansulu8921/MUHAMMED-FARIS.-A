import { NextResponse } from 'next/server';
import { saveToolStore, deleteToolStore, getToolsStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const tools = await getToolsStore();
    const existing = tools.find((t) => t.id === params.id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Tool not found' }, { status: 404 });
    }
    const body = await request.json();
    const updated = await saveToolStore({
      ...body,
      name: typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
      id: params.id,
    });
    revalidateSitePaths();
    return NextResponse.json({ success: true, tool: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update tool' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteToolStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Tool not found' }, { status: 404 });
    }
    revalidateSitePaths();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete tool' }, { status: 500 });
  }
}
