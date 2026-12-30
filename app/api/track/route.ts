import { NextResponse } from 'next/server';
import { recordAnalyticsEvent, type TrackEventType } from '@/lib/analytics';

const ALLOWED_EVENTS = new Set<TrackEventType>(['page_view', 'project_click', 'whatsapp_click']);

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventType?: string;
      targetId?: string;
      targetLabel?: string;
    };

    if (!body.eventType || !ALLOWED_EVENTS.has(body.eventType as TrackEventType)) {
      return NextResponse.json({ error: 'Evento inválido.' }, { status: 400 });
    }

    await recordAnalyticsEvent(
      body.eventType as TrackEventType,
      body.targetId ?? null,
      body.targetLabel ?? null
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
