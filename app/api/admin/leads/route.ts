import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { getAllLeadsForAdmin } from '@/lib/leads';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ leads: [], totalUnread: 0, dbConfigured: false });
  }

  try {
    const data = await getAllLeadsForAdmin();
    return NextResponse.json({ ...data, dbConfigured: true });
  } catch (error) {
    console.error('Erro ao listar leads:', error);
    return NextResponse.json({ error: 'Erro ao carregar leads.' }, { status: 500 });
  }
}
