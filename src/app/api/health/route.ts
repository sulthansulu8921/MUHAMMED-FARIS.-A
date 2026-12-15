import { NextResponse } from 'next/server';
import { getStorageStatus, readDBAsync } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [db, storage] = await Promise.all([readDBAsync(), getStorageStatus()]);
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      storage,
      auth: {
        customAdminEmailSet: Boolean(process.env.ADMIN_EMAIL),
        customAdminPasswordSet: Boolean(process.env.ADMIN_PASSWORD),
        customSessionSecretSet: Boolean(process.env.ADMIN_SESSION_SECRET),
      },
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
