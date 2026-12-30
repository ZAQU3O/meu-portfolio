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

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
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
  showTestimonials: boolean;
  showFaq: boolean;
  showCustomBlocks: boolean;
  showContact: boolean;
  showFloatingChat: boolean;
}

export interface AppearanceConfig {
  accentColor: string;
  heroStyle: 'dark-studio' | 'light-editorial';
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
  experienceTag: string;
  experienceTitle: string;
  experiences: ExperienceItem[];
  testimonialsTag: string;
  testimonialsTitle: string;
  testimonials: TestimonialItem[];
  faqTag: string;
  faqTitle: string;
  faqs: FaqItem[];
  customBlocks: CustomBlockItem[];
  bot: BotConfig;
  footerCopyright: string;
}
