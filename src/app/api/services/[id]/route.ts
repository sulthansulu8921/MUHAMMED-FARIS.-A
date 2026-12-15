import { NextResponse } from 'next/server';
import { saveServiceStore, deleteServiceStore, getServicesStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const services = await getServicesStore();
    const existing = services.find((s) => s.id === params.id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
    }
    const body = await request.json();
    const updated = await saveServiceStore({
      ...body,
      title: typeof body?.title === 'string' && body.title.trim() ? body.title.trim() : existing.title,
      id: params.id,
    });
    revalidateSitePaths();
    return NextResponse.json({ success: true, service: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update service' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteServiceStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 });
    }
    revalidateSitePaths();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete service' }, { status: 500 });
  }
}
