const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5589994111573';

export function Hero() {
  return (
    <section id="home" className="hero-section">
      <div className="hero-content">
        <div className="hero-top">
          <span className="eyebrow">
            <span className="status-dot" aria-hidden="true" />
            Disponível para projetos freelance e remotos
          </span>

          <h1>Soluções Web Full-Stack com foco em resultado de negócio</h1>

          <p className="hero-description">
            Eu transformo ideias em produtos digitais rápidos, intuitivos e escaláveis. Trabalho com
            Next.js, React, Node.js e bancos de dados para construir sistemas que reduzem retrabalho,
            melhoram a experiência do usuário e aceleram vendas.
          </p>

          <div className="hero-buttons">
            <a href="#contact" className="btn-primary">
              <span>Solicitar Orçamento</span>
              <i className="ri-arrow-right-line" />
            </a>
            <a
              href="https://github.com/ZAQU3O"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <i className="ri-github-fill" />
              <span>Ver GitHub</span>
            </a>
          </div>

          <div className="hero-highlights">
            <span>
              <i className="ri-timer-flash-line" /> Entregas com prazo claro
            </span>
            <span>
              <i className="ri-rocket-2-line" /> Performance e SEO técnico
            </span>
            <span>
              <i className="ri-message-2-line" /> Comunicação direta no WhatsApp
            </span>
          </div>
        </div>

        <div className="hero-socials">
          <p>Outras Redes Sociais:</p>
          <div className="social-icons">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <i className="ri-whatsapp-fill" />
            </a>
            <a
              href="https://instagram.com/zaqueeo"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <i className="ri-instagram-fill" />
            </a>
            <a
              href="https://discord.com/users/762116739268870166"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
              title="Discord"
            >
              <i className="ri-discord-fill" />
            </a>
          </div>
        </div>
      </div>

      <div className="hero-media">
        <img
          src="/imgs/TCA_9222.jpg"
          alt="Foto de Zaqueu, desenvolvedor full-stack"
          width={520}
          height={600}
        />
      </div>
    </section>
  );
}
