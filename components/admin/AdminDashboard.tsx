'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Pagination } from '@/components/ui/Pagination';
import type { LeadRecord } from '@/lib/leads';
import type { AnalyticsSummary, PortfolioConfig } from '@/lib/settings-types';
import type { GitHubRepoItem, Project } from '@/lib/types';
import { AnalyticsPanel } from './AnalyticsPanel';
import { GitHubRepoPicker } from './GitHubRepoPicker';
import { LeadsInbox } from './LeadsInbox';
import { ProjectFormModal, type ProjectModalInitial } from './ProjectFormModal';
import { SettingsEditor, type SettingsTabKey } from './SettingsEditor';

type AdminSectionTab = 'leads' | 'projects' | 'github' | 'analytics' | SettingsTabKey;

interface AdminDashboardProps {
  adminEmail: string;
  initialProjects: Project[];
  initialLeads: LeadRecord[];
  initialUnreadLeads: number;
  initialConfig: PortfolioConfig;
  initialAnalytics: AnalyticsSummary;
  dbConfigured: boolean;
  initialDbError: string | null;
}

interface NavItemDef {
  id: AdminSectionTab;
  label: string;
  icon: string;
  subtitle: string;
}

interface NavGroupDef {
  group: string;
  items: NavItemDef[];
}

const SIDEBAR_GROUPS: NavGroupDef[] = [
  {
    group: 'Atendimento & Vitrine',
    items: [
      {
        id: 'leads',
        label: 'Leads & Chat',
        icon: 'ri-question-answer-line',
        subtitle: 'Gerencie leads recebidos e responda no chat ao vivo ou WhatsApp.',
      },
      {
        id: 'projects',
        label: 'Meus Projetos',
        icon: 'ri-folder-3-line',
        subtitle: 'Organize os projetos exibidos no showcase do seu portfólio.',
      },
      {
        id: 'github',
        label: 'Importar do GitHub',
        icon: 'ri-github-fill',
        subtitle: 'Selecione repositórios públicos ou privados para publicar o link online.',
      },
      {
        id: 'analytics',
        label: 'Insights & Cliques',
        icon: 'ri-line-chart-line',
        subtitle: 'Acompanhe visitas, cliques em projetos e conversões no WhatsApp.',
      },
    ],
  },
  {
    group: 'Identidade & Layout',
    items: [
      {
        id: 'identity',
        label: 'Identidade & Tema',
        icon: 'ri-palette-line',
        subtitle: 'Troque a logo, foto principal, estilo do Hero, cor e animação ? → Q.',
      },
      {
        id: 'hero-copy',
        label: 'Hero & Redes',
        icon: 'ri-text',
        subtitle: 'Edite textos de abertura, destaques, currículo e redes sociais.',
      },
      {
        id: 'sections',
        label: 'Seções & Vitrine',
        icon: 'ri-layout-grid-line',
        subtitle: 'Ligue/desligue seções e personalize a mensagem quando projetos estão ocultos.',
      },
    ],
  },
  {
    group: 'Conteúdo do Site',
    items: [
      {
        id: 'metrics',
        label: 'Métricas',
        icon: 'ri-bar-chart-box-line',
        subtitle: 'Indicadores numéricos exibidos logo abaixo do Hero.',
      },
      {
        id: 'services',
        label: 'Serviços',
        icon: 'ri-sparkling-line',
        subtitle: 'Cards de especialidades e serviços que você oferece.',
      },
      {
        id: 'skills',
        label: 'Stack Tecnológico',
        icon: 'ri-code-s-slash-line',
        subtitle: 'Tecnologias e grupos de filtro exibidos no portfólio.',
      },
      {
        id: 'experience',
        label: 'Trajetória',
        icon: 'ri-briefcase-4-line',
        subtitle: 'Linha do tempo profissional e experiências relevantes.',
      },
      {
        id: 'companies',
        label: 'Empresas & Marcas',
        icon: 'ri-building-2-line',
        subtitle: 'Empresas atendidas e marcas próprias (oculta enquanto vazia).',
      },
      {
        id: 'faq',
        label: 'Perguntas (FAQ)',
        icon: 'ri-questionnaire-line',
        subtitle: 'Dúvidas frequentes para quebrar objeções antes do contato.',
      },
      {
        id: 'custom-blocks',
        label: 'Blocos Extras',
        icon: 'ri-add-box-line',
        subtitle: 'Seções livres adicionais com tema claro, escuro ou cor de destaque.',
      },
    ],
  },
  {
    group: 'Automação & Sistema',
    items: [
      {
        id: 'bot',
        label: 'Bot WhatsApp',
        icon: 'ri-whatsapp-line',
        subtitle: 'Configure número, saudação e opções rápidas do assistente.',
      },
      {
        id: 'announcements',
        label: 'Avisos & Manutenção',
        icon: 'ri-megaphone-line',
        subtitle: 'Gerencie a faixa de aviso no topo e o modo manutenção.',
      },
      {
        id: 'seo-system',
        label: 'SEO & Sistema',
        icon: 'ri-settings-4-line',
        subtitle: 'Metadados SEO, backup JSON e gerador de hash de senha.',
      },
    ],
  },
];

