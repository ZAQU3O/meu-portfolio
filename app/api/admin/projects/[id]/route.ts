import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { deleteProject, updateProject } from '@/lib/projects';
import type { ProjectPayload } from '@/lib/types';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Configure DATABASE_URL do Neon Postgres.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID de projeto inválido.' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Partial<ProjectPayload>;
    const project = await updateProject(id, body);
    if (!project) {
      return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 });
    }

    revalidatePath('/');
    return NextResponse.json({ project });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao atualizar projeto.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Configure DATABASE_URL do Neon Postgres.' },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'ID de projeto inválido.' }, { status: 400 });
  }

  try {
    const deleted = await deleteProject(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 });
    }

    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Erro ao excluir projeto:', error);
    return NextResponse.json({ error: 'Erro ao excluir projeto.' }, { status: 500 });
  }
}
