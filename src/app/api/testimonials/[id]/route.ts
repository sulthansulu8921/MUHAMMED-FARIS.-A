import { NextResponse } from 'next/server';
import { saveTestimonialStore, deleteTestimonialStore, getTestimonialsStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const items = await getTestimonialsStore();
    const existing = items.find((t) => t.id === params.id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
    }
    const body = await request.json();
    const updated = await saveTestimonialStore({
      ...body,
      clientName: body?.clientName || existing.clientName,
      review: body?.review || existing.review,
      id: params.id,
    });
    revalidateSitePaths();
    return NextResponse.json({ success: true, item: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update testimonial' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteTestimonialStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Testimonial not found' }, { status: 404 });
    }
    revalidateSitePaths();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete testimonial' }, { status: 500 });
  }
}
