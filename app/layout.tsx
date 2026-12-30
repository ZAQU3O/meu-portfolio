import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://meu-portfolio.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Zaqueu - Desenvolvedor Full-Stack | Portfólio',
  description:
    'Portfólio de Zaqueu, desenvolvedor full-stack especializado em Next.js, React, Node.js e bancos de dados. Conheça projetos reais publicados e solicite seu orçamento pelo WhatsApp.',
  keywords: [
    'desenvolvedor',
    'full-stack',
    'next.js',
    'react',
    'nodejs',
    'typescript',
    'postgres',
    'portfolio',
    'web developer',
  ],
  authors: [{ name: 'Zaqueu Soares' }],
  icons: {
    icon: '/imgs/zaqueo logo.png',
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    title: 'Zaqueu - Desenvolvedor Full-Stack',
    description:
      'Desenvolvedor full-stack especializado em criar produtos digitais rápidos, modernos e orientados a resultado.',
    images: [{ url: '/imgs/TCA_9222.jpg', alt: 'Zaqueu - Desenvolvedor Full-Stack' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zaqueu - Desenvolvedor Full-Stack',
    description:
      'Desenvolvedor full-stack especializado em criar produtos digitais rápidos, modernos e orientados a resultado.',
    images: ['/imgs/TCA_9222.jpg'],
  },
};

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
