import Link from 'next/link';
import type { PortfolioConfig } from '@/lib/settings-types';

interface FooterProps {
  config: PortfolioConfig;
}

export function Footer({ config }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container-wide footer-inner">
        <div className="footer-brand">
          <img
            src={config.hero.logoUrl || '/imgs/zaqueo logo.png'}
            alt={config.hero.brandName}
            width={34}
            height={34}
          />
          <div>
            <strong>{config.hero.brandName}</strong>
            <span>{config.footerCopyright}</span>
          </div>
        </div>

        <div className="footer-links">
          <a href="#home">Início</a>
          {config.sections.showAbout && <a href="#about">Serviços</a>}
          {config.sections.showSkills && <a href="#skills">Stack</a>}
          {config.sections.showProjects && <a href="#projects">Projetos</a>}
          {config.sections.showContact && <a href="#contact">Contato</a>}
          {config.hero.resumeUrl && (
            <a href={config.hero.resumeUrl} target="_blank" rel="noopener noreferrer">
              {config.hero.resumeLabel || 'Currículo'}
            </a>
          )}
          <Link href="/admin" className="footer-admin-link">
            <i className="ri-shield-keyhole-line" /> Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
