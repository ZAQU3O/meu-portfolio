import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let cachedSql: NeonQueryFunction<false, false> | null = null;
let initPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getSql(): NeonQueryFunction<false, false> {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL não configurada. Configure a connection string do Neon Postgres.');
  }

  if (!cachedSql) {
    cachedSql = neon(connectionString);
  }

  return cachedSql;
}

export async function ensureProjectsTable(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!initPromise) {
    const sql = getSql();
    initPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS projects (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          github_repo_id BIGINT UNIQUE,
          github_repo_name TEXT,
          github_repo_url TEXT,
          is_private_repo BOOLEAN NOT NULL DEFAULT FALSE,
          show_github_link BOOLEAN NOT NULL DEFAULT FALSE,
          title TEXT NOT NULL,
          summary TEXT NOT NULL,
          results TEXT NOT NULL,
          live_url TEXT NOT NULL,
          image_url TEXT,
          icon TEXT NOT NULL DEFAULT 'ri-global-line',
          stack_tags TEXT[] NOT NULL DEFAULT '{}',
          category TEXT,
          featured BOOLEAN NOT NULL DEFAULT FALSE,
          is_published BOOLEAN NOT NULL DEFAULT TRUE,
          display_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_projects_published_order
        ON projects (is_published, display_order ASC, created_at DESC)
      `;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  await initPromise;
}
