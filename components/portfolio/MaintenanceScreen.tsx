import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { PortfolioConfig } from '@/lib/settings-types';

interface MaintenanceScreenProps {
  config: PortfolioConfig;
}

export function MaintenanceScreen({ config }: MaintenanceScreenProps) {
  const { maintenance, hero, bot } = config;
  const whatsappNumber = (bot.whatsappNumber || '5589994111573').replace(/\D/g, '');

  return (
    <div className="maintenance-screen">
      <div className="maintenance-card">
        <BrandLogo
          size={78}
          logoUrl={hero.logoUrl}
          alt={hero.brandName}
          tone="light-stroke"
          playIntro
          glowDot
        />
        {maintenance.badge && (
          <span className="maintenance-badge">
            <i className="ri-tools-line" /> {maintenance.badge}
          </span>
        )}
        <h1>{maintenance.title}</h1>
        <p>{maintenance.message}</p>

        <div className="maintenance-actions">
          {maintenance.showWhatsAppButton && (
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                'Olá Zaqueu! Vi que seu portfólio está em atualização e gostaria de falar com você.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp-primary"
            >
              <i className="ri-whatsapp-fill" />
              <span>Falar no WhatsApp</span>
            </a>
          )}
          <Link href="/admin" className="maintenance-admin-link">
            <i className="ri-shield-keyhole-line" /> Acesso Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
