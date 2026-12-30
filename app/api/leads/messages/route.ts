import { NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/lib/db';
import { addVisitorMessageByToken, getConversationByVisitorToken } from '@/lib/leads';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token')?.trim() || '';
  if (!token) {
    return NextResponse.json({ error: 'Token da conversa ausente.' }, { status: 400 });
  }

  try {
    const conversation = await getConversationByVisitorToken(token);
    if (!conversation) {
      return NextResponse.json({ error: 'Conversa não encontrada.' }, { status: 404 });
    }
    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Erro ao buscar mensagens do visitante:', error);
    return NextResponse.json({ error: 'Erro ao consultar mensagens.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as { token?: string; content?: string };
    const token = body.token?.trim() || '';
    const content = body.content?.trim() || '';

    if (!token || !content) {
      return NextResponse.json({ error: 'Informe token e mensagem.' }, { status: 400 });
    }

    const message = await addVisitorMessageByToken(token, content);
    if (!message) {
      return NextResponse.json({ error: 'Conversa não encontrada.' }, { status: 404 });
    }

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error('Erro ao enviar mensagem do visitante:', error);
    return NextResponse.json({ error: 'Erro ao enviar mensagem.' }, { status: 500 });
  }
}
