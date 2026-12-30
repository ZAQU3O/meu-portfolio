import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { getPortfolioConfig } from '@/lib/settings';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://meu-portfolio-theta-woad.vercel.app';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getPortfolioConfig();
  const title = config.seo.siteTitle || 'Zaqueu - Desenvolvedor Full-Stack | Portfólio';
  const description =
    config.seo.metaDescription ||
    'Portfólio de Zaqueu, desenvolvedor full-stack especializado em Next.js, React, Node.js e bancos de dados.';
  const keywords = config.seo.keywords
    ? config.seo.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined;
  const ogImage = config.seo.ogImageUrl || config.hero.avatarUrl || '/imgs/TCA_9222.jpg';
  const favicon =
    !config.hero.logoUrl || config.hero.logoUrl === '/imgs/zaqueo logo.png'
      ? '/imgs/logo-q.svg'
      : config.hero.logoUrl;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords,
    authors: [{ name: config.hero.brandName || 'Zaqueu Soares' }],
    icons: {
      icon: favicon,
    },
    openGraph: {
      type: 'website',
      url: siteUrl,
      title,
      description,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/remixicon/4.5.0/remixicon.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
