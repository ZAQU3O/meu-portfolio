import { NextResponse } from 'next/server';
import { clearAnalyticsEvents, getAnalyticsSummary } from '@/lib/analytics';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const summary = await getAnalyticsSummary();
  return NextResponse.json({ summary });
}

export async function DELETE() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  await clearAnalyticsEvents();
  return NextResponse.json({ ok: true });
}
