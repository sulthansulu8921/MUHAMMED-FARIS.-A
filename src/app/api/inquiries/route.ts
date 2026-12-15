import { NextResponse } from 'next/server';
import { getInquiriesStore, createInquiryStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  const inquiries = await getInquiriesStore();
  return NextResponse.json(inquiries);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, message: 'Name, email, and message are required' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid email address' }, { status: 400 });
    }

    const inquiry = await createInquiryStore({
      name,
      email,
      phone: typeof body?.phone === 'string' ? body.phone.trim() : '',
      projectType: typeof body?.projectType === 'string' && body.projectType.trim() ? body.projectType.trim() : 'Other',
      budget: typeof body?.budget === 'string' ? body.budget.trim() : '',
      message,
    });
    return NextResponse.json({ success: true, inquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to submit inquiry' }, { status: 500 });
  }
}
