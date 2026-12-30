import { ensureProjectsTable, getSql, isDatabaseConfigured } from './db';
import type { Project, ProjectPayload, PublicProject } from './types';

interface ProjectRow {
  id: string;
  github_repo_id: string | number | null;
  github_repo_name: string | null;
  github_repo_url: string | null;
  is_private_repo: boolean;
  show_github_link: boolean;
  title: string;
  summary: string;
  results: string;
  live_url: string;
  image_url: string | null;
  icon: string;
  stack_tags: string[] | null;
  category: string | null;
  featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string | Date;
  updated_at: string | Date;
}

export const FALLBACK_PROJECTS: PublicProject[] = [
  {
    id: 'fallback-modasaas',
    title: 'ModaSaaS - E-commerce de Roupas',
    summary:
      'SaaS de vendas para moda com catálogo completo, carrinho, conta do cliente e gestão de loja em uma experiência fluida.',
    results: 'Online agora: vitrine de produtos, controle de estoque e jornada de compra completa.',
    liveUrl: 'https://web-iota-nine-14.vercel.app',
    githubRepoUrl: null,
    imageUrl: null,
    icon: 'ri-store-2-line',
    stackTags: ['Next.js', 'E-commerce', 'Vercel'],
    category: 'E-commerce / SaaS',
    featured: true,
    displayOrder: 1,
  },
  {
    id: 'fallback-fitway',
    title: 'Fit Way Academia - Plataforma Web',
    summary:
      'Plataforma institucional moderna com apresentação de estrutura, planos, fluxo de matrícula e área administrativa.',
    results: 'Online agora: experiência completa de academia com planos, CTA estratégico e navegação ágil.',
    liveUrl: 'https://frontend-lovat-sigma-58.vercel.app/#/admin',
    githubRepoUrl: null,
    imageUrl: null,
    icon: 'ri-heart-pulse-line',
    stackTags: ['Frontend Web', 'Painel Admin', 'Vercel'],
    category: 'Plataforma Web',
    featured: true,
    displayOrder: 2,
  },
];

function mapRowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    githubRepoId: row.github_repo_id !== null ? Number(row.github_repo_id) : null,
    githubRepoName: row.github_repo_name,
    githubRepoUrl: row.github_repo_url,
    isPrivateRepo: Boolean(row.is_private_repo),
    showGithubLink: Boolean(row.show_github_link),
    title: row.title,
    summary: row.summary,
    results: row.results,
    liveUrl: row.live_url,
    imageUrl: row.image_url,
    icon: row.icon || 'ri-global-line',
    stackTags: Array.isArray(row.stack_tags) ? row.stack_tags : [],
    category: row.category,
    featured: Boolean(row.featured),
    isPublished: Boolean(row.is_published),
    displayOrder: Number(row.display_order ?? 0),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function mapRowToPublicProject(row: ProjectRow): PublicProject {
  const allowGithub = !row.is_private_repo && Boolean(row.show_github_link) && Boolean(row.github_repo_url);
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    results: row.results,
    liveUrl: row.live_url,
    githubRepoUrl: allowGithub ? row.github_repo_url : null,
    imageUrl: row.image_url,
    icon: row.icon || 'ri-global-line',
    stackTags: Array.isArray(row.stack_tags) ? row.stack_tags : [],
    category: row.category,
    featured: Boolean(row.featured),
    displayOrder: Number(row.display_order ?? 0),
  };
}

export function normalizeUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^(https?:\/\/|\/|data:image\/)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function normalizeTags(tags: string[] | string | undefined): string[] {
  if (!tags) return [];
  const list = Array.isArray(tags) ? tags : tags.split(',');
  return Array.from(
    new Set(
      list
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 8)
    )
  );
}

export async function getPublicProjects(): Promise<{ projects: PublicProject[]; source: 'database' | 'fallback' }> {
  if (!isDatabaseConfigured()) {
    return { projects: FALLBACK_PROJECTS, source: 'fallback' };
  }

  try {
    await ensureProjectsTable();
    const sql = getSql();

    const countRows = (await sql`SELECT COUNT(*)::int AS total FROM projects`) as Array<{ total: number }>;
    const total = countRows[0]?.total ?? 0;

    if (total === 0) {
      return { projects: FALLBACK_PROJECTS, source: 'fallback' };
    }

    const rows = (await sql`
      SELECT
        id,
        github_repo_id,
        github_repo_name,
        github_repo_url,
        is_private_repo,
        show_github_link,
        title,
        summary,
        results,
        live_url,
        image_url,
        icon,
        stack_tags,
        category,
        featured,
        is_published,
        display_order,
        created_at,
        updated_at
      FROM projects
      WHERE is_published = TRUE
      ORDER BY featured DESC, display_order ASC, created_at DESC
    `) as ProjectRow[];

    return {
      projects: rows.map(mapRowToPublicProject),
      source: 'database',
    };
  } catch (error) {
    console.error('Erro ao carregar projetos do Neon Postgres:', error);
    return { projects: FALLBACK_PROJECTS, source: 'fallback' };
  }
}

