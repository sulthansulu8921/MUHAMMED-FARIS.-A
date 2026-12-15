import { NextResponse } from 'next/server';
import { getToolsStore, saveToolStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const tools = await getToolsStore();
  return NextResponse.json(tools);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.name || typeof body.name !== 'string' || !body.name.trim()) {
      return NextResponse.json({ success: false, message: 'Tool name is required' }, { status: 400 });
    }
    const tool = await saveToolStore({ ...body, name: body.name.trim() });
    revalidateSitePaths();
    return NextResponse.json({ success: true, tool }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to add tool' }, { status: 500 });
  }
}
