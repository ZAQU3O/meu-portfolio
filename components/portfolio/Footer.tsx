import Link from 'next/link';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <a href="#home">Início</a>
        <a href="#projects">Portfólio</a>
        <a href="#contact">Contato</a>
        <Link href="/admin" className="footer-admin-link">
          <i className="ri-shield-keyhole-line" /> Admin
        </Link>
      </div>
      <p className="footer-copy">© 2026 Zaqueu Soares — Desenvolvedor Full-Stack</p>
    </footer>
  );
}
