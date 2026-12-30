import { randomBytes, scryptSync } from 'crypto';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { password?: string };
    const password = body.password ?? '';
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Use uma senha com pelo menos 8 caracteres.' },
        { status: 400 }
      );
    }

    const salt = randomBytes(16).toString('hex');
    const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
    return NextResponse.json({ hash });
  } catch {
    return NextResponse.json({ error: 'Erro ao gerar hash da senha.' }, { status: 500 });
  }
}
