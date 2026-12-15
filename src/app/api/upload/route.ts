import { NextResponse } from 'next/server';
import { addMediaFileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|gif|svg|mp4|mov|webm)$/i;

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, message: 'No file provided' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: 'File size exceeds 50MB limit' },
        { status: 400 }
      );
    }

    const isValidMime = file.type.startsWith('image/') || file.type.startsWith('video/');
    const isValidExt = ALLOWED_EXTENSIONS.test(file.name);
    if (!isValidMime && !isValidExt) {
      return NextResponse.json(
        { success: false, message: 'Unsupported file type. Upload PNG, JPG, WEBP, GIF, SVG, MP4, MOV, or WEBM.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${Date.now()}-${sanitizedName}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${fileName}`;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(fileName);

    const mediaRecord = await addMediaFileStore({
      name: file.name,
      url: publicUrl,
      size: file.size,
      type: isVideo ? 'video' : 'image',
      mimeType: file.type || (isVideo ? 'video/mp4' : 'image/jpeg'),
    });

    return NextResponse.json({
      success: true,
      url: publicUrl,
      media: mediaRecord,
    }, { status: 201 });
  } catch (err) {
    console.error('File upload API error:', err);
    return NextResponse.json({ success: false, message: 'File upload failed' }, { status: 500 });
  }
}