const ALL_NAV_ITEMS: Array<NavItemDef & { group: string }> = SIDEBAR_GROUPS.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.group }))
);

const VALID_TABS = new Set<AdminSectionTab>(ALL_NAV_ITEMS.map((i) => i.id));
const PROJECTS_PAGE_SIZE = 6;

function formatRepoTitle(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function AdminDashboard({
  adminEmail,
  initialProjects,
  initialLeads,
  initialUnreadLeads,
  initialConfig,
  initialAnalytics,
  dbConfigured,
  initialDbError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [unreadLeads, setUnreadLeads] = useState<number>(initialUnreadLeads);
  const [config, setConfig] = useState<PortfolioConfig>(initialConfig);
  const [savedConfigSnapshot, setSavedConfigSnapshot] = useState<string>(() =>
    JSON.stringify(initialConfig)
  );
  const [activeTab, setActiveTab] = useState<AdminSectionTab>('projects');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [projectsPage, setProjectsPage] = useState(1);
  const [modalInitial, setModalInitial] = useState<ProjectModalInitial | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    initialDbError ? { type: 'error', text: initialDbError } : null
  );

  // Sincroniza ?tab= na URL para facilitar navegação/recarregamento
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') as AdminSectionTab | null;
      if (urlTab && VALID_TABS.has(urlTab)) {
        setActiveTab(urlTab);
      }
    } catch {
      // ignora
    }
  }, []);

  const navigateTab = (tab: AdminSectionTab) => {
    setActiveTab(tab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // ignora
    }
  };

  useEffect(() => {
    setProjectsPage(1);
  }, [search, statusFilter]);

  const hasUnsavedSettings = JSON.stringify(config) !== savedConfigSnapshot;
  const isSettingsTab =
    activeTab !== 'projects' &&
    activeTab !== 'github' &&
    activeTab !== 'analytics' &&
    activeTab !== 'leads';

  const currentNavIndex = ALL_NAV_ITEMS.findIndex((i) => i.id === activeTab);
  const currentNav = ALL_NAV_ITEMS[currentNavIndex] ?? ALL_NAV_ITEMS[0];
  const prevNav = currentNavIndex > 0 ? ALL_NAV_ITEMS[currentNavIndex - 1] : null;
  const nextNav =
    currentNavIndex < ALL_NAV_ITEMS.length - 1 ? ALL_NAV_ITEMS[currentNavIndex + 1] : null;

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((curr) => (curr?.text === text ? null : curr));
      }, 4500);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });
      const data = (await response.json()) as { config?: PortfolioConfig; error?: string };
      if (!response.ok || !data.config) {
        showFeedback('error', data.error || 'Erro ao salvar configurações.');
        return;
      }
      setConfig(data.config);
      setSavedConfigSnapshot(JSON.stringify(data.config));
      showFeedback('success', 'Configurações salvas e publicadas no portfólio!');
    } catch {
      showFeedback('error', 'Falha de conexão ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleResetSettings = async () => {
    if (!window.confirm('Restaurar todas as configurações visuais e textos para o padrão inicial?')) {
      return;
    }
    setSavingSettings(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      });
      const data = (await response.json()) as { config?: PortfolioConfig; error?: string };
      if (!response.ok || !data.config) {
        showFeedback('error', data.error || 'Erro ao restaurar padrão.');
        return;
      }
      setConfig(data.config);
      setSavedConfigSnapshot(JSON.stringify(data.config));
      showFeedback('success', 'Configurações restauradas para o padrão.');
    } finally {
      setSavingSettings(false);
    }
  };

  const openCreateManual = () => {
    setModalInitial({
      mode: 'create',
      values: {
        title: '',
        liveUrl: '',
        summary: '',
        results: '',
        category: '',
        stackTags: [],
        imageUrl: '',
        icon: 'ri-global-line',
        featured: false,
        isPublished: true,
        isPrivateRepo: false,
        showGithubLink: false,
      },
    });
  };

  const openEditProject = (project: Project) => {
    setModalInitial({
      mode: 'edit',
      projectId: project.id,
      values: {
        githubRepoId: project.githubRepoId,
        githubRepoName: project.githubRepoName,
        githubRepoUrl: project.githubRepoUrl,
        isPrivateRepo: project.isPrivateRepo,
        showGithubLink: project.showGithubLink,
        title: project.title,
        liveUrl: project.liveUrl,
        summary: project.summary,
        results: project.results,
        category: project.category,
        stackTags: project.stackTags,
        imageUrl: project.imageUrl,
        icon: project.icon,
        featured: project.featured,
        isPublished: project.isPublished,
        displayOrder: project.displayOrder,
      },
    });
  };

  const openFromGitHubRepo = (repo: GitHubRepoItem) => {
    const initialTags = Array.from(
      new Set([repo.language, ...repo.topics].filter((t): t is string => Boolean(t)))
    ).slice(0, 6);

    setModalInitial({
      mode: 'create',
      values: {
        githubRepoId: repo.id,
        githubRepoName: repo.fullName,
        githubRepoUrl: repo.htmlUrl,
        isPrivateRepo: repo.isPrivate,
        showGithubLink: false,
        title: formatRepoTitle(repo.name),
        liveUrl: repo.homepage || '',
        summary: repo.description || '',
        results: '',
        category: '',
        stackTags: initialTags,
        imageUrl: '',
        icon: 'ri-rocket-2-line',
        featured: false,
        isPublished: true,
      },
    });
  };

  const handleSavedProject = (saved: Project, mode: 'create' | 'edit') => {
    setProjects((prev) => {
      const next =
        mode === 'edit' ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
      return [...next].sort((a, b) => a.displayOrder - b.displayOrder);
    });
    setModalInitial(null);
    navigateTab('projects');
    showFeedback(
      'success',
      mode === 'create'
        ? `"${saved.title}" publicado no portfólio!`
        : `"${saved.title}" atualizado com sucesso!`
    );
  };

  const handleTogglePublished = async (project: Project) => {
    setBusyId(project.id);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !project.isPublished }),
      });
      const data = (await response.json()) as { project?: Project; error?: string };
      if (!response.ok || !data.project) {
        showFeedback('error', data.error || 'Erro ao alterar visibilidade.');
        return;
      }
      setProjects((prev) => prev.map((p) => (p.id === project.id ? data.project! : p)));
      showFeedback(
        'success',
        data.project.isPublished ? 'Projeto publicado na vitrine.' : 'Projeto ocultado da vitrine.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveOrder = async (absoluteIndex: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? absoluteIndex - 1 : absoluteIndex + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const current = projects[absoluteIndex];
    const neighbor = projects[targetIndex];
    setBusyId(current.id);

    const nextCurrentOrder =
      neighbor.displayOrder === current.displayOrder
        ? direction === 'up'
          ? current.displayOrder - 1
          : current.displayOrder + 1
        : neighbor.displayOrder;
    const nextNeighborOrder = current.displayOrder;

    try {
      const [resA, resB] = await Promise.all([
        fetch(`/api/admin/projects/${current.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayOrder: nextCurrentOrder }),
        }),
        fetch(`/api/admin/projects/${neighbor.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayOrder: nextNeighborOrder }),
        }),
      ]);

      if (!resA.ok || !resB.ok) {
        showFeedback('error', 'Não foi possível reordenar os projetos.');
        return;
      }

      const dataA = (await resA.json()) as { project: Project };
      const dataB = (await resB.json()) as { project: Project };

      setProjects((prev) =>
        prev
          .map((p) => {
            if (p.id === dataA.project.id) return dataA.project;
            if (p.id === dataB.project.id) return dataB.project;
            return p;
          })
          .sort((a, b) => a.displayOrder - b.displayOrder)
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Deseja realmente remover "${project.title}" do portfólio?`)) {
      return;
    }

    setBusyId(project.id);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        showFeedback('error', data.error || 'Erro ao excluir projeto.');
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      showFeedback('success', `"${project.title}" removido.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedInitial = async () => {
    setSeeding(true);
    try {
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'seed' }),
      });
      const data = (await response.json()) as { projects?: Project[]; error?: string };
      if (!response.ok || !data.projects) {
        showFeedback('error', data.error || 'Não foi possível carregar os projetos iniciais.');
        return;
      }
      setProjects(data.projects);
      showFeedback('success', 'Projetos iniciais carregados no Neon!');
    } finally {
      setSeeding(false);
    }
  };

  const stats = useMemo(
    () => ({
      total: projects.length,
      published: projects.filter((p) => p.isPublished).length,
      activeSections: Object.values(config.sections).filter(Boolean).length,
      companies: config.companies.filter((c) => c.visible && c.name.trim()).length,
    }),
    [projects, config]
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter === 'published' && !project.isPublished) return false;
      if (statusFilter === 'hidden' && project.isPublished) return false;
      if (!query) return true;
      return (
        project.title.toLowerCase().includes(query) ||
        project.summary.toLowerCase().includes(query) ||
        (project.category || '').toLowerCase().includes(query) ||
        project.stackTags.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [projects, search, statusFilter]);

  const totalProjectPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PAGE_SIZE));
  const safeProjectPage = Math.min(projectsPage, totalProjectPages);
  const projectStartIdx = (safeProjectPage - 1) * PROJECTS_PAGE_SIZE;
  const paginatedProjects = filteredProjects.slice(
    projectStartIdx,
    projectStartIdx + PROJECTS_PAGE_SIZE
  );

  return (
    <div className="admin-studio">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <BrandLogo
            size={38}
            logoUrl={config.hero.logoUrl}
            alt="Logo"
            tone="light-stroke"
            interactiveHover
          />
          <div>
            <strong>Portfolio CMS</strong>
            <span>{adminEmail}</span>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Menu do Painel Admin">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.group} className="admin-nav-group">
              <span className="admin-nav-group-label">{group.group}</span>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={activeTab === item.id ? 'active' : ''}
                  onClick={() => navigateTab(item.id)}
                >
                  <i className={item.icon} />
                  <span>{item.label}</span>
                  {item.id === 'projects' && (
                    <em className="admin-nav-badge">{projects.length}</em>
                  )}
                  {item.id === 'leads' && unreadLeads > 0 && (
                    <em className="admin-nav-badge is-alert">{unreadLeads}</em>
                  )}
                  {item.id === 'companies' && config.companies.length > 0 && (
                    <em className="admin-nav-badge">{config.companies.length}</em>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <Link href="/" target="_blank" className="admin-btn-secondary full-width small">
            <i className="ri-external-link-line" />
            <span>Ver Site Online</span>
          </Link>
          <button
            type="button"
            className="admin-btn-ghost full-width small"
            onClick={handleLogout}
          >
            <i className="ri-logout-box-r-line" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-workspace-header">
          <div>
            <span className="admin-breadcrumb">
              {currentNav.group} <i className="ri-arrow-right-s-line" /> {currentNav.label}
            </span>
            <h1>{currentNav.label}</h1>
            <p>{currentNav.subtitle}</p>
          </div>

          <div className="admin-topbar-actions">
            {isSettingsTab ? (
              <>
                {hasUnsavedSettings && (
                  <span className="unsaved-pill">
                    <i className="ri-edit-circle-line" /> Alterações não salvas
                  </span>
                )}
                <button
                  type="button"
                  className="admin-btn-secondary small"
                  onClick={handleResetSettings}
                  disabled={savingSettings || !dbConfigured}
                >
                  Restaurar padrão
                </button>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={handleSaveSettings}
                  disabled={savingSettings || !dbConfigured}
                >
                  <i className={savingSettings ? 'ri-loader-4-line spin' : 'ri-save-line'} />
                  <span>{savingSettings ? 'Salvando...' : 'Salvar e Publicar'}</span>
                </button>
              </>
            ) : activeTab === 'projects' || activeTab === 'github' ? (
              <button
                type="button"
                className="admin-btn-primary"
                onClick={openCreateManual}
                disabled={!dbConfigured}
              >
                <i className="ri-add-line" />
                <span>Novo Projeto Manual</span>
              </button>
            ) : null}
          </div>
        </header>

        <main className="admin-workspace-body">
          {!dbConfigured && (
            <div className="admin-alert is-warning">
              <i className="ri-database-2-line" />
              <div>
                <strong>Banco Neon Postgres não configurado</strong>
                <p>
                  Configure <code>DATABASE_URL</code> no ambiente para persistir projetos e
                  configurações.
                </p>
              </div>
            </div>
          )}

          {feedback && (
            <div className={`admin-alert ${feedback.type === 'error' ? 'is-error' : 'is-success'}`}>
              <i
                className={
                  feedback.type === 'error' ? 'ri-error-warning-line' : 'ri-checkbox-circle-line'
                }
              />
              <span>{feedback.text}</span>
            </div>
          )}

          {config.maintenance.enabled && (
            <div className="admin-alert is-warning">
              <i className="ri-tools-line" />
              <div>
                <strong>Modo Manutenção está ATIVO</strong>
                <p>Os visitantes públicos estão vendo a tela de manutenção em vez do portfólio.</p>
              </div>
              <button
                type="button"
                className="admin-btn-secondary small"
                onClick={() => navigateTab('announcements')}
              >
                Gerenciar
              </button>
            </div>
          )}

          {activeTab === 'projects' && (
            <>
              <section className="admin-stats-grid" aria-label="Resumo geral">
                <div className="admin-stat-card">
                  <span>Projetos cadastrados</span>
                  <strong>{stats.total}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Publicados na vitrine</span>
                  <strong>{stats.published}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Seções ativas</span>
                  <strong>{stats.activeSections}/10</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Empresas visíveis</span>
                  <strong>{stats.companies}</strong>
                </div>
              </section>

              {projects.length > 0 && stats.published === 0 && (
                <div className="admin-alert is-info">
                  <i className="ri-eye-off-line" />
                  <div>
                    <strong>Todos os projetos estão ocultos</strong>
                    <p>
                      O site público está exibindo sua mensagem alternativa (&ldquo;
                      {config.projectsEmptyState.title}&rdquo;).
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-secondary small"
                    onClick={() => navigateTab('sections')}
                  >
                    Editar mensagem alternativa
                  </button>
                </div>
              )}

              <section className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search">
                    <i className="ri-search-line" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filtrar projetos por título, stack ou categoria..."
                    />
                  </div>

                  <div className="admin-filter-pills">
                    <button
                      type="button"
                      className={statusFilter === 'all' ? 'active' : ''}
                      onClick={() => setStatusFilter('all')}
                    >
                      Todos
                    </button>
                    <button
                      type="button"
                      className={statusFilter === 'published' ? 'active' : ''}
                      onClick={() => setStatusFilter('published')}
                    >
                      Publicados
                    </button>
                    <button
                      type="button"
                      className={statusFilter === 'hidden' ? 'active' : ''}
                      onClick={() => setStatusFilter('hidden')}
                    >
                      Ocultos
                    </button>
                  </div>
                </div>

                {projects.length === 0 ? (
                  <div className="admin-empty-state">
                    <i className="ri-briefcase-4-line" />
                    <h3>Nenhum projeto salvo no banco ainda</h3>
                    <p>
                      Importe um repositório do seu GitHub, cadastre um projeto manual ou carregue os
                      2 projetos iniciais.
                    </p>
                    <div className="admin-empty-actions">
                      <button
                        type="button"
                        className="admin-btn-primary"
                        onClick={() => navigateTab('github')}
                      >
                        <i className="ri-github-fill" />
                        <span>Escolher do GitHub</span>
                      </button>
                      <button
                        type="button"
                        className="admin-btn-secondary"
                        onClick={handleSeedInitial}
                        disabled={!dbConfigured || seeding}
                      >
                        <i className={seeding ? 'ri-loader-4-line spin' : 'ri-download-cloud-line'} />
                        <span>{seeding ? 'Carregando...' : 'Carregar ModaSaaS & Fit Way'}</span>
                      </button>
                    </div>
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="admin-empty-state">
                    <i className="ri-search-line" />
                    <p>Nenhum projeto corresponde ao filtro selecionado.</p>
                  </div>
                ) : (
                  <>
                    <div className="admin-project-list">
                      {paginatedProjects.map((project, idx) => {
                        const absoluteIndex = projectStartIdx + idx;
                        return (
                          <article key={project.id} className="admin-project-row">
                            <div className="admin-project-thumb">
                              {project.imageUrl ? (
                                <img src={project.imageUrl} alt={project.title} />
                              ) : (
                                <i className={project.icon || 'ri-global-line'} />
                              )}
                            </div>

                            <div className="admin-project-info">
                              <div className="admin-project-badges">
                                <span
                                  className={`status-badge ${
                                    project.isPublished ? 'is-live' : 'is-draft'
                                  }`}
                                >
                                  {project.isPublished ? 'Publicado' : 'Oculto'}
                                </span>
                                {project.featured && (
                                  <span className="status-badge is-featured">
                                    <i className="ri-star-fill" /> Destaque
                                  </span>
                                )}
                                {project.category && (
                                  <span className="status-badge is-neutral">
                                    {project.category}
                                  </span>
                                )}
                                {project.githubRepoName && (
                                  <span className="status-badge is-neutral">
                                    <i
                                      className={
                                        project.isPrivateRepo ? 'ri-lock-2-line' : 'ri-github-fill'
                                      }
                                    />{' '}
                                    {project.githubRepoName}
                                    {project.isPrivateRepo ? ' (Privado)' : ''}
                                  </span>
                                )}
                              </div>

                              <h3>{project.title}</h3>
                              <p className="admin-project-summary">{project.summary}</p>
                              <p className="admin-project-results">
                                <strong>Resultado:</strong> {project.results}
                              </p>

                              <div className="admin-project-links">
                                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                                  <i className="ri-external-link-line" /> {project.liveUrl}
                                </a>
                              </div>
                            </div>

                            <div className="admin-project-controls">
                              {statusFilter === 'all' && !search.trim() && (
                                <div className="admin-order-btns">
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="Mover para cima"
                                    disabled={absoluteIndex === 0 || busyId === project.id}
                                    onClick={() => void handleMoveOrder(absoluteIndex, 'up')}
                                  >
                                    <i className="ri-arrow-up-s-line" />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-icon-btn"
                                    title="Mover para baixo"
                                    disabled={
                                      absoluteIndex === projects.length - 1 || busyId === project.id
                                    }
                                    onClick={() => void handleMoveOrder(absoluteIndex, 'down')}
                                  >
                                    <i className="ri-arrow-down-s-line" />
                                  </button>
                                </div>
                              )}

                              <button
                                type="button"
                                className="admin-btn-secondary small"
                                disabled={busyId === project.id}
                                onClick={() => void handleTogglePublished(project)}
                              >
                                <i
                                  className={
                                    project.isPublished ? 'ri-eye-off-line' : 'ri-eye-line'
                                  }
                                />
                                <span>{project.isPublished ? 'Ocultar' : 'Publicar'}</span>
                              </button>

                              <button
                                type="button"
                                className="admin-btn-secondary small"
                                onClick={() => openEditProject(project)}
                              >
                                <i className="ri-edit-line" />
                                <span>Editar</span>
                              </button>

                              <button
                                type="button"
                                className="admin-btn-danger small"
                                disabled={busyId === project.id}
                                onClick={() => void handleDelete(project)}
                              >
                                <i className="ri-delete-bin-line" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    <Pagination
                      currentPage={safeProjectPage}
                      totalItems={filteredProjects.length}
                      pageSize={PROJECTS_PAGE_SIZE}
                      onPageChange={setProjectsPage}
                    />
                  </>
                )}
              </section>
            </>
          )}

          {activeTab === 'github' && (
            <section className="admin-panel">
              <GitHubRepoPicker
                existingProjects={projects}
                onSelectRepo={openFromGitHubRepo}
                onEditExisting={openEditProject}
              />
            </section>
          )}

          {activeTab === 'leads' && (
            <LeadsInbox initialLeads={initialLeads} onUnreadCountChange={setUnreadLeads} />
          )}

          {activeTab === 'analytics' && <AnalyticsPanel initialSummary={initialAnalytics} />}

          {isSettingsTab && (
            <SettingsEditor tab={activeTab} config={config} onChange={setConfig} />
          )}

          <div className="admin-page-stepper">
            {prevNav ? (
              <button
                type="button"
                className="admin-stepper-btn"
                onClick={() => navigateTab(prevNav.id)}
              >
                <i className="ri-arrow-left-line" />
                <div>
                  <span>Página anterior</span>
                  <strong>{prevNav.label}</strong>
                </div>
              </button>
            ) : (
              <div />
            )}

            <span className="admin-stepper-counter">
              Seção {currentNavIndex + 1} de {ALL_NAV_ITEMS.length}
            </span>

            {nextNav ? (
              <button
                type="button"
                className="admin-stepper-btn is-next"
                onClick={() => navigateTab(nextNav.id)}
              >
                <div>
                  <span>Próxima página</span>
                  <strong>{nextNav.label}</strong>
                </div>
                <i className="ri-arrow-right-line" />
              </button>
            ) : (
              <div />
            )}
          </div>
        </main>
      </div>

      {isSettingsTab && hasUnsavedSettings && (
        <div className="admin-floating-save-bar" role="status">
          <div className="admin-floating-save-text">
            <i className="ri-edit-circle-fill" />
            <span>Você tem alterações pendentes nesta página</span>
          </div>
          <div className="admin-floating-save-actions">
            <button
              type="button"
              className="admin-btn-secondary small"
              disabled={savingSettings}
              onClick={() => setConfig(JSON.parse(savedConfigSnapshot) as PortfolioConfig)}
            >
              Descartar
            </button>
            <button
              type="button"
              className="admin-btn-primary small"
              disabled={savingSettings || !dbConfigured}
              onClick={handleSaveSettings}
            >
              <i className={savingSettings ? 'ri-loader-4-line spin' : 'ri-save-line'} />
              <span>{savingSettings ? 'Salvando...' : 'Salvar e Publicar'}</span>
            </button>
          </div>
        </div>
      )}

      {modalInitial && (
        <ProjectFormModal
          initial={modalInitial}
          onClose={() => setModalInitial(null)}
          onSaved={handleSavedProject}
        />
      )}
    </div>
  );
}
