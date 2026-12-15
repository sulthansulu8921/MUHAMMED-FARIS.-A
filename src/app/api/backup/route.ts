import { NextResponse } from 'next/server';
import { readDBAsync, writeDBAsync, DatabaseSchema } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { revalidateSitePaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  const db = await readDBAsync();
  return new NextResponse(JSON.stringify(db, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = (await request.json()) as Partial<DatabaseSchema>;
    if (!body || typeof body !== 'object' || !body.profile || !body.settings) {
      return NextResponse.json(
        { success: false, message: 'Invalid backup JSON structure' },
        { status: 400 }
      );
    }

    const current = await readDBAsync();
    const merged: DatabaseSchema = {
      profile: body.profile || current.profile,
      settings: body.settings || current.settings,
      showreel: body.showreel || current.showreel,
      services: Array.isArray(body.services) ? body.services : current.services,
      projects: Array.isArray(body.projects) ? body.projects : current.projects,
      gallery: Array.isArray(body.gallery) ? body.gallery : current.gallery,
      videography: Array.isArray(body.videography) ? body.videography : current.videography,
      tools: Array.isArray(body.tools) ? body.tools : current.tools,
      testimonials: Array.isArray(body.testimonials) ? body.testimonials : current.testimonials,
      inquiries: Array.isArray(body.inquiries) ? body.inquiries : current.inquiries,
      media: Array.isArray(body.media) ? body.media : current.media,
    };

    await writeDBAsync(merged);
    revalidateSitePaths();
    return NextResponse.json({ success: true, message: 'Portfolio data restored successfully' });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to restore backup' },
      { status: 500 }
    );
  }
}
