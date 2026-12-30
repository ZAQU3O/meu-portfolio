import type { PortfolioConfig } from '@/lib/settings-types';

interface HeroProps {
  config: PortfolioConfig;
}

export function Hero({ config }: HeroProps) {
  const { hero, appearance, bot } = config;
  const isDark = appearance.heroStyle === 'dark-studio';
  const whatsappNumber = (bot.whatsappNumber || '5589994111573').replace(/\D/g, '');

  return (
    <section id="home" className={`hero-band ${isDark ? 'is-dark' : 'is-light'}`}>
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-ambient-glow" aria-hidden="true" />
      <div className="hero-ambient-glow-secondary" aria-hidden="true" />

      <div className="container-wide hero-layout">
        <div className="hero-content">
          <div className="hero-top">
            {hero.eyebrow && (
              <span className="eyebrow">
                {hero.availableForWork && <span className="status-dot" aria-hidden="true" />}
                {hero.eyebrow}
              </span>
            )}

            <h1>{hero.headline}</h1>

            <p className="hero-description">{hero.description}</p>

            <div className="hero-buttons">
              <a href="#contact" className="btn-accent btn-lg">
                <span>{hero.primaryCtaLabel || 'Solicitar Orçamento'}</span>
                <i className="ri-arrow-right-line" />
              </a>
              <a href="#projects" className="btn-outline btn-lg">
                <i className="ri-layout-grid-line" />
                <span>Ver Projetos</span>
              </a>
              {hero.resumeUrl && (
                <a
                  href={hero.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-hero"
                >
                  <i className="ri-file-download-line" />
                  <span>{hero.resumeLabel || 'Baixar Currículo'}</span>
                </a>
              )}
            </div>

            {hero.highlights.length > 0 && (
              <div className="hero-highlights">
                {hero.highlights.map((item, idx) => (
                  <div key={`${idx}-${item}`} className="hero-highlight-chip">
                    <i className="ri-check-double-line" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="hero-bottom-bar">
            <div className="hero-socials">
              <span className="hero-socials-label">Canais diretos</span>
              <div className="social-icons">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <i className="ri-whatsapp-fill" />
                </a>
                {hero.githubUrl && (
                  <a
                    href={hero.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    title="GitHub"
                  >
                    <i className="ri-github-fill" />
                  </a>
                )}
                {hero.instagramUrl && (
                  <a
                    href={hero.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    title="Instagram"
                  >
                    <i className="ri-instagram-fill" />
                  </a>
                )}
                {hero.discordUrl && (
                  <a
                    href={hero.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Discord"
                    title="Discord"
                  >
                    <i className="ri-discord-fill" />
                  </a>
                )}
                {hero.linkedinUrl && (
                  <a
                    href={hero.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                  >
                    <i className="ri-linkedin-fill" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="hero-media">
          <div className="hero-portrait-frame">
            <div className="hero-portrait-ring" aria-hidden="true" />
            <img
              src={hero.avatarUrl || '/imgs/TCA_9222.jpg'}
              alt={`Foto de ${hero.brandName}, desenvolvedor full-stack`}
              width={540}
              height={640}
            />
            {hero.availableForWork && (
              <div className="hero-status-chip">
                <span className="status-dot" aria-hidden="true" />
                <span>Online para novos projetos</span>
              </div>
            )}
            <div className="hero-floating-card">
              <div className="hero-floating-icon">
                <i className="ri-code-s-slash-line" />
              </div>
              <div>
                <strong>Full-Stack Developer</strong>
                <span>Next.js • React • Node.js • Postgres</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
