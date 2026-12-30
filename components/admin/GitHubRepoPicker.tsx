'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import type { GitHubRepoItem, Project } from '@/lib/types';

const REPOS_PAGE_SIZE = 8;

interface GitHubRepoPickerProps {
  existingProjects: Project[];
  onSelectRepo: (repo: GitHubRepoItem) => void;
  onEditExisting: (project: Project) => void;
}

export function GitHubRepoPicker({
  existingProjects,
  onSelectRepo,
  onEditExisting,
}: GitHubRepoPickerProps) {
  const [repos, setRepos] = useState<GitHubRepoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [includesPrivate, setIncludesPrivate] = useState(false);
  const [username, setUsername] = useState('ZAQU3O');
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'private' | 'public' | 'new'>(
    'all'
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search, visibilityFilter]);

  const loadRepos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/github/repos', { cache: 'no-store' });
      const data = (await response.json()) as {
        repos?: GitHubRepoItem[];
        includesPrivate?: boolean;
        username?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || 'Erro ao carregar repositórios do GitHub.');
        return;
      }

      setRepos(data.repos || []);
      setIncludesPrivate(Boolean(data.includesPrivate));
      if (data.username) setUsername(data.username);
    } catch {
      setError('Falha de rede ao consultar o GitHub.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRepos();
  }, [loadRepos]);

  const importedByRepoId = useMemo(() => {
    const map = new Map<number, Project>();
    for (const project of existingProjects) {
      if (project.githubRepoId !== null) {
        map.set(project.githubRepoId, project);
      }
    }
    return map;
  }, [existingProjects]);

  const filteredRepos = useMemo(() => {
    const query = search.trim().toLowerCase();
    return repos.filter((repo) => {
      const imported = importedByRepoId.has(repo.id);
      if (visibilityFilter === 'private' && !repo.isPrivate) return false;
      if (visibilityFilter === 'public' && repo.isPrivate) return false;
      if (visibilityFilter === 'new' && imported) return false;
      if (!query) return true;
      return (
        repo.name.toLowerCase().includes(query) ||
        (repo.description || '').toLowerCase().includes(query) ||
        (repo.language || '').toLowerCase().includes(query) ||
        repo.topics.some((t) => t.toLowerCase().includes(query))
      );
    });
  }, [repos, search, visibilityFilter, importedByRepoId]);

  const totalPages = Math.max(1, Math.ceil(filteredRepos.length / REPOS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRepos = filteredRepos.slice(
    (safePage - 1) * REPOS_PAGE_SIZE,
    safePage * REPOS_PAGE_SIZE
  );

  return (
    <div className="github-picker">
      <div className={`admin-alert ${includesPrivate ? 'is-info' : 'is-warning'}`}>
        <i className={includesPrivate ? 'ri-shield-check-line' : 'ri-lock-unlock-line'} />
        <div>
          <strong>
            {includesPrivate
              ? `Conectado ao GitHub (${username}) — Públicos e Privados habilitados`
              : `Modo somente públicos (${username})`}
          </strong>
          <p>
            {includesPrivate
              ? 'Escolha qualquer repositório abaixo para adicionar o link do site publicado e o resumo no seu portfólio. Repositórios privados nunca têm o código exposto.'
              : 'Configure a variável GITHUB_TOKEN com um Fine-Grained Token (somente leitura) para também listar seus repositórios privados aqui.'}
          </p>
        </div>
        <button
          type="button"
          className="admin-btn-secondary small"
          onClick={() => void loadRepos()}
          disabled={loading}
        >
          <i className={loading ? 'ri-loader-4-line spin' : 'ri-refresh-line'} />
          <span>Atualizar</span>
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <i className="ri-search-line" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar repositório por nome, descrição ou linguagem..."
          />
        </div>

        <div className="admin-filter-pills">
          <button
            type="button"
            className={visibilityFilter === 'all' ? 'active' : ''}
            onClick={() => setVisibilityFilter('all')}
          >
            Todos ({repos.length})
          </button>
          <button
            type="button"
            className={visibilityFilter === 'new' ? 'active' : ''}
            onClick={() => setVisibilityFilter('new')}
          >
            Não importados
          </button>
          <button
            type="button"
            className={visibilityFilter === 'private' ? 'active' : ''}
            onClick={() => setVisibilityFilter('private')}
          >
            Privados ({repos.filter((r) => r.isPrivate).length})
          </button>
          <button
            type="button"
            className={visibilityFilter === 'public' ? 'active' : ''}
            onClick={() => setVisibilityFilter('public')}
          >
            Públicos ({repos.filter((r) => !r.isPrivate).length})
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-alert is-error">
          <i className="ri-close-circle-line" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="admin-empty-state">
          <i className="ri-loader-4-line spin" />
          <p>Buscando seus repositórios no GitHub...</p>
        </div>
      ) : filteredRepos.length === 0 ? (
        <div className="admin-empty-state">
          <i className="ri-git-repository-line" />
          <p>Nenhum repositório encontrado com os filtros atuais.</p>
        </div>
      ) : (
        <>
          <div className="github-repo-grid">
            {paginatedRepos.map((repo) => {
            const importedProject = importedByRepoId.get(repo.id);
            const updatedLabel = new Date(repo.updatedAt).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });

            return (
              <article key={repo.id} className="github-repo-card">
                <div className="github-repo-top">
                  <div className="github-repo-title">
                    <i className={repo.isPrivate ? 'ri-lock-2-line' : 'ri-git-repository-line'} />
                    <h3>{repo.name}</h3>
                  </div>
                  <div className="github-repo-badges">
                    <span className={`repo-pill ${repo.isPrivate ? 'is-private' : 'is-public'}`}>
                      {repo.isPrivate ? 'Privado' : 'Público'}
                    </span>
                    {importedProject && (
                      <span className="repo-pill is-imported">No portfólio</span>
                    )}
                  </div>
                </div>

                <p className="github-repo-desc">
                  {repo.description || 'Sem descrição no GitHub — você poderá escrever o resumo comercial ao selecionar.'}
                </p>

                <div className="github-repo-meta">
                  {repo.language && (
                    <span>
                      <i className="ri-code-line" /> {repo.language}
                    </span>
                  )}
                  <span>
                    <i className="ri-time-line" /> {updatedLabel}
                  </span>
                  {repo.homepage && (
                    <a href={repo.homepage} target="_blank" rel="noopener noreferrer">
                      <i className="ri-link" /> Site configurado
                    </a>
                  )}
                </div>

                <div className="github-repo-actions">
                  {importedProject ? (
                    <button
                      type="button"
                      className="admin-btn-secondary full-width"
                      onClick={() => onEditExisting(importedProject)}
                    >
                      <i className="ri-edit-line" />
                      <span>Editar no Portfólio</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="admin-btn-primary full-width"
                      onClick={() => onSelectRepo(repo)}
                    >
                      <i className="ri-add-circle-line" />
                      <span>Selecionar para o Portfólio</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={filteredRepos.length}
            pageSize={REPOS_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
