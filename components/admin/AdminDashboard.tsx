'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import type { GitHubRepoItem, Project } from '@/lib/types';
import { GitHubRepoPicker } from './GitHubRepoPicker';
import { ProjectFormModal, type ProjectModalInitial } from './ProjectFormModal';

interface AdminDashboardProps {
  adminEmail: string;
  initialProjects: Project[];
  dbConfigured: boolean;
  initialDbError: string | null;
}

function formatRepoTitle(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function AdminDashboard({
  adminEmail,
  initialProjects,
  dbConfigured,
  initialDbError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeTab, setActiveTab] = useState<'projects' | 'github'>('projects');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [modalInitial, setModalInitial] = useState<ProjectModalInitial | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    initialDbError ? { type: 'error', text: initialDbError } : null
  );

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setFeedback((curr) => (curr?.text === text ? null : curr));
      }, 4000);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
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

  const handleSaved = (saved: Project, mode: 'create' | 'edit') => {
    setProjects((prev) => {
      const next =
        mode === 'edit' ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
      return [...next].sort((a, b) => a.displayOrder - b.displayOrder);
    });
    setModalInitial(null);
    setActiveTab('projects');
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

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const current = projects[index];
    const neighbor = projects[targetIndex];
    setBusyId(current.id);

    const nextCurrentOrder = neighbor.displayOrder === current.displayOrder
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
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: 'DELETE',
      });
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
      showFeedback('success', 'Projetos iniciais (ModaSaaS e Fit Way) carregados no Neon!');
    } finally {
      setSeeding(false);
    }
  };

  const stats = useMemo(
    () => ({
      total: projects.length,
      published: projects.filter((p) => p.isPublished).length,
      hidden: projects.filter((p) => !p.isPublished).length,
      fromGithub: projects.filter((p) => p.githubRepoId !== null).length,
    }),
    [projects]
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

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <img src="/imgs/zaqueo logo.png" alt="Logo Zaqueu" width={40} height={40} />
          <div>
            <h1>Gerenciador do Portfólio</h1>
            <span>{adminEmail}</span>
          </div>
        </div>

        <div className="admin-topbar-actions">
          <Link href="/" className="admin-btn-secondary">
            <i className="ri-external-link-line" />
            <span>Ver Portfólio</span>
          </Link>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={openCreateManual}
            disabled={!dbConfigured}
          >
            <i className="ri-add-line" />
            <span>Novo Projeto</span>
          </button>
          <button type="button" className="admin-btn-ghost" onClick={handleLogout}>
            <i className="ri-logout-box-r-line" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      <main className="admin-main">
        {!dbConfigured && (
          <div className="admin-alert is-warning">
            <i className="ri-database-2-line" />
            <div>
              <strong>Banco Neon Postgres não configurado</strong>
              <p>
                Adicione <code>DATABASE_URL</code> do seu projeto Neon no <code>.env.local</code>{' '}
                (ou na Vercel) para salvar, editar e publicar projetos.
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

        <section className="admin-stats-grid" aria-label="Resumo de projetos">
          <div className="admin-stat-card">
            <span>Total cadastrados</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Publicados no site</span>
            <strong>{stats.published}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Ocultos / Rascunho</span>
            <strong>{stats.hidden}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Vinculados ao GitHub</span>
            <strong>{stats.fromGithub}</strong>
          </div>
        </section>

        <div className="admin-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            className={activeTab === 'projects' ? 'active' : ''}
            onClick={() => setActiveTab('projects')}
          >
            <i className="ri-folder-3-line" />
            <span>Meus Projetos ({projects.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'github'}
            className={activeTab === 'github' ? 'active' : ''}
            onClick={() => setActiveTab('github')}
          >
            <i className="ri-github-fill" />
            <span>Importar do GitHub</span>
          </button>
        </div>

        {activeTab === 'projects' ? (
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
                  Escolha um repositório do seu GitHub para expor o link do site e o resumo, cadastre
                  um projeto manual ou carregue os 2 projetos iniciais.
                </p>
                <div className="admin-empty-actions">
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={() => setActiveTab('github')}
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
              <div className="admin-project-list">
                {filteredProjects.map((project, idx) => (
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
                          className={`status-badge ${project.isPublished ? 'is-live' : 'is-draft'}`}
                        >
                          {project.isPublished ? 'Publicado' : 'Oculto'}
                        </span>
                        {project.featured && (
                          <span className="status-badge is-featured">
                            <i className="ri-star-fill" /> Destaque
                          </span>
                        )}
                        {project.category && (
                          <span className="status-badge is-neutral">{project.category}</span>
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
                            disabled={idx === 0 || busyId === project.id}
                            onClick={() => void handleMoveOrder(idx, 'up')}
                          >
                            <i className="ri-arrow-up-s-line" />
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn"
                            title="Mover para baixo"
                            disabled={idx === projects.length - 1 || busyId === project.id}
                            onClick={() => void handleMoveOrder(idx, 'down')}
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
                        <i className={project.isPublished ? 'ri-eye-off-line' : 'ri-eye-line'} />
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
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="admin-panel">
            <GitHubRepoPicker
              existingProjects={projects}
              onSelectRepo={openFromGitHubRepo}
              onEditExisting={openEditProject}
            />
          </section>
        )}
      </main>

      {modalInitial && (
        <ProjectFormModal
          initial={modalInitial}
          onClose={() => setModalInitial(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
