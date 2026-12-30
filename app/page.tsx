import type { CSSProperties } from 'react';
import { About } from '@/components/portfolio/About';
import { AnnouncementBar } from '@/components/portfolio/AnnouncementBar';
import { CompaniesSection } from '@/components/portfolio/CompaniesSection';
import { CustomBlocksSection } from '@/components/portfolio/CustomBlocksSection';
import { ExperienceSection } from '@/components/portfolio/ExperienceSection';
import { FaqSection } from '@/components/portfolio/FaqSection';
import { FloatingChatButton } from '@/components/portfolio/FloatingChatButton';
import { Footer } from '@/components/portfolio/Footer';
import { Hero } from '@/components/portfolio/Hero';
import { IntroSplash } from '@/components/portfolio/IntroSplash';
import { MaintenanceScreen } from '@/components/portfolio/MaintenanceScreen';
import { Metrics } from '@/components/portfolio/Metrics';
import { Navbar } from '@/components/portfolio/Navbar';
import { PageViewTracker } from '@/components/portfolio/PageViewTracker';
import { ProjectsShowcase } from '@/components/portfolio/ProjectsShowcase';
import { Skills } from '@/components/portfolio/Skills';
import { WhatsAppBot } from '@/components/portfolio/WhatsAppBot';
import { getPublicProjects } from '@/lib/projects';
import { getPortfolioConfig } from '@/lib/settings';

export const revalidate = 60;

export default async function HomePage() {
  const [{ projects }, config] = await Promise.all([getPublicProjects(), getPortfolioConfig()]);

  const themeStyle = {
    '--accent': config.appearance.accentColor || '#2563eb',
  } as CSSProperties;

  if (config.maintenance.enabled) {
    return (
      <div className="portfolio-root" style={themeStyle}>
        <MaintenanceScreen config={config} />
      </div>
    );
  }

  return (
    <div
      className={`portfolio-root ${config.announcement.enabled ? 'has-announcement' : ''}`}
      style={themeStyle}
    >
      <PageViewTracker />
      <IntroSplash
        brandName={config.hero.brandName}
        enabled={config.appearance.showIntroAnimation}
      />
      <AnnouncementBar announcement={config.announcement} />
      <Navbar config={config} />
      <main>
        <Hero config={config} />
        {config.sections.showMetrics && config.metrics.length > 0 && (
          <Metrics metrics={config.metrics} />
        )}
        {config.sections.showAbout && config.services.length > 0 && (
          <About tag={config.aboutTag} title={config.aboutTitle} services={config.services} />
        )}
        {config.sections.showSkills && config.skills.length > 0 && (
          <Skills tag={config.skillsTag} title={config.skillsTitle} skills={config.skills} />
        )}
        {config.sections.showProjects && (
          <ProjectsShowcase
            projects={projects}
            tag={config.projectsTag}
            title={config.projectsTitle}
            subtitle={config.projectsSubtitle}
            githubUrl={config.hero.githubUrl}
            emptyState={config.projectsEmptyState}
          />
        )}
        {config.sections.showExperience && config.experiences.length > 0 && (
          <ExperienceSection
            tag={config.experienceTag}
            title={config.experienceTitle}
            experiences={config.experiences}
          />
        )}
        {config.sections.showCompanies &&
          config.companies.some((c) => c.visible && c.name.trim()) && (
            <CompaniesSection
              tag={config.companiesTag}
              title={config.companiesTitle}
              subtitle={config.companiesSubtitle}
              companies={config.companies}
            />
          )}
        {config.sections.showCustomBlocks && config.customBlocks.length > 0 && (
          <CustomBlocksSection blocks={config.customBlocks} />
        )}
        {config.sections.showFaq && config.faqs.length > 0 && (
          <FaqSection tag={config.faqTag} title={config.faqTitle} faqs={config.faqs} />
        )}
        {config.sections.showContact && (
          <WhatsAppBot bot={config.bot} logoUrl={config.hero.logoUrl} />
        )}
      </main>
      <Footer config={config} />
      {config.sections.showFloatingChat && config.sections.showContact && <FloatingChatButton />}
    </div>
  );
}
