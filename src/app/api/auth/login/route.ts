import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, createSessionToken, validateAdminCredentials } from '@/lib/auth';
import { getAdminAuthStore } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const customAuth = await getAdminAuthStore();
    const { valid, normalizedEmail } = validateAdminCredentials(email, password, customAuth);

    if (valid) {
      const token = await createSessionToken(normalizedEmail);
      const forwardedProto = request.headers.get('x-forwarded-proto') || '';
      const isHttps = forwardedProto.includes('https') || request.url.startsWith('https://');

      cookies().set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return NextResponse.json({
        success: true,
        message: 'Authentication successful',
        user: { email: normalizedEmail, role: 'admin' },
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid email or password credentials' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ success: false, message: 'Server error during login' }, { status: 500 });
  }
}
