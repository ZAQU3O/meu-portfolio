import { NextResponse } from 'next/server';
import { clearAdminSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  await clearAdminSessionCookie(request);
  return NextResponse.json({ ok: true });
}