export async function getAllProjectsForAdmin(): Promise<Project[]> {
  await ensureProjectsTable();
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id,
      github_repo_id,
      github_repo_name,
      github_repo_url,
      is_private_repo,
      show_github_link,
      title,
      summary,
      results,
      live_url,
      image_url,
      icon,
      stack_tags,
      category,
      featured,
      is_published,
      display_order,
      created_at,
      updated_at
    FROM projects
    ORDER BY display_order ASC, created_at DESC
  `) as ProjectRow[];

  return rows.map(mapRowToProject);
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  await ensureProjectsTable();
  const sql = getSql();

  const title = payload.title?.trim();
  const summary = payload.summary?.trim();
  const results = payload.results?.trim();
  const liveUrl = normalizeUrl(payload.liveUrl);

  if (!title || !summary || !results || !liveUrl) {
    throw new Error('Preencha título, resumo, resultados e link do site publicado.');
  }

  const isPrivateRepo = Boolean(payload.isPrivateRepo);
  const showGithubLink = isPrivateRepo ? false : Boolean(payload.showGithubLink);
  const imageUrl = normalizeUrl(payload.imageUrl);
  const githubRepoUrl = normalizeUrl(payload.githubRepoUrl);
  const stackTags = normalizeTags(payload.stackTags);
  const icon = payload.icon?.trim() || 'ri-global-line';
  const category = payload.category?.trim() || null;

  let displayOrder = payload.displayOrder;
  if (typeof displayOrder !== 'number' || Number.isNaN(displayOrder)) {
    const maxRows = (await sql`SELECT COALESCE(MAX(display_order), 0)::int AS max_order FROM projects`) as Array<{
      max_order: number;
    }>;
    displayOrder = (maxRows[0]?.max_order ?? 0) + 1;
  }

  const rows = (await sql`
    INSERT INTO projects (
      github_repo_id,
      github_repo_name,
      github_repo_url,
      is_private_repo,
      show_github_link,
      title,
      summary,
      results,
      live_url,
      image_url,
      icon,
      stack_tags,
      category,
      featured,
      is_published,
      display_order
    ) VALUES (
      ${payload.githubRepoId ?? null},
      ${payload.githubRepoName?.trim() || null},
      ${githubRepoUrl},
      ${isPrivateRepo},
      ${showGithubLink},
      ${title},
      ${summary},
      ${results},
      ${liveUrl},
      ${imageUrl},
      ${icon},
      ${stackTags},
      ${category},
      ${Boolean(payload.featured)},
      ${payload.isPublished ?? true},
      ${displayOrder}
    )
    RETURNING *
  `) as ProjectRow[];

  return mapRowToProject(rows[0]);
}

export async function updateProject(id: string, payload: Partial<ProjectPayload>): Promise<Project | null> {
  await ensureProjectsTable();
  const sql = getSql();

  const existingRows = (await sql`SELECT * FROM projects WHERE id = ${id} LIMIT 1`) as ProjectRow[];
  const existing = existingRows[0];
  if (!existing) return null;

  const isPrivateRepo = payload.isPrivateRepo ?? existing.is_private_repo;
  const showGithubLink = isPrivateRepo
    ? false
    : payload.showGithubLink ?? existing.show_github_link;

  const title = payload.title !== undefined ? payload.title.trim() : existing.title;
  const summary = payload.summary !== undefined ? payload.summary.trim() : existing.summary;
  const results = payload.results !== undefined ? payload.results.trim() : existing.results;
  const liveUrl =
    payload.liveUrl !== undefined ? normalizeUrl(payload.liveUrl) : existing.live_url;

  if (!title || !summary || !results || !liveUrl) {
    throw new Error('Título, resumo, resultados e link do site são obrigatórios.');
  }

  const imageUrl =
    payload.imageUrl !== undefined ? normalizeUrl(payload.imageUrl) : existing.image_url;
  const githubRepoUrl =
    payload.githubRepoUrl !== undefined
      ? normalizeUrl(payload.githubRepoUrl)
      : existing.github_repo_url;
  const stackTags =
    payload.stackTags !== undefined ? normalizeTags(payload.stackTags) : existing.stack_tags ?? [];
  const icon = payload.icon !== undefined ? payload.icon.trim() || 'ri-global-line' : existing.icon;
  const category =
    payload.category !== undefined ? payload.category?.trim() || null : existing.category;
  const featured = payload.featured ?? existing.featured;
  const isPublished = payload.isPublished ?? existing.is_published;
  const displayOrder =
    typeof payload.displayOrder === 'number' && !Number.isNaN(payload.displayOrder)
      ? payload.displayOrder
      : existing.display_order;

  const rows = (await sql`
    UPDATE projects
    SET
      title = ${title},
      summary = ${summary},
      results = ${results},
      live_url = ${liveUrl},
      image_url = ${imageUrl},
      github_repo_url = ${githubRepoUrl},
      is_private_repo = ${isPrivateRepo},
      show_github_link = ${showGithubLink},
      icon = ${icon},
      stack_tags = ${stackTags},
      category = ${category},
      featured = ${featured},
      is_published = ${isPublished},
      display_order = ${displayOrder},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `) as ProjectRow[];

  return rows[0] ? mapRowToProject(rows[0]) : null;
}

export async function deleteProject(id: string): Promise<boolean> {
  await ensureProjectsTable();
  const sql = getSql();
  const rows = (await sql`DELETE FROM projects WHERE id = ${id} RETURNING id`) as Array<{ id: string }>;
  return rows.length > 0;
}

export async function seedDefaultProjects(): Promise<Project[]> {
  await ensureProjectsTable();
  const existing = await getAllProjectsForAdmin();
  if (existing.length > 0) return existing;

  const created: Project[] = [];
  for (const item of FALLBACK_PROJECTS) {
    created.push(
      await createProject({
        title: item.title,
        summary: item.summary,
        results: item.results,
        liveUrl: item.liveUrl,
        icon: item.icon,
        stackTags: item.stackTags,
        category: item.category,
        featured: item.featured,
        isPublished: true,
        displayOrder: item.displayOrder,
      })
    );
  }
  return created;
}
