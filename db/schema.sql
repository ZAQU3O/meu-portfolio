-- Schema do Portfólio no Neon Serverless Postgres
-- Execute este script no SQL Editor do Neon (ou deixe o auto-init da aplicação criar a tabela).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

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
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
    ON projects (is_published, display_order ASC, created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_events (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,
    target_id TEXT,
    target_label TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_type_created
    ON analytics_events (event_type, created_at DESC);

CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_token TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    project_type TEXT NOT NULL,
    details TEXT NOT NULL,
    timeline TEXT NOT NULL,
    budget TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    admin_notes TEXT NOT NULL DEFAULT '',
    unread_by_admin INTEGER NOT NULL DEFAULT 1,
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_messages (
    id BIGSERIAL PRIMARY KEY,
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    sender TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_last_message
    ON leads (last_message_at DESC);

CREATE INDEX IF NOT EXISTS idx_lead_messages_lead_created
    ON lead_messages (lead_id, created_at ASC);

-- Seed inicial opcional (insere os 2 projetos atuais apenas se a tabela estiver vazia)
INSERT INTO projects (
    title,
    summary,
    results,
    live_url,
    icon,
    stack_tags,
    category,
    featured,
    is_published,
    display_order
)
SELECT * FROM (
    VALUES
        (
            'ModaSaaS - E-commerce de Roupas',
            'SaaS de vendas para moda com catálogo completo, carrinho inteligente, área do cliente e gestão de loja em uma experiência fluida.',
            'Online agora: vitrine de produtos, controle de estoque e jornada de compra ponta a ponta.',
            'https://web-iota-nine-14.vercel.app',
            'ri-store-2-line',
            ARRAY['Next.js', 'E-commerce', 'Vercel'],
            'E-commerce / SaaS',
            TRUE,
            TRUE,
            1
        ),
        (
            'Fit Way Academia - Plataforma Web',
            'Plataforma institucional moderna com apresentação de estrutura, planos, fluxo de matrícula e área administrativa integrada.',
            'Online agora: experiência completa de academia com planos, CTAs estratégicos e navegação intuitiva.',
            'https://frontend-lovat-sigma-58.vercel.app/#/admin',
            'ri-heart-pulse-line',
            ARRAY['Frontend Web', 'Painel Admin', 'Vercel'],
            'Plataforma Web',
            TRUE,
            TRUE,
            2
        )
) AS seed(title, summary, results, live_url, icon, stack_tags, category, featured, is_published, display_order)
WHERE NOT EXISTS (SELECT 1 FROM projects);
