import { SiteNavbar } from '@/components/site-navbar';
import { HeroAboutStage } from '@/components/hero-about-stage';
import { ProjectsSection } from '@/components/projects-section';
import { SkillsSection } from '@/components/skills-section';
import { ExperienceSection } from '@/components/experience-section';
import { ContactFooter } from '@/components/contact-footer';

export default function Home() {
  return (
    <div className="relative w-full min-h-screen bg-white dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] overflow-x-clip">
      <SiteNavbar />

      <main>
        <HeroAboutStage />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
      </main>

      <ContactFooter />
    </div>
  );
}
