'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';

interface AdminLoginFormProps {
  authConfigured: boolean;
}

export function AdminLoginForm({ authConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error || 'Falha na autenticação.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <BrandLogo size={54} tone="dark-stroke" playIntro interactiveHover />
          <div>
            <h1>Painel Admin</h1>
            <p>Gerencie os projetos do seu portfólio</p>
          </div>
        </div>

        {!authConfigured && (
          <div className="admin-alert is-warning">
            <i className="ri-error-warning-line" />
            <div>
              <strong>Configuração pendente</strong>
              <p>
                Defina <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> e{' '}
                <code>SESSION_SECRET</code> no arquivo <code>.env.local</code> (ou nas variáveis
                da Vercel) para habilitar o login.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="admin-alert is-error" role="alert">
            <i className="ri-close-circle-line" />
            <span>{error}</span>
          </div>
        )}

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu-email@exemplo.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password">Senha</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="admin-btn-primary full-width" disabled={loading}>
            <i className={loading ? 'ri-loader-4-line spin' : 'ri-login-box-line'} />
            <span>{loading ? 'Entrando...' : 'Entrar no Painel'}</span>
          </button>
        </form>

        <div className="admin-login-footer">
          <Link href="/">
            <i className="ri-arrow-left-line" /> Voltar para o portfólio
          </Link>
        </div>
      </div>
    </div>
  );
}
