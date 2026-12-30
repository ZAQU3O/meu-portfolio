import type { SkillItem } from '@/lib/settings-types';

interface SkillsProps {
  tag: string;
  title: string;
  skills: SkillItem[];
}

export function Skills({ tag, title, skills }: SkillsProps) {
  return (
    <section id="skills" className="section-band section-surface-white">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-code-s-slash-line" /> {tag}
          </span>
          <h2>{title}</h2>
        </div>

        <div className="skills-grid">
          {skills.map((skill) => (
            <div key={skill.id} className="skill-card">
              <div className="skill-icon">
                <i className={skill.icon || 'ri-code-line'} />
              </div>
              <strong>{skill.name}</strong>
              {skill.group && <span className="skill-group">{skill.group}</span>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
