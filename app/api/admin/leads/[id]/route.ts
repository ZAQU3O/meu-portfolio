import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import {
  deleteLeadForAdmin,
  getLeadDetailForAdmin,
  updateLeadForAdmin,
  type LeadStatus,
} from '@/lib/leads';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
  }

  const detail = await getLeadDetailForAdmin(id);
  if (!detail) {
    return NextResponse.json({ error: 'Lead não encontrado.' }, { status: 404 });
  }

  return NextResponse.json(detail);
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { status?: LeadStatus; adminNotes?: string };
    const lead = await updateLeadForAdmin(id, body);
    if (!lead) {
      return NextResponse.json({ error: 'Lead não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ lead });
  } catch (error) {
    console.error('Erro ao atualizar lead:', error);
    return NextResponse.json({ error: 'Erro ao atualizar lead.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
  }

  const ok = await deleteLeadForAdmin(id);
  if (!ok) {
    return NextResponse.json({ error: 'Lead não encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
