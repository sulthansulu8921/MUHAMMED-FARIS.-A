import { NextResponse } from 'next/server';
import { getTestimonialsStore, saveTestimonialStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await getTestimonialsStore();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.clientName || !body?.review) {
      return NextResponse.json(
        { success: false, message: 'Client name and review are required' },
        { status: 400 }
      );
    }
    const item = await saveTestimonialStore(body);
    revalidateSitePaths();
    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to create testimonial' }, { status: 500 });
  }
}
