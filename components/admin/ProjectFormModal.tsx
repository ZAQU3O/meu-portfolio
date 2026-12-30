'use client';

import { useEffect, useState } from 'react';
import type { Project, ProjectPayload } from '@/lib/types';
import { ImageUploadField } from './ImageUploadField';

export interface ProjectModalInitial {
  mode: 'create' | 'edit';
  projectId?: string;
  values: ProjectPayload;
}

interface ProjectFormModalProps {
  initial: ProjectModalInitial;
  onClose: () => void;
  onSaved: (project: Project, mode: 'create' | 'edit') => void;
}

const ICON_OPTIONS = [
  { value: 'ri-global-line', label: 'Web' },
  { value: 'ri-store-2-line', label: 'E-commerce' },
  { value: 'ri-rocket-2-line', label: 'SaaS / Launch' },
  { value: 'ri-heart-pulse-line', label: 'Saúde / Fitness' },
  { value: 'ri-dashboard-3-line', label: 'Dashboard' },
  { value: 'ri-smartphone-line', label: 'App / Mobile' },
  { value: 'ri-building-4-line', label: 'Empresarial' },
  { value: 'ri-robot-2-line', label: 'IA / Automação' },
  { value: 'ri-code-s-slash-line', label: 'API / Dev' },
];

export function ProjectFormModal({ initial, onClose, onSaved }: ProjectFormModalProps) {
  const [title, setTitle] = useState(initial.values.title || '');
  const [liveUrl, setLiveUrl] = useState(initial.values.liveUrl || '');
  const [summary, setSummary] = useState(initial.values.summary || '');
  const [results, setResults] = useState(initial.values.results || '');
  const [category, setCategory] = useState(initial.values.category || '');
  const [stackTagsText, setStackTagsText] = useState((initial.values.stackTags || []).join(', '));
  const [imageUrl, setImageUrl] = useState(initial.values.imageUrl || '');
  const [icon, setIcon] = useState(initial.values.icon || 'ri-global-line');
  const [featured, setFeatured] = useState(Boolean(initial.values.featured));
  const [isPublished, setIsPublished] = useState(initial.values.isPublished ?? true);
  const [showGithubLink, setShowGithubLink] = useState(
    initial.values.isPrivateRepo ? false : Boolean(initial.values.showGithubLink)
  );
  const [displayOrder, setDisplayOrder] = useState<string>(
    initial.values.displayOrder !== undefined ? String(initial.values.displayOrder) : ''
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPrivateRepo = Boolean(initial.values.isPrivateRepo);
  const hasGithubRepo = Boolean(initial.values.githubRepoUrl);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload: ProjectPayload = {
      githubRepoId: initial.values.githubRepoId ?? null,
      githubRepoName: initial.values.githubRepoName ?? null,
      githubRepoUrl: initial.values.githubRepoUrl ?? null,
      isPrivateRepo,
      showGithubLink: isPrivateRepo ? false : showGithubLink,
      title,
      liveUrl,
      summary,
      results,
      category: category || null,
      stackTags: stackTagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      imageUrl: imageUrl || null,
      icon,
      featured,
      isPublished,
      displayOrder: displayOrder.trim() !== '' ? Number(displayOrder) : undefined,
    };

    try {
      const endpoint =
        initial.mode === 'edit' && initial.projectId
          ? `/api/admin/projects/${initial.projectId}`
          : '/api/admin/projects';
      const method = initial.mode === 'edit' ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { project?: Project; error?: string };
      if (!response.ok || !data.project) {
        setError(data.error || 'Não foi possível salvar o projeto.');
        return;
      }

      onSaved(data.project, initial.mode);
    } catch {
      setError('Erro de conexão ao salvar o projeto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div>
            <h2>{initial.mode === 'edit' ? 'Editar Projeto' : 'Publicar Projeto no Portfólio'}</h2>
            <p>Configure o link do resultado online, resumo comercial e visibilidade.</p>
          </div>
          <button type="button" className="admin-icon-btn" onClick={onClose} aria-label="Fechar">
            <i className="ri-close-line" />
          </button>
        </div>

        {initial.values.githubRepoName && (
          <div className={`admin-repo-banner ${isPrivateRepo ? 'is-private' : 'is-public'}`}>
            <i className={isPrivateRepo ? 'ri-lock-2-line' : 'ri-github-fill'} />
            <div>
              <strong>
                Origem GitHub: {initial.values.githubRepoName} (
                {isPrivateRepo ? 'Repositório Privado' : 'Repositório Público'})
              </strong>
              <p>
                {isPrivateRepo
                  ? 'O link do repositório privado nunca é exposto no portfólio — visitantes verão apenas o link do site publicado e o resumo.'
                  : 'Você pode escolher se deseja ou não exibir o botão de código ao lado do link do site.'}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="admin-alert is-error" role="alert">
            <i className="ri-error-warning-line" />
            <span>{error}</span>
          </div>
        )}

        <form className="admin-modal-form" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="proj-title">Título no Portfólio *</label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Site Institucional — Empresa XYZ"
                required
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-category">Categoria</label>
              <input
                id="proj-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: E-commerce, SaaS, Institucional"
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="proj-live-url">Link do Site / Resultado Online *</label>
            <input
              id="proj-live-url"
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://site-do-cliente.com.br"
              required
            />
            <small>
              Link principal que os visitantes vão abrir para ver o projeto funcionando na prática.
            </small>
          </div>

          <div className="admin-field">
            <label htmlFor="proj-summary">Resumo do Projeto *</label>
            <textarea
              id="proj-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explique o que foi desenvolvido, para quem e qual problema resolve..."
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="proj-results">Resultados Entregues *</label>
            <textarea
              id="proj-results"
              rows={2}
              value={results}
              onChange={(e) => setResults(e.target.value)}
              placeholder="Ex: Site no ar com carregamento rápido, captação de leads via WhatsApp e painel administrativo."
              required
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="proj-tags">Stack / Tags (separadas por vírgula)</label>
              <input
                id="proj-tags"
                type="text"
                value={stackTagsText}
                onChange={(e) => setStackTagsText(e.target.value)}
                placeholder="Next.js, TypeScript, Postgres, Vercel"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="proj-order">Ordem de Exibição</label>
              <input
                id="proj-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="Automática (ex: 1, 2, 3)"
              />
            </div>
          </div>

          <ImageUploadField
            label="Imagem de Capa / Print do Projeto (opcional)"
            value={imageUrl}
            onChange={setImageUrl}
            previewShape="wide"
            maxWidth={1100}
            helperText="Envie um print do site direto do seu computador ou cole uma URL. Se deixar vazio, o card exibe o ícone abaixo."
          />

          <div className="admin-field">
            <label>Ícone do Card (usado quando não há imagem de capa)</label>
            <div className="admin-icon-picker">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={icon === opt.value ? 'active' : ''}
                  onClick={() => setIcon(opt.value)}
                  title={opt.label}
                >
                  <i className={opt.value} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="admin-checkbox-group">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publicar imediatamente no portfólio</span>
            </label>

            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Marcar como projeto em destaque</span>
            </label>

            {hasGithubRepo && !isPrivateRepo && (
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={showGithubLink}
                  onChange={(e) => setShowGithubLink(e.target.checked)}
                />
                <span>Exibir também link para o código no GitHub</span>
              </label>
            )}
          </div>

          <div className="admin-modal-footer">
            <button type="button" className="admin-btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              <i className={saving ? 'ri-loader-4-line spin' : 'ri-save-line'} />
              <span>{saving ? 'Salvando...' : 'Salvar e Publicar'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
