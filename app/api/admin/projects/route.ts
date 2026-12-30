import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { createProject, getAllProjectsForAdmin, seedDefaultProjects } from '@/lib/projects';
import type { ProjectPayload } from '@/lib/types';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        projects: [],
        dbConfigured: false,
        error: 'DATABASE_URL não configurada no ambiente.',
      },
      { status: 200 }
    );
  }

  try {
    const projects = await getAllProjectsForAdmin();
    return NextResponse.json({ projects, dbConfigured: true });
  } catch (error) {
    console.error('Erro ao listar projetos:', error);
    return NextResponse.json(
      { error: 'Erro ao consultar projetos no Neon Postgres.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Configure DATABASE_URL do Neon Postgres antes de salvar projetos.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as ProjectPayload & { action?: string };

    if (body.action === 'seed') {
      const projects = await seedDefaultProjects();
      revalidatePath('/');
      return NextResponse.json({ projects }, { status: 201 });
    }

    const project = await createProject(body);
    revalidatePath('/');
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao criar projeto.';
    const isDuplicate = message.toLowerCase().includes('unique') || message.includes('23505');
    return NextResponse.json(
      {
        error: isDuplicate
          ? 'Este repositório do GitHub já foi importado no seu portfólio.'
          : message,
      },
      { status: isDuplicate ? 409 : 400 }
    );
  }
}
