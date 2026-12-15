import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'mf_admin_session';

const DEFAULT_SECRET = 'mf-studio-cms-local-dev-secret-2026-change-in-prod';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || DEFAULT_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(getSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export function validateAdminCredentials(
  email: string,
  password: string,
  customAuth?: { email?: string; password?: string } | null
): { valid: boolean; normalizedEmail: string } {
  const inputEmail = email.trim().toLowerCase();
  const inputPassword = password.trim();

  if (customAuth?.email && customAuth?.password) {
    const customEmail = customAuth.email.trim().toLowerCase();
    return {
      valid: inputEmail === customEmail && inputPassword === customAuth.password.trim(),
      normalizedEmail: customEmail,
    };
  }

  const configuredEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const configuredPassword = (process.env.ADMIN_PASSWORD || '').trim();

  if (configuredEmail && configuredPassword) {
    return {
      valid: inputEmail === configuredEmail && inputPassword === configuredPassword,
      normalizedEmail: configuredEmail,
    };
  }

  const validEmails = ['mhdfari015@gmail.com', 'admin@muhammedfaris.com'];
  const validPasswords = ['farisvfx2026', 'admin123'];

  const emailMatch = validEmails.includes(inputEmail);
  const passMatch = validPasswords.includes(inputPassword);

  return {
    valid: emailMatch && passMatch,
    normalizedEmail: emailMatch ? inputEmail : 'mhdfari015@gmail.com',
  };
}

export async function createSessionToken(email: string): Promise<string> {
  const payload = {
    email,
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoder = new TextEncoder();
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await importHmacKey();
  const sigBuf = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(token?: string | null): Promise<{ email: string; role: string } | null> {
  if (!token || !token.includes('.')) return null;

  try {
    const [payloadB64, sigB64] = token.split('.');
    if (!payloadB64 || !sigB64) return null;

    const encoder = new TextEncoder();
    const key = await importHmacKey();
    const sigBytes = fromBase64Url(sigB64);
    const valid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
      encoder.encode(payloadB64)
    );

    if (!valid) return null;

    const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      email: String(decoded.email || 'admin'),
      role: String(decoded.role || 'admin'),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string; role: string } | null> {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<{ session: { email: string; role: string } } | { response: NextResponse }> {
  const session = await getAdminSession();
  if (!session) {
    return {
      response: NextResponse.json(
        { success: false, message: 'Unauthorized: Admin authentication required' },
        { status: 401 }
      ),
    };
  }
  return { session };
}
