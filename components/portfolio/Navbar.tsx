'use client';

import { useEffect, useMemo, useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { PortfolioConfig } from '@/lib/settings-types';

interface NavbarProps {
  config: PortfolioConfig;
}

export function Navbar({ config }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const navItems = useMemo(() => {
    const items: Array<{ href: string; label: string }> = [{ href: '#home', label: 'Início' }];
    if (config.sections.showAbout && config.services.length > 0) {
      items.push({ href: '#about', label: 'Serviços' });
    }
    if (config.sections.showSkills && config.skills.length > 0) {
      items.push({ href: '#skills', label: 'Stack' });
    }
    if (config.sections.showProjects) {
      items.push({ href: '#projects', label: 'Projetos' });
    }
    if (config.sections.showExperience && config.experiences.length > 0) {
      items.push({ href: '#experience', label: 'Trajetória' });
    }
    if (
      config.sections.showCompanies &&
      config.companies.some((c) => c.visible && c.name.trim())
    ) {
      items.push({ href: '#companies', label: 'Empresas' });
    }
    if (config.sections.showFaq && config.faqs.length > 0) {
      items.push({ href: '#faq', label: 'FAQ' });
    }
    if (config.sections.showContact) {
      items.push({ href: '#contact', label: 'Contato' });
    }
    return items;
  }, [config]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    };
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);

      const sections = document.querySelectorAll<HTMLElement>('section[id]');
      let current = 'home';
      sections.forEach((section) => {
        if (y >= section.offsetTop - 150) {
          current = section.id;
        }
      });
      setActiveId(current);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector<HTMLElement>(href);
    if (target) {
      window.scrollTo({ top: Math.max(0, target.offsetTop - 84), behavior: 'smooth' });
    }
  };

  const isDarkHero = config.appearance.heroStyle === 'dark-studio';

  return (
    <>
      <header
        className={`site-nav-wrapper ${scrolled ? 'is-scrolled' : ''} ${
          isDarkHero && !scrolled ? 'is-dark-top' : ''
        }`}
      >
        <div
          className="scroll-progress-bar"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />
        <div className="container-wide">
          <nav className="site-nav" aria-label="Navegação principal">
            <a
              href="#home"
              className="site-logo"
              onClick={(e) => handleLinkClick(e, '#home')}
              aria-label="Voltar ao início"
            >
              <BrandLogo
                size={40}
                logoUrl={config.hero.logoUrl}
                alt={`Logo ${config.hero.brandName}`}
                tone={isDarkHero && !scrolled ? 'light-stroke' : 'dark-stroke'}
                interactiveHover
                glowDot={isDarkHero && !scrolled}
              />
              <div className="site-logo-text">
                <strong>{config.hero.brandName}</strong>
                <span>Full-Stack Dev</span>
              </div>
            </a>

            <div className={`site-nav-links ${menuOpen ? 'is-open' : ''}`}>
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={activeId === item.href.slice(1) ? 'active' : ''}
                  onClick={(e) => handleLinkClick(e, item.href)}
                >
                  {item.label}
                </a>
              ))}
              {config.sections.showContact && (
                <a
                  href="#contact"
                  className="mobile-only-cta"
                  onClick={(e) => handleLinkClick(e, '#contact')}
                >
                  <i className="ri-whatsapp-fill" /> Solicitar Orçamento
                </a>
              )}
            </div>

            <div className="site-nav-actions">
              {config.hero.githubUrl && (
                <a
                  href={config.hero.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nav-icon-link"
                  aria-label="GitHub"
                  title="Ver GitHub"
                >
                  <i className="ri-github-fill" />
                </a>
              )}
              {config.sections.showContact && (
                <a
                  href="#contact"
                  className="nav-cta-btn"
                  onClick={(e) => handleLinkClick(e, '#contact')}
                >
                  <span>Iniciar Projeto</span>
                  <i className="ri-arrow-right-up-line" />
                </a>
              )}
              <button
                type="button"
                className="mobile-menu-btn"
                aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <i className={menuOpen ? 'ri-close-line' : 'ri-menu-line'} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {menuOpen && (
        <div
          className="nav-overlay"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
