import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { getAllProjectsForAdmin } from '@/lib/projects';
import type { GitHubRepoItem } from '@/lib/types';

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  homepage: string | null;
  html_url: string;
  private: boolean;
  language: string | null;
  topics?: string[];
  updated_at: string;
  stargazers_count: number;
  fork: boolean;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const token = process.env.GITHUB_TOKEN?.trim();
  const username = process.env.GITHUB_USERNAME?.trim() || 'ZAQU3O';

  try {
    const endpoint = token
      ? 'https://api.github.com/user/repos?affiliation=owner&sort=updated&direction=desc&per_page=100'
      : `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&direction=desc&per_page=100`;

    const headers: HeadersInit = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'meu-portfolio-admin',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(endpoint, {
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return NextResponse.json(
        {
          error:
            response.status === 401
              ? 'GITHUB_TOKEN inválido ou expirado. Gere um novo Fine-Grained Token no GitHub.'
              : `Erro ao consultar a API do GitHub (${response.status}).`,
          detail: detail.slice(0, 200),
        },
        { status: 502 }
      );
    }

    const rawRepos = (await response.json()) as RawGitHubRepo[];

    const importedByRepoId = new Map<number, string>();
    if (isDatabaseConfigured()) {
      try {
        const existingProjects = await getAllProjectsForAdmin();
        for (const project of existingProjects) {
          if (project.githubRepoId !== null) {
            importedByRepoId.set(project.githubRepoId, project.id);
          }
        }
      } catch (dbErr) {
        console.warn('Não foi possível cruzar projetos importados com o Neon:', dbErr);
      }
    }

    const repos: GitHubRepoItem[] = rawRepos
      .filter((repo) => !repo.fork)
      .map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        homepage: repo.homepage?.trim() || null,
        htmlUrl: repo.html_url,
        isPrivate: Boolean(repo.private),
        language: repo.language,
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        updatedAt: repo.updated_at,
        stargazersCount: repo.stargazers_count ?? 0,
        alreadyImported: importedByRepoId.has(repo.id),
        importedProjectId: importedByRepoId.get(repo.id) ?? null,
      }));

    return NextResponse.json({
      repos,
      includesPrivate: Boolean(token),
      username,
    });
  } catch (error) {
    console.error('Erro ao buscar repositórios do GitHub:', error);
    return NextResponse.json(
      { error: 'Falha de conexão com a API do GitHub.' },
      { status: 500 }
    );
  }
}
