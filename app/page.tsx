import { About } from '@/components/portfolio/About';
import { FloatingChatButton } from '@/components/portfolio/FloatingChatButton';
import { Footer } from '@/components/portfolio/Footer';
import { Hero } from '@/components/portfolio/Hero';
import { Metrics } from '@/components/portfolio/Metrics';
import { Navbar } from '@/components/portfolio/Navbar';
import { ProjectsShowcase } from '@/components/portfolio/ProjectsShowcase';
import { Skills } from '@/components/portfolio/Skills';
import { Testimonials } from '@/components/portfolio/Testimonials';
import { WhatsAppBot } from '@/components/portfolio/WhatsAppBot';
import { getPublicProjects } from '@/lib/projects';

export const revalidate = 60;

export default async function HomePage() {
  const { projects } = await getPublicProjects();

  return (
    <div className="portfolio-shell">
      <Navbar />
      <main>
        <Hero />
        <Metrics />
        <About />
        <Skills />
        <ProjectsShowcase projects={projects} />
        <Testimonials />
        <WhatsAppBot />
      </main>
      <Footer />
      <FloatingChatButton />
    </div>
  );
}
