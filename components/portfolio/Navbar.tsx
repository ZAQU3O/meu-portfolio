'use client';

import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'Sobre' },
  { href: '#skills', label: 'Stack' },
  { href: '#projects', label: 'Portfólio' },
  { href: '#contact', label: 'Contato' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    const handleResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };

    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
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
      const top = target.offsetTop - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className={`site-nav-wrapper ${scrolled ? 'is-scrolled' : ''}`}>
        <nav className="site-nav" aria-label="Navegação principal">
          <a
            href="#home"
            className="site-logo"
            onClick={(e) => handleLinkClick(e, '#home')}
            aria-label="Voltar ao início"
          >
            <img src="/imgs/zaqueo logo.png" alt="Logo Zaqueu" width={48} height={48} />
            <span>Zaqueu</span>
          </a>

          <div className={`site-nav-links ${menuOpen ? 'is-open' : ''}`}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={activeId === item.href.slice(1) ? 'active' : ''}
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="https://github.com/ZAQU3O"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-only-cta"
              onClick={() => setMenuOpen(false)}
            >
              <i className="ri-github-fill" /> Ver GitHub
            </a>
          </div>

          <div className="site-nav-actions">
            <a
              href="https://github.com/ZAQU3O"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-github-btn"
            >
              <i className="ri-github-fill" />
              <span>GitHub</span>
            </a>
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
