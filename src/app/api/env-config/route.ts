import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, createSessionToken, requireAdmin } from '@/lib/auth';
import {
  getAdminAuthStore,
  getStorageStatus,
  isLocalDiskWritable,
  readDBAsync,
  saveAdminAuthStore,
} from '@/lib/store';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const ENV_LOCAL_PATH = path.join(process.cwd(), '.env.local');

function readEnvLocalMap(): Record<string, string> {
  const map: Record<string, string> = {};
  try {
    if (fs.existsSync(ENV_LOCAL_PATH)) {
      const lines = fs.readFileSync(ENV_LOCAL_PATH, 'utf-8').split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const k = trimmed.slice(0, eqIdx).trim();
          const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
          map[k] = v;
        }
      }
    }
  } catch {
    // Ignore read errors
  }
  return map;
}

function writeEnvLocalMap(updates: Record<string, string>): boolean {
  try {
    const existing = readEnvLocalMap();
    const merged = { ...existing };
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        merged[k] = String(v).trim();
      }
    }
    const content =
      '# Auto-managed by Studio CMS Setup\n' +
      Object.entries(merged)
        .map(([k, v]) => `${k}=${v}`)
        .join('\n') +
      '\n';
    fs.writeFileSync(ENV_LOCAL_PATH, content, 'utf-8');
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  const [db, customAuth, storage] = await Promise.all([
    readDBAsync(),
    getAdminAuthStore(),
    getStorageStatus(),
  ]);

  return NextResponse.json({
    adminEmail: customAuth?.email || process.env.ADMIN_EMAIL || 'Mhdfari015@gmail.com',
    hasCustomDbCredentials: Boolean(customAuth?.email && customAuth?.password),
    credentialsUpdatedAt: customAuth?.updatedAt || null,
    lastSavedAt: db.lastSavedAt || null,
    storage,
    envFileWritable: isLocalDiskWritable(),
    env: {
      NEXT_PUBLIC_SITE_URL:
        process.env.NEXT_PUBLIC_SITE_URL || 'https://muhammed-faris-a.vercel.app',
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      hasAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      hasSessionSecret: Boolean(process.env.ADMIN_SESSION_SECRET),
    },
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const envUpdates: Record<string, string> = {};

    const allowedKeys = [
      'NEXT_PUBLIC_SITE_URL',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'ADMIN_SESSION_SECRET',
    ];

    if (body?.env && typeof body.env === 'object') {
      for (const key of allowedKeys) {
        const val = body.env[key];
        if (typeof val === 'string' && val.trim() !== '') {
          envUpdates[key] = val.trim();
          process.env[key] = val.trim();
        }
      }
    }

    // Update Admin Login Credentials if provided
    let updatedCredentials = false;
    const newEmail = typeof body?.adminEmail === 'string' ? body.adminEmail.trim() : '';
    const newPassword = typeof body?.adminPassword === 'string' ? body.adminPassword.trim() : '';

    if (newEmail && newPassword) {
      await saveAdminAuthStore(newEmail, newPassword);
      envUpdates.ADMIN_EMAIL = newEmail;
      envUpdates.ADMIN_PASSWORD = newPassword;
      process.env.ADMIN_EMAIL = newEmail;
      process.env.ADMIN_PASSWORD = newPassword;
      updatedCredentials = true;

      const token = await createSessionToken(newEmail.toLowerCase());
      const forwardedProto = request.headers.get('x-forwarded-proto') || '';
      const isHttps = forwardedProto.includes('https') || request.url.startsWith('https://');
      cookies().set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });
    }

    const savedInEnvFile =
      Object.keys(envUpdates).length > 0 ? writeEnvLocalMap(envUpdates) : isLocalDiskWritable();

    const db = await readDBAsync();

    return NextResponse.json({
      success: true,
      updatedCredentials,
      savedInEnvFile,
      lastSavedAt: db.lastSavedAt || new Date().toISOString(),
      message: savedInEnvFile
        ? 'Configuration saved to .env.local and CMS store.'
        : 'Saved to active runtime. Add these env vars in Vercel Settings for permanent cross-instance persistence.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update environment configuration' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const url =
      (typeof body?.url === 'string' && body.url.trim()) ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      '';
    const key =
      (typeof body?.key === 'string' && body.key.trim()) ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      '';

    if (!url || !key) {
      return NextResponse.json(
        { success: false, message: 'Enter both Supabase URL and Key to test connection.' },
        { status: 400 }
      );
    }

    const client = createClient(url, key, { auth: { persistSession: false } });
    const { error: tableErr } = await client
      .from('cms_store')
      .select('id')
      .eq('id', 'main')
      .maybeSingle();

    if (tableErr) {
      return NextResponse.json(
        {
          success: false,
          message: `Connected to Supabase, but cms_store table check failed: ${tableErr.message}. Run the SQL script below first.`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Supabase connection verified! cms_store table is ready.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Could not connect to Supabase URL.' },
      { status: 500 }
    );
  }
}
