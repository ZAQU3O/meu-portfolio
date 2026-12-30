'use client';

import { useMemo, useState } from 'react';
import type { PublicProject } from '@/lib/types';

interface ProjectsShowcaseProps {
  projects: PublicProject[];
}

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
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

  return (
    <section id="projects" className="projects-section">
      <div className="projects-container">
        <div className="projects-header">
          <div>
            <span className="projects-tag">
              <i className="ri-command-line" /> Projetos &amp; Resultados
            </span>
            <h2>Showcase de Projetos</h2>
            <p className="projects-subtitle">
              Projetos publicados e acessíveis online, com foco em experiência real de usuário,
              interface moderna e resultados concretos para o negócio.
            </p>
          </div>
          <a
            href="https://github.com/ZAQU3O?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="projects-github-link"
          >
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

        {filteredProjects.length === 0 ? (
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
                    {project.category && <span className="project-badge">{project.category}</span>}
                  </div>
                ) : (
                  <div className="project-card-top">
                    <div className="project-icon-box">
                      <i className={project.icon || 'ri-global-line'} />
                    </div>
                    <div className="project-meta-badges">
                      {project.featured && (
                        <span className="project-featured-pill">
                          <i className="ri-star-fill" /> Destaque
                        </span>
                      )}
                      {project.category && <span className="project-badge">{project.category}</span>}
                    </div>
                  </div>
                )}

                <div className="project-card-body">
                  <h3>
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      {project.title}
                    </a>
                  </h3>

                  <p className="project-summary">{project.summary}</p>

                  {project.stackTags.length > 0 && (
                    <div className="project-tags">
                      {project.stackTags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="project-result-box">
                    <span className="project-result-label">
                      <i className="ri-checkbox-circle-line" /> Resultado
                    </span>
                    <p>{project.results}</p>
                  </div>

                  <div className="project-actions">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-live-btn"
                    >
                      <span>Ver Projeto Online</span>
                      <i className="ri-external-link-line" />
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
