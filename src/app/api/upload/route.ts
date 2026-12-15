import { NextResponse } from 'next/server';
import { addMediaFileStore } from '@/lib/store';
import { requireAdmin } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import fs from 'fs';
import path from 'path';

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB
const MAX_INLINE_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB fallback for read-only serverless without Supabase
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
        {
          success: false,
          message: 'Unsupported file type. Upload PNG, JPG, WEBP, GIF, SVG, MP4, MOV, or WEBM.',
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${Date.now()}-${sanitizedName}`;
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(fileName);
    const mimeType = file.type || (isVideo ? 'video/mp4' : 'image/jpeg');

    let publicUrl = '';

    // 1. Try Supabase Storage when configured
    if (isSupabaseConfigured()) {
      const client = getSupabaseAdmin();
      if (client) {
        const { error: uploadError } = await client.storage
          .from('portfolio-media')
          .upload(fileName, buffer, { contentType: mimeType, upsert: false });

        if (!uploadError) {
          const { data: urlData } = client.storage.from('portfolio-media').getPublicUrl(fileName);
          publicUrl = urlData.publicUrl;
        }
      }
    }

    // 2. Try local disk (public/uploads)
    if (!publicUrl) {
      try {
        const uploadsDir = path.join(process.cwd(), 'public/uploads');
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
        const filePath = path.join(uploadsDir, fileName);
        fs.writeFileSync(filePath, buffer);
        publicUrl = `/uploads/${fileName}`;
      } catch {
        // 3. Read-only serverless fallback (e.g. Vercel without Supabase Storage)
        if (!isVideo && file.size <= MAX_INLINE_IMAGE_BYTES) {
          publicUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;
        } else {
          return NextResponse.json(
            {
              success: false,
              message:
                'Serverless storage is read-only for large files/videos. Configure Supabase Storage in Admin Setup or paste an external/YouTube URL.',
            },
            { status: 400 }
          );
        }
      }
    }

    const mediaRecord = await addMediaFileStore({
      name: file.name,
      url: publicUrl,
      size: file.size,
      type: isVideo ? 'video' : 'image',
      mimeType,
    });

    return NextResponse.json(
      {
        success: true,
        url: publicUrl,
        media: mediaRecord,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('File upload API error:', err);
    return NextResponse.json({ success: false, message: 'File upload failed' }, { status: 500 });
  }
}
