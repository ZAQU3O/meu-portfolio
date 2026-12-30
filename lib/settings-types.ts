export interface MetricItem {
  id: string;
  value: string;
  label: string;
  icon: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  icon: string;
}

export interface SkillItem {
  id: string;
  name: string;
  icon: string;
  group: string;
}

export type CompanyRelationship = 'owner' | 'client' | 'partner' | 'team';

export interface CompanyItem {
  id: string;
  name: string;
  relationship: CompanyRelationship;
  segment: string;
  description: string;
  logoUrl: string;
  websiteUrl: string;
  visible: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CustomBlockItem {
  id: string;
  eyebrow: string;
  title: string;
  content: string;
  ctaLabel: string;
  ctaUrl: string;
  theme: 'light' | 'dark' | 'accent';
  visible: boolean;
}

export interface SectionToggles {
  showMetrics: boolean;
  showAbout: boolean;
  showSkills: boolean;
  showProjects: boolean;
  showExperience: boolean;
  showCompanies: boolean;
  showFaq: boolean;
  showCustomBlocks: boolean;
  showContact: boolean;
  showFloatingChat: boolean;
}

export interface AppearanceConfig {
  accentColor: string;
  heroStyle: 'dark-studio' | 'light-editorial';
  showIntroAnimation: boolean;
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface MaintenanceConfig {
  enabled: boolean;
  badge: string;
  title: string;
  message: string;
  showWhatsAppButton: boolean;
}

export interface ProjectsEmptyStateConfig {
  title: string;
  message: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface SeoConfig {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  ogImageUrl: string;
}

export interface HeroConfig {
  brandName: string;
  logoUrl: string;
  avatarUrl: string;
  availableForWork: boolean;
  eyebrow: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  resumeUrl: string;
  resumeLabel: string;
  highlights: string[];
  githubUrl: string;
  instagramUrl: string;
  discordUrl: string;
  linkedinUrl: string;
}

export interface BotConfig {
  whatsappNumber: string;
  assistantName: string;
  sectionTag: string;
  sectionTitle: string;
  sectionSubtitle: string;
  welcomeMessage: string;
  projectTypes: string[];
  timelines: string[];
  budgets: string[];
}

export interface PortfolioConfig {
  hero: HeroConfig;
  appearance: AppearanceConfig;
  announcement: AnnouncementConfig;
  maintenance: MaintenanceConfig;
  seo: SeoConfig;
  sections: SectionToggles;
  metrics: MetricItem[];
  aboutTag: string;
  aboutTitle: string;
  services: ServiceItem[];
  skillsTag: string;
  skillsTitle: string;
  skills: SkillItem[];
  projectsTag: string;
  projectsTitle: string;
  projectsSubtitle: string;
  projectsEmptyState: ProjectsEmptyStateConfig;
  experienceTag: string;
  experienceTitle: string;
  experiences: ExperienceItem[];
  companiesTag: string;
  companiesTitle: string;
  companiesSubtitle: string;
  companies: CompanyItem[];
  faqTag: string;
  faqTitle: string;
  faqs: FaqItem[];
  customBlocks: CustomBlockItem[];
  bot: BotConfig;
  footerCopyright: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  viewsLast7Days: number;
  totalProjectClicks: number;
  totalWhatsAppClicks: number;
  dailyViews: Array<{ date: string; views: number; clicks: number }>;
  topProjects: Array<{ projectId: string; title: string; clicks: number }>;
}
