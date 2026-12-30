import type { ExperienceItem } from '@/lib/settings-types';

interface ExperienceSectionProps {
  tag: string;
  title: string;
  experiences: ExperienceItem[];
}

export function ExperienceSection({ tag, title, experiences }: ExperienceSectionProps) {
  return (
    <section id="experience" className="section-band section-surface-white">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-briefcase-4-line" /> {tag}
          </span>
          <h2>{title}</h2>
        </div>

        <div className="experience-timeline">
          {experiences.map((exp) => (
            <article key={exp.id} className="experience-card">
              <div className="experience-period">
                <span>{exp.period}</span>
              </div>
              <div className="experience-body">
                <h3>{exp.role}</h3>
                {exp.company && <p className="experience-company">{exp.company}</p>}
                <p className="experience-desc">{exp.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
