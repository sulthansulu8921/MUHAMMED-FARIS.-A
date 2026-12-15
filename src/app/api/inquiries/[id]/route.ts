import { NextResponse } from 'next/server';
import { updateInquiryStatusStore, deleteInquiryStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { Inquiry } from '@/lib/types';

const VALID_STATUSES: Inquiry['status'][] = ['NEW', 'CONTACTED', 'IN PROGRESS', 'COMPLETED', 'CLOSED'];

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const { status } = await request.json();
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid inquiry status' }, { status: 400 });
    }
    const updated = await updateInquiryStatusStore(params.id, status);
    if (!updated) {
      return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, inquiry: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to update inquiry status' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteInquiryStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Inquiry not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete inquiry' }, { status: 500 });
  }
}
