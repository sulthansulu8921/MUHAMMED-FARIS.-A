import { NextResponse } from 'next/server';
import { getServicesStore, saveServiceStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const services = await getServicesStore();
  return NextResponse.json(services);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ success: false, message: 'Service title is required' }, { status: 400 });
    }
    const service = await saveServiceStore({ ...body, title: body.title.trim() });
    revalidateSitePaths();
    return NextResponse.json({ success: true, service }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to add service' }, { status: 500 });
  }
}
