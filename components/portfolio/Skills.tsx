'use client';

import { useMemo, useState } from 'react';
import type { SkillItem } from '@/lib/settings-types';

interface SkillsProps {
  tag: string;
  title: string;
  skills: SkillItem[];
}

export function Skills({ tag, title, skills }: SkillsProps) {
  const [selectedGroup, setSelectedGroup] = useState('Todos');

  const groups = useMemo(() => {
    const unique = Array.from(
      new Set(skills.map((s) => s.group?.trim()).filter((g): g is string => Boolean(g)))
    );
    return unique.length > 1 ? ['Todos', ...unique] : [];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedGroup === 'Todos') return skills;
    return skills.filter((s) => s.group === selectedGroup);
  }, [skills, selectedGroup]);

  return (
    <section id="skills" className="section-band section-surface-white">
      <div className="container-wide">
        <div className="section-heading-row">
          <div className="section-heading">
            <span className="section-pill">
              <i className="ri-code-s-slash-line" /> {tag}
            </span>
            <h2>{title}</h2>
          </div>

          {groups.length > 0 && (
            <div className="skills-filter-bar" role="tablist" aria-label="Filtrar tecnologias">
              {groups.map((group) => (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={selectedGroup === group}
                  className={selectedGroup === group ? 'active' : ''}
                  onClick={() => setSelectedGroup(group)}
                >
                  {group}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="skills-grid">
          {filteredSkills.map((skill) => (
            <div key={skill.id} className="skill-card">
              <div className="skill-icon">
                <i className={skill.icon || 'ri-code-line'} />
              </div>
              <div className="skill-text">
                <strong>{skill.name}</strong>
                {skill.group && <span className="skill-group">{skill.group}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
