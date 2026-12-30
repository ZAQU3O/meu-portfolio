import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { addAdminReply } from '@/lib/leads';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { content?: string };
    const content = body.content?.trim() || '';
    if (!content) {
      return NextResponse.json({ error: 'Digite uma mensagem.' }, { status: 400 });
    }

    const result = await addAdminReply(id, content);
    if (!result) {
      return NextResponse.json({ error: 'Lead não encontrado.' }, { status: 404 });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Erro ao responder lead:', error);
    return NextResponse.json({ error: 'Erro ao enviar resposta.' }, { status: 500 });
  }
}
