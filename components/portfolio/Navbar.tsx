'use client';

import { useEffect, useMemo, useState } from 'react';
import type { PortfolioConfig } from '@/lib/settings-types';

interface NavbarProps {
  config: PortfolioConfig;
}

export function Navbar({ config }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);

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
      if (window.innerWidth > 900) setMenuOpen(false);
    };
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      const sections = document.querySelectorAll<HTMLElement>('section[id]');
      let current = 'home';
      sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 140) {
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
      window.scrollTo({ top: Math.max(0, target.offsetTop - 80), behavior: 'smooth' });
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
        <div className="container-wide">
          <nav className="site-nav" aria-label="Navegação principal">
            <a
              href="#home"
              className="site-logo"
              onClick={(e) => handleLinkClick(e, '#home')}
              aria-label="Voltar ao início"
            >
              <img
                src={config.hero.logoUrl || '/imgs/zaqueo logo.png'}
                alt={`Logo ${config.hero.brandName}`}
                width={42}
                height={42}
              />
              <span>{config.hero.brandName}</span>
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
              {config.hero.githubUrl && (
                <a
                  href={config.hero.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mobile-only-cta"
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="ri-github-fill" /> Ver GitHub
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
                  title="GitHub"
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
                  <span>Falar Agora</span>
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
