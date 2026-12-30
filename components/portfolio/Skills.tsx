const SKILLS = [
  { name: 'React', icon: 'ri-reactjs-line' },
  { name: 'Next.js', icon: 'ri-terminal-box-line' },
  { name: 'Node.js', icon: 'ri-nodejs-line' },
  { name: 'TypeScript', icon: 'ri-code-box-line' },
  { name: 'JavaScript', icon: 'ri-javascript-line' },
  { name: 'PostgreSQL', icon: 'ri-database-line' },
  { name: 'MongoDB', icon: 'ri-database-2-line' },
  { name: 'HTML5 / CSS3', icon: 'ri-html5-line' },
  { name: 'Git & GitHub', icon: 'ri-github-fill' },
  { name: 'REST APIs', icon: 'ri-layout-line' },
];

export function Skills() {
  return (
    <section id="skills" className="skills-section">
      <span className="section-pill">
        <i className="ri-code-s-slash-line" /> Stack Tecnológico
      </span>
      <h2>Ferramentas que uso no dia a dia</h2>

      <div className="skills-grid">
        {SKILLS.map((skill) => (
          <div key={skill.name} className="skill-card">
            <div className="skill-icon">
              <i className={skill.icon} />
            </div>
            <span>{skill.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
