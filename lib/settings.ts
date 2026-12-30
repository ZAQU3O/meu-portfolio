import { getSql, isDatabaseConfigured } from './db';
import type { PortfolioConfig } from './settings-types';

const SETTINGS_KEY = 'portfolio_config';
let settingsInitPromise: Promise<void> | null = null;

export const DEFAULT_PORTFOLIO_CONFIG: PortfolioConfig = {
  hero: {
    brandName: 'Zaqueu',
    logoUrl: '/imgs/logo-q.svg',
    avatarUrl: '/imgs/TCA_9222.jpg',
    availableForWork: true,
    eyebrow: 'Disponível para projetos freelance e remotos',
    headline: 'Soluções Web Full-Stack com foco em resultado de negócio',
    description:
      'Eu transformo ideias em produtos digitais rápidos, intuitivos e escaláveis. Trabalho com Next.js, React, Node.js e bancos de dados para construir sistemas que reduzem retrabalho, melhoram a experiência do usuário e aceleram vendas.',
    primaryCtaLabel: 'Solicitar Orçamento',
    secondaryCtaLabel: 'Ver GitHub',
    resumeUrl: '',
    resumeLabel: 'Baixar Currículo',
    highlights: [
      'Entregas com prazo claro e acompanhamento contínuo',
      'Alta performance, responsividade total e SEO técnico',
      'Comunicação direta pelo WhatsApp do início ao deploy',
    ],
    githubUrl: 'https://github.com/ZAQU3O',
    instagramUrl: 'https://instagram.com/zaqueeo',
    discordUrl: 'https://discord.com/users/762116739268870166',
    linkedinUrl: '',
  },
  appearance: {
    accentColor: '#7c3aed',
    heroStyle: 'dark-studio',
    showIntroAnimation: true,
  },
  announcement: {
    enabled: false,
    text: 'Agenda aberta para novos projetos sob demanda este mês.',
    ctaLabel: 'Reservar horário',
    ctaUrl: '#contact',
  },
  maintenance: {
    enabled: false,
    badge: 'Portfólio em atualização',
    title: 'Estou preparando novidades por aqui',
    message:
      'Meu portfólio está passando por uma atualização rápida de cases e projetos. Enquanto isso, você pode falar diretamente comigo no WhatsApp.',
    showWhatsAppButton: true,
  },
  seo: {
    siteTitle: 'Zaqueu - Desenvolvedor Full-Stack | Portfólio',
    metaDescription:
      'Portfólio de Zaqueu, desenvolvedor full-stack especializado em Next.js, React, Node.js e bancos de dados. Conheça projetos reais publicados e solicite seu orçamento pelo WhatsApp.',
    keywords:
      'desenvolvedor, full-stack, next.js, react, nodejs, typescript, postgres, portfolio, web developer',
    ogImageUrl: '/imgs/TCA_9222.jpg',
  },
  sections: {
    showMetrics: true,
    showAbout: true,
    showSkills: true,
    showProjects: true,
    showExperience: true,
    showCompanies: true,
    showFaq: true,
    showCustomBlocks: true,
    showContact: true,
    showFloatingChat: true,
  },
  metrics: [
    { id: 'm1', value: '12+', label: 'Projetos web entregues em produção', icon: 'ri-rocket-2-line' },
    { id: 'm2', value: '98%', label: 'Satisfação em feedbacks de clientes', icon: 'ri-star-smile-line' },
    { id: 'm3', value: '24h', label: 'Tempo médio para primeiro retorno', icon: 'ri-timer-flash-line' },
    { id: 'm4', value: '100%', label: 'Foco em performance e conversão', icon: 'ri-line-chart-line' },
  ],
  aboutTag: 'Especialidades',
  aboutTitle: 'Desenvolvimento completo de ponta a ponta para acelerar o seu negócio.',
  services: [
    {
      id: 'srv-1',
      title: 'Desenvolvimento Front-End',
      description:
        'Interfaces modernas, rápidas e responsivas com Next.js, React e TypeScript pensadas para conversão e excelente experiência em qualquer tela.',
      imageUrl: '/imgs/site exemplo.jpeg',
      icon: 'ri-layout-masonry-line',
    },
    {
      id: 'srv-2',
      title: 'Desenvolvimento Back-End',
      description:
        'APIs seguras, integrações externas, autenticação protegida e bancos de dados escaláveis com Node.js, PostgreSQL (Neon) e MongoDB.',
      imageUrl: '/imgs/back end.jpeg',
      icon: 'ri-server-line',
    },
    {
      id: 'srv-3',
      title: 'Sistemas & Painéis Full-Stack',
      description:
        'Produtos digitais completos — do layout ao painel administrativo, automação de fluxos e deploy otimizado na nuvem.',
      imageUrl: '/imgs/database dev.jpeg',
      icon: 'ri-stack-line',
    },
  ],
  skillsTag: 'Stack Tecnológico',
  skillsTitle: 'Ferramentas modernas que uso no dia a dia',
  skills: [
    { id: 'sk-1', name: 'Next.js', icon: 'ri-terminal-box-line', group: 'Front-End' },
    { id: 'sk-2', name: 'React', icon: 'ri-reactjs-line', group: 'Front-End' },
    { id: 'sk-3', name: 'TypeScript', icon: 'ri-code-box-line', group: 'Linguagem' },
    { id: 'sk-4', name: 'JavaScript', icon: 'ri-javascript-line', group: 'Linguagem' },
    { id: 'sk-5', name: 'Node.js', icon: 'ri-nodejs-line', group: 'Back-End' },
    { id: 'sk-6', name: 'PostgreSQL', icon: 'ri-database-line', group: 'Banco de Dados' },
    { id: 'sk-7', name: 'MongoDB', icon: 'ri-database-2-line', group: 'Banco de Dados' },
    { id: 'sk-8', name: 'HTML5 / CSS3', icon: 'ri-html5-line', group: 'Front-End' },
    { id: 'sk-9', name: 'REST APIs', icon: 'ri-layout-line', group: 'Back-End' },
    { id: 'sk-10', name: 'Git & GitHub', icon: 'ri-github-fill', group: 'DevOps' },
  ],
  projectsTag: 'Projetos & Resultados',
  projectsTitle: 'Showcase de Projetos Publicados',
  projectsSubtitle:
    'Projetos reais no ar, focados em experiência de usuário, velocidade e resultados concretos para empresas e produtos digitais.',
  projectsEmptyState: {
    title: 'Novos cases em atualização',
    message:
      'Estou organizando e selecionando os melhores projetos publicados para exibir aqui. Enquanto isso, chame no WhatsApp para ver demonstrações privadas.',
    ctaLabel: 'Ver demonstrações no WhatsApp',
    ctaUrl: '#contact',
  },
  experienceTag: 'Trajetória',
  experienceTitle: 'Experiência e foco de atuação',
  experiences: [
    {
      id: 'exp-1',
      period: '2024 — Atual',
      role: 'Desenvolvedor Full-Stack Independente',
      company: 'Projetos Sob Demanda & SaaS',
      description:
        'Criação de plataformas web, e-commerces, landing pages de alta conversão, sistemas de reserva e painéis administrativos com Next.js, Node.js e PostgreSQL.',
    },
    {
      id: 'exp-2',
      period: '2023 — 2024',
      role: 'Desenvolvedor Web Front-End & Integrações',
      company: 'Soluções Digitais para Negócios Locais',
      description:
        'Modernização da presença digital de empresas com sites responsivos, fluxos de captação de leads integrados ao WhatsApp e otimização de SEO técnico.',
    },
  ],
  companiesTag: 'Empresas & Marcas',
  companiesTitle: 'Empresas que já atendi e marcas que construo',
  companiesSubtitle:
    'Negócios próprios, clientes atendidos e parcerias onde atuei com desenvolvimento e estratégia digital.',
  companies: [],
  faqTag: 'Dúvidas Frequentes',
  faqTitle: 'Como funciona para fecharmos seu projeto',
  faqs: [
    {
      id: 'faq-1',
      question: 'Qual o prazo médio para entrega de um site ou sistema?',
      answer:
        'Landing pages e sites institucionais costumam ser entregues entre 7 e 15 dias. E-commerces, SaaS e sistemas com painel admin variam conforme o escopo, sempre com cronograma claro antes de começar.',
    },
    {
      id: 'faq-2',
      question: 'O site já vai pronto para celular e otimizado para o Google?',
      answer:
        'Sim! Todo projeto é construído responsivo (mobile, tablet e desktop), com carregamento rápido, meta tags completas e boas práticas de SEO técnico.',
    },
    {
      id: 'faq-3',
      question: 'Posso gerenciar textos, produtos ou projetos depois da entrega?',
      answer:
        'Sim. Quando o projeto pede autonomia, entrego um painel administrativo simples e seguro — exatamente como este portfólio — para você atualizar tudo sem depender de código.',
    },
  ],
  customBlocks: [],
  bot: {
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5589994111573',
    assistantName: 'Assistente do Zaqueu',
    sectionTag: 'Atendimento Inteligente',
    sectionTitle: 'Vamos tirar seu projeto do papel?',
    sectionSubtitle:
      'Responda algumas perguntas rápidas no assistente abaixo e já caia direto no meu WhatsApp com o briefing organizado.',
    welcomeMessage:
      'Olá! 👋 Sou o assistente do Zaqueu. Em menos de 1 minuto eu monto um resumo do seu projeto e te redireciono direto para o WhatsApp dele.',
    projectTypes: [
      'Site Institucional / Landing Page',
      'E-commerce / Loja Virtual',
      'Sistema Web / SaaS / Painel Admin',
      'Consultoria / Melhorias em Projeto',
    ],
    timelines: [
      'Urgente (até 2 semanas)',
      'Em até 1 mês',
      'Flexível / Sem pressa',
      'Ainda estou planejando',
    ],
    budgets: [
      'Até R$ 2.500',
      'R$ 2.500 a R$ 5.000',
      'R$ 5.000 a R$ 15.000',
      'Acima de R$ 15.000',
      'A definir juntos',
    ],
  },
  footerCopyright: '© 2026 Zaqueu Soares — Desenvolvedor Full-Stack',
};

