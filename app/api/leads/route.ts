import { NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/lib/db';
import { createLeadFromBot } from '@/lib/leads';

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ stored: false }, { status: 200 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      projectType?: string;
      details?: string;
      timeline?: string;
      budget?: string;
    };

    if (!body.name?.trim() || !body.projectType?.trim() || !body.details?.trim()) {
      return NextResponse.json({ error: 'Dados incompletos para salvar o lead.' }, { status: 400 });
    }

    const created = await createLeadFromBot({
      name: body.name,
      phone: body.phone || null,
      email: body.email || null,
      projectType: body.projectType,
      details: body.details,
      timeline: body.timeline || 'Não informado',
      budget: body.budget || 'A definir',
    });

    return NextResponse.json(
      {
        stored: true,
        leadId: created.lead.id,
        visitorToken: created.visitorToken,
        messages: created.messages,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erro ao salvar lead:', error);
    return NextResponse.json({ error: 'Não foi possível registrar a conversa.' }, { status: 500 });
  }
}
