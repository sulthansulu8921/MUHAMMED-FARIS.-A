import { NextResponse } from 'next/server';
import { deleteMediaFileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import fs from 'fs';
import path from 'path';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const deleted = await deleteMediaFileStore(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Media file not found' }, { status: 404 });
    }

    if (deleted.url && deleted.url.startsWith('/uploads/')) {
      try {
        const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
        const targetPath = path.resolve(process.cwd(), 'public', deleted.url.replace(/^\/+/, ''));
        if (targetPath.startsWith(uploadsDir + path.sep) && fs.existsSync(targetPath)) {
          fs.unlinkSync(targetPath);
        }
      } catch {
        // Ignore read-only unlink errors on serverless
      }
    } else if (
      deleted.url &&
      isSupabaseConfigured() &&
      deleted.url.includes('/storage/v1/object/public/portfolio-media/')
    ) {
      const objectName = deleted.url.split('/storage/v1/object/public/portfolio-media/')[1];
      const client = getSupabaseAdmin();
      if (client && objectName) {
        await client.storage.from('portfolio-media').remove([decodeURIComponent(objectName)]);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete media file' }, { status: 500 });
  }
}
