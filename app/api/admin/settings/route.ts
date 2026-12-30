import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { DEFAULT_PORTFOLIO_CONFIG, getPortfolioConfig, savePortfolioConfig } from '@/lib/settings';
import type { PortfolioConfig } from '@/lib/settings-types';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const config = await getPortfolioConfig();
  return NextResponse.json({
    config,
    dbConfigured: isDatabaseConfigured(),
  });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'DATABASE_URL não configurada. Conecte o Neon Postgres para salvar configurações.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { config?: Partial<PortfolioConfig>; reset?: boolean };
    const nextConfig = body.reset ? DEFAULT_PORTFOLIO_CONFIG : body.config;

    if (!nextConfig) {
      return NextResponse.json({ error: 'Payload de configuração ausente.' }, { status: 400 });
    }

    const saved = await savePortfolioConfig(nextConfig);
    revalidatePath('/');
    return NextResponse.json({ config: saved });
  } catch (error) {
    console.error('Erro ao salvar configurações do portfólio:', error);
    return NextResponse.json(
      { error: 'Não foi possível salvar as configurações no Neon Postgres.' },
      { status: 500 }
    );
  }
}
