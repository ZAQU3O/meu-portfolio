const TESTIMONIALS = [
  {
    quote:
      '"A entrega foi muito acima do esperado. O novo fluxo do nosso site melhorou a conversão e reduziu dúvidas no atendimento."',
    name: 'Mariana Alves',
    role: 'Gestora Comercial',
  },
  {
    quote:
      '"Comunicação clara, prazos organizados e código limpo. O projeto saiu com qualidade e sem surpresas."',
    name: 'Rafael Costa',
    role: 'Fundador de Startup',
  },
  {
    quote:
      '"O sistema ficou rápido e fácil de usar. Nosso time adotou a plataforma no primeiro dia sem fricção."',
    name: 'Juliana Pereira',
    role: 'Coordenadora de Operações',
  },
];

export function Testimonials() {
  return (
    <section className="testimonials-section" aria-label="Depoimentos">
      <span className="section-pill">Depoimentos</span>
      <h2>Resultados que geram confiança</h2>

      <div className="testimonials-grid">
        {TESTIMONIALS.map((item) => (
          <article key={item.name} className="testimonial-card">
            <div className="stars" aria-label="5 de 5 estrelas">
              ★★★★★
            </div>
            <p>{item.quote}</p>
            <h3>{item.name}</h3>
            <span>{item.role}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
