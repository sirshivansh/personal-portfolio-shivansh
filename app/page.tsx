import { SiteNavbar } from '@/components/site-navbar';
import { AmbientParallaxGrid } from '@/components/ambient-parallax-grid';
import { HeroAboutStage } from '@/components/hero-about-stage';
import { ParallaxBanner } from '@/components/parallax-banner';
import { CommandCenter } from '@/components/command-center';
import { ParticleTextSection } from '@/components/particle-text-section';
import { ProjectsSection } from '@/components/projects-section';
import { SkillsSection } from '@/components/skills-section';
import { ExperienceSection } from '@/components/experience-section';
import { GitHubActivitySection } from '@/components/github-activity-section';
import { ContactFooter } from '@/components/contact-footer';
import { CommandPalette } from '@/components/command-palette';
import { SectionIndexRail } from '@/components/section-index-rail';
import { ScrollProgressOrb } from '@/components/scroll-progress-orb';
import { PaperBurnIntro } from '@/components/paper-burn-intro';

export default function Home() {
  return (
    <div className="relative w-full min-h-screen bg-canvas text-ink overflow-x-clip">
      <PaperBurnIntro />
      <SiteNavbar />
      <CommandPalette />
      <SectionIndexRail />
      <ScrollProgressOrb />

      <main className="relative z-10">
        <HeroAboutStage />
        <ParallaxBanner />
        <CommandCenter />
        <ParticleTextSection />
        <div className="relative">
          <AmbientParallaxGrid />
          <div className="relative z-10">
            <ProjectsSection />
            <SkillsSection />
            <ExperienceSection />
            <GitHubActivitySection />
          </div>
        </div>
      </main>

      <div className="relative z-10">
        <ContactFooter />
      </div>
    </div>
  );
}