function mergeConfig(partial: Partial<PortfolioConfig> | null | undefined): PortfolioConfig {
  if (!partial) return DEFAULT_PORTFOLIO_CONFIG;

  return {
    hero: {
      ...DEFAULT_PORTFOLIO_CONFIG.hero,
      ...(partial.hero ?? {}),
      highlights: Array.isArray(partial.hero?.highlights)
        ? partial.hero.highlights
        : DEFAULT_PORTFOLIO_CONFIG.hero.highlights,
    },
    appearance: {
      ...DEFAULT_PORTFOLIO_CONFIG.appearance,
      ...(partial.appearance ?? {}),
    },
    announcement: {
      ...DEFAULT_PORTFOLIO_CONFIG.announcement,
      ...(partial.announcement ?? {}),
    },
    maintenance: {
      ...DEFAULT_PORTFOLIO_CONFIG.maintenance,
      ...(partial.maintenance ?? {}),
    },
    seo: {
      ...DEFAULT_PORTFOLIO_CONFIG.seo,
      ...(partial.seo ?? {}),
    },
    sections: {
      ...DEFAULT_PORTFOLIO_CONFIG.sections,
      ...(partial.sections ?? {}),
    },
    metrics: Array.isArray(partial.metrics) ? partial.metrics : DEFAULT_PORTFOLIO_CONFIG.metrics,
    aboutTag: partial.aboutTag ?? DEFAULT_PORTFOLIO_CONFIG.aboutTag,
    aboutTitle: partial.aboutTitle ?? DEFAULT_PORTFOLIO_CONFIG.aboutTitle,
    services: Array.isArray(partial.services) ? partial.services : DEFAULT_PORTFOLIO_CONFIG.services,
    skillsTag: partial.skillsTag ?? DEFAULT_PORTFOLIO_CONFIG.skillsTag,
    skillsTitle: partial.skillsTitle ?? DEFAULT_PORTFOLIO_CONFIG.skillsTitle,
    skills: Array.isArray(partial.skills) ? partial.skills : DEFAULT_PORTFOLIO_CONFIG.skills,
    projectsTag: partial.projectsTag ?? DEFAULT_PORTFOLIO_CONFIG.projectsTag,
    projectsTitle: partial.projectsTitle ?? DEFAULT_PORTFOLIO_CONFIG.projectsTitle,
    projectsSubtitle: partial.projectsSubtitle ?? DEFAULT_PORTFOLIO_CONFIG.projectsSubtitle,
    projectsEmptyState: {
      ...DEFAULT_PORTFOLIO_CONFIG.projectsEmptyState,
      ...(partial.projectsEmptyState ?? {}),
    },
    experienceTag: partial.experienceTag ?? DEFAULT_PORTFOLIO_CONFIG.experienceTag,
    experienceTitle: partial.experienceTitle ?? DEFAULT_PORTFOLIO_CONFIG.experienceTitle,
    experiences: Array.isArray(partial.experiences)
      ? partial.experiences
      : DEFAULT_PORTFOLIO_CONFIG.experiences,
    companiesTag: partial.companiesTag ?? DEFAULT_PORTFOLIO_CONFIG.companiesTag,
    companiesTitle: partial.companiesTitle ?? DEFAULT_PORTFOLIO_CONFIG.companiesTitle,
    companiesSubtitle: partial.companiesSubtitle ?? DEFAULT_PORTFOLIO_CONFIG.companiesSubtitle,
    companies: Array.isArray(partial.companies)
      ? partial.companies
      : DEFAULT_PORTFOLIO_CONFIG.companies,
    faqTag: partial.faqTag ?? DEFAULT_PORTFOLIO_CONFIG.faqTag,
    faqTitle: partial.faqTitle ?? DEFAULT_PORTFOLIO_CONFIG.faqTitle,
    faqs: Array.isArray(partial.faqs) ? partial.faqs : DEFAULT_PORTFOLIO_CONFIG.faqs,
    customBlocks: Array.isArray(partial.customBlocks)
      ? partial.customBlocks
      : DEFAULT_PORTFOLIO_CONFIG.customBlocks,
    bot: {
      ...DEFAULT_PORTFOLIO_CONFIG.bot,
      ...(partial.bot ?? {}),
      projectTypes: Array.isArray(partial.bot?.projectTypes)
        ? partial.bot.projectTypes
        : DEFAULT_PORTFOLIO_CONFIG.bot.projectTypes,
      timelines: Array.isArray(partial.bot?.timelines)
        ? partial.bot.timelines
        : DEFAULT_PORTFOLIO_CONFIG.bot.timelines,
      budgets: Array.isArray(partial.bot?.budgets)
        ? partial.bot.budgets
        : DEFAULT_PORTFOLIO_CONFIG.bot.budgets,
    },
    footerCopyright: partial.footerCopyright ?? DEFAULT_PORTFOLIO_CONFIG.footerCopyright,
  };
}

