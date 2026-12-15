import { NextResponse } from 'next/server';
import { readDB } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = readDB();
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      counts: {
        projects: db.projects.length,
        services: db.services.length,
        gallery: db.gallery.length,
        videography: db.videography.length,
        tools: db.tools.length,
        testimonials: db.testimonials.length,
        inquiries: db.inquiries.length,
        media: db.media.length,
      },
    });
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
