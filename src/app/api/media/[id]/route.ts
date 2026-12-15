import { NextResponse } from 'next/server';
import { deleteMediaFileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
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
      const uploadsDir = path.resolve(process.cwd(), 'public/uploads');
      const targetPath = path.resolve(process.cwd(), 'public', deleted.url.replace(/^\/+/, ''));
      if (targetPath.startsWith(uploadsDir + path.sep) && fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to delete media file' }, { status: 500 });
  }
}
