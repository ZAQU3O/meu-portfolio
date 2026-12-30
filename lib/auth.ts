import { createHash, scryptSync, timingSafeEqual } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'portfolio_admin_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 dias

export interface AdminSession {
  email: string;
}

function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET não configurada ou curta demais (mínimo 16 caracteres).');
  }
  return new TextEncoder().encode(secret);
}

export function isAuthConfigured(): boolean {
  const email = process.env.ADMIN_EMAIL?.trim();
  const hasPassword = Boolean(process.env.ADMIN_PASSWORD?.trim() || process.env.ADMIN_PASSWORD_HASH?.trim());
  const secret = process.env.SESSION_SECRET?.trim();
  return Boolean(email && hasPassword && secret && secret.length >= 16);
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function verifyAdminCredentials(email: string, password: string): { ok: boolean; error?: string } {
  if (!isAuthConfigured()) {
    return {
      ok: false,
      error: 'Autenticação do admin não configurada. Defina ADMIN_EMAIL, ADMIN_PASSWORD e SESSION_SECRET.',
    };
  }

  const configuredEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const inputEmail = email.trim().toLowerCase();

  const emailMatches = safeEqualStrings(inputEmail, configuredEmail);

  const storedHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const storedPassword = process.env.ADMIN_PASSWORD?.trim();

  let passwordMatches = false;
  if (storedHash) {
    passwordMatches = verifyPasswordHash(password, storedHash);
  } else if (storedPassword) {
    passwordMatches = safeEqualStrings(password, storedPassword);
  }

  if (!emailMatches || !passwordMatches) {
    return { ok: false, error: 'Email ou senha inválidos.' };
  }

  return { ok: true };
}

export async function createAdminToken(email: string): Promise<string> {
  const key = getSessionSecretKey();
  return new SignJWT({ email: email.trim().toLowerCase(), role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(key);
}

export function isSecureRequest(request?: Request): boolean {
  if (!request) return process.env.NODE_ENV === 'production';
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return request.url.startsWith('https://');
}

export async function setAdminSessionCookie(email: string, request?: Request): Promise<void> {
  const token = await createAdminToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(request?: Request): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    if (!isAuthConfigured()) return null;
    const key = getSessionSecretKey();
    const { payload } = await jwtVerify(token, key);
    const tokenEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const configuredEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();

    if (!tokenEmail || !safeEqualStrings(tokenEmail, configuredEmail) || payload.role !== 'admin') {
      return null;
    }

    return { email: tokenEmail };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
