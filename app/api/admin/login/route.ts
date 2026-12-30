import { NextResponse } from 'next/server';
import {
  getAdminSession,
  isAuthConfigured,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    authConfigured: isAuthConfigured(),
    dbConfigured: isDatabaseConfigured(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email ?? '';
    const password = body.password ?? '';

    if (!email.trim() || !password) {
      return NextResponse.json(
        { error: 'Informe email e senha para continuar.' },
        { status: 400 }
      );
    }

    const result = verifyAdminCredentials(email, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    await setAdminSessionCookie(email, request);

    return NextResponse.json({ ok: true, email: email.trim().toLowerCase() });
  } catch (error) {
    console.error('Erro no login do admin:', error);
    return NextResponse.json(
      { error: 'Não foi possível processar o login. Tente novamente.' },
      { status: 500 }
    );
  }
}
