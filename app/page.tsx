import { SiteNavbar } from '@/components/site-navbar';
import { HeroAboutStage } from '@/components/hero-about-stage';
import { ParallaxBanner } from '@/components/parallax-banner';
import { ProjectsSection } from '@/components/projects-section';
import { SkillsSection } from '@/components/skills-section';
import { ExperienceSection } from '@/components/experience-section';
import { GitHubActivitySection } from '@/components/github-activity-section';
import { ContactFooter } from '@/components/contact-footer';

export default function Home() {
  return (
    <div className="relative w-full min-h-screen bg-canvas text-ink overflow-x-clip">
      <SiteNavbar />

      <main>
        <HeroAboutStage />
        <ParallaxBanner />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
        <GitHubActivitySection />
      </main>

      <ContactFooter />
    </div>
  );
}