export async function ensureSettingsTable(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!settingsInitPromise) {
    const sql = getSql();
    settingsInitPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      settingsInitPromise = null;
      throw err;
    });
  }

  await settingsInitPromise;
}

export async function getPortfolioConfig(): Promise<PortfolioConfig> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_PORTFOLIO_CONFIG;
  }

  try {
    await ensureSettingsTable();
    const sql = getSql();
    const rows = (await sql`
      SELECT value FROM site_settings WHERE key = ${SETTINGS_KEY} LIMIT 1
    `) as Array<{ value: Partial<PortfolioConfig> }>;

    if (!rows[0]?.value) {
      return DEFAULT_PORTFOLIO_CONFIG;
    }

    return mergeConfig(rows[0].value);
  } catch (error) {
    console.error('Erro ao carregar site_settings do Neon:', error);
    return DEFAULT_PORTFOLIO_CONFIG;
  }
}

export async function savePortfolioConfig(config: Partial<PortfolioConfig>): Promise<PortfolioConfig> {
  await ensureSettingsTable();
  const sql = getSql();
  const merged = mergeConfig(config);
  const serialized = JSON.stringify(merged);

  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (${SETTINGS_KEY}, ${serialized}::jsonb, NOW())
    ON CONFLICT (key)
    DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;

  return merged;
}
