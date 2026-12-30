'use client';

import { useMemo, useState } from 'react';
import type { ProjectsEmptyStateConfig } from '@/lib/settings-types';
import { trackEvent } from '@/lib/track-client';
import type { PublicProject } from '@/lib/types';

interface ProjectsShowcaseProps {
  projects: PublicProject[];
  tag: string;
  title: string;
  subtitle: string;
  githubUrl: string;
  emptyState: ProjectsEmptyStateConfig;
}

export function ProjectsShowcase({
  projects,
  tag,
  title,
  subtitle,
  githubUrl,
  emptyState,
}: ProjectsShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category?.trim()).filter((c): c is string => Boolean(c)))
    );
    return unique.length > 1 ? ['Todos', ...unique] : [];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'Todos') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const repoExploreUrl = githubUrl
    ? githubUrl.includes('?')
      ? githubUrl
      : `${githubUrl.replace(/\/$/, '')}?tab=repositories`
    : 'https://github.com/ZAQU3O?tab=repositories';

  const handleProjectClick = (project: PublicProject) => {
    trackEvent('project_click', project.id, project.title);
  };

  return (
    <section id="projects" className="section-band section-surface-dark">
      <div className="container-wide">
        <div className="projects-header">
          <div>
            <span className="projects-tag">
              <i className="ri-command-line" /> {tag}
            </span>
            <h2>{title}</h2>
            <p className="projects-subtitle">{subtitle}</p>
          </div>
          <a
            href={repoExploreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="projects-github-link"
          >
            <i className="ri-github-fill" />
            <span>Explorar GitHub</span>
            <i className="ri-arrow-right-up-line" />
          </a>
        </div>

        {categories.length > 0 && (
          <div className="projects-filters" role="tablist" aria-label="Filtrar projetos por categoria">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={selectedCategory === category ? 'active' : ''}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {projects.length === 0 ? (
          <div className="projects-empty-showcase">
            <div className="projects-empty-icon">
              <i className="ri-sparkling-2-line" />
            </div>
            <h3>{emptyState.title || 'Novos projetos em breve'}</h3>
            <p>
              {emptyState.message ||
                'Estou atualizando os cases públicos do meu portfólio. Fale comigo para ver demonstrações.'}
            </p>
            {emptyState.ctaLabel && emptyState.ctaUrl && (
              <a
                href={emptyState.ctaUrl}
                target={emptyState.ctaUrl.startsWith('#') ? undefined : '_blank'}
                rel={emptyState.ctaUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
                className="btn-accent"
              >
                <span>{emptyState.ctaLabel}</span>
                <i className="ri-arrow-right-line" />
              </a>
            )}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="projects-empty">
            <i className="ri-folder-open-line" />
            <p>Nenhum projeto publicado nesta categoria ainda.</p>
          </div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className={`project-card ${project.featured ? 'is-featured' : ''}`}
              >
                {project.imageUrl ? (
                  <div className="project-cover">
                    <img src={project.imageUrl} alt={project.title} loading="lazy" />
                    <div className="project-cover-overlay" aria-hidden="true" />
                    <div className="project-cover-top-row">
                      <span className="project-live-pill">
                        <span className="live-dot" aria-hidden="true" /> Online
                      </span>
                      <div className="project-cover-badges">
                        {project.featured && (
                          <span className="project-featured-pill">
                            <i className="ri-star-fill" /> Destaque
                          </span>
                        )}
                        {project.category && <span className="project-badge">{project.category}</span>}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="project-banner-fallback">
                    <div className="project-banner-grid" aria-hidden="true" />
                    <div className="project-card-top">
                      <div className="project-icon-box">
                        <i className={project.icon || 'ri-global-line'} />
                      </div>
                      <div className="project-meta-badges">
                        <span className="project-live-pill">
                          <span className="live-dot" aria-hidden="true" /> Online
                        </span>
                        {project.featured && (
                          <span className="project-featured-pill">
                            <i className="ri-star-fill" /> Destaque
                          </span>
                        )}
                        {project.category && <span className="project-badge">{project.category}</span>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="project-card-body">
                  <h3>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleProjectClick(project)}
                    >
                      {project.title}
                    </a>
                  </h3>

                  <p className="project-summary">{project.summary}</p>

                  {project.stackTags.length > 0 && (
                    <div className="project-tags">
                      {project.stackTags.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  )}

                  <div className="project-result-box">
                    <span className="project-result-label">
                      <i className="ri-checkbox-circle-fill" /> Impacto &amp; Resultado
                    </span>
                    <p>{project.results}</p>
                  </div>

                  <div className="project-actions">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-live-btn"
                      onClick={() => handleProjectClick(project)}
                    >
                      <span>Explorar Projeto Online</span>
                      <i className="ri-arrow-right-up-line" />
                    </a>
                    {project.githubRepoUrl && (
                      <a
                        href={project.githubRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-code-btn"
                        aria-label={`Ver código de ${project.title} no GitHub`}
                      >
                        <i className="ri-github-fill" />
                        <span>Código</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
