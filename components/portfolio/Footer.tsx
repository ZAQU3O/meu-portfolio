import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { PortfolioConfig } from '@/lib/settings-types';

interface FooterProps {
  config: PortfolioConfig;
}

export function Footer({ config }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container-wide footer-inner">
        <div className="footer-brand">
          <BrandLogo
            size={36}
            logoUrl={config.hero.logoUrl}
            alt={config.hero.brandName}
            tone="light-stroke"
            interactiveHover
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
