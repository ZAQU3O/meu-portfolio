const SERVICES = [
  {
    title: 'Desenvolvimento Front-End',
    description:
      'Interfaces modernas, rápidas e responsivas com Next.js, React, TypeScript e atenção total à experiência do usuário.',
    image: '/imgs/site exemplo.jpeg',
    alt: 'Exemplo de desenvolvimento front-end',
  },
  {
    title: 'Desenvolvimento Back-End',
    description:
      'APIs robustas, seguras e escaláveis com Node.js, autenticação protegida e bancos relacionais/NoSQL como PostgreSQL e MongoDB.',
    image: '/imgs/back end.jpeg',
    alt: 'Exemplo de desenvolvimento back-end',
  },
  {
    title: 'Integração Full-Stack',
    description:
      'Soluções completas de ponta a ponta — do design da interface ao banco de dados, deploy em nuvem e otimização de performance.',
    image: '/imgs/database dev.jpeg',
    alt: 'Exemplo de integração full-stack',
  },
];

export function About() {
  return (
    <section id="about" className="about-section">
      <span className="section-pill">Sobre Desenvolvimento Web</span>
      <h2>Eu crio websites e aplicações modernas, rápidas e focadas em resultado.</h2>

      <div className="about-grid">
        {SERVICES.map((service) => (
          <article key={service.title} className="about-card">
            <div className="about-card-inner">
              <img
                src={service.image}
                alt={service.alt}
                loading="lazy"
                width={400}
                height={180}
              />
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
