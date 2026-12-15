import { NextResponse } from 'next/server';
import { getProjectsStore, saveProjectStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const projects = await getProjectsStore();
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    if (!body?.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ success: false, message: 'Project title is required' }, { status: 400 });
    }
    const newProject = await saveProjectStore({ ...body, title: body.title.trim() });
    revalidateSitePaths();
    return NextResponse.json({ success: true, project: newProject }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to create project' }, { status: 500 });
  }
}
