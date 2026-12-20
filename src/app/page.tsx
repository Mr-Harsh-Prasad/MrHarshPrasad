import EditorialHero from '@/components/dynamic/EditorialHero';
import TechMarquee from '@/components/dynamic/TechMarquee';
import ProjectShowcase from '@/components/dynamic/ProjectShowcase';
import DynamicExperience from '@/components/dynamic/Experience';
import DynamicEducation from '@/components/dynamic/Education';
import DynamicSkills from '@/components/dynamic/Skills';
import DynamicAchievements from '@/components/dynamic/Achievements';
import DynamicContact from '@/components/dynamic/Contact';
import DynamicFooter from '@/components/dynamic/Footer';
import GlowingSeparator from '@/components/ui/GlowingSeparator';

export default function Home() {
  return (
    <main id="main" className="relative bg-black text-white">
      {/* Askane-Style Editorial Hero */}
      <EditorialHero />

      {/* Tech Marquee Strip */}
      <TechMarquee />

      {/* Education Section */}
      <DynamicEducation />
      <GlowingSeparator />

      {/* Achievements Section */}
      <DynamicAchievements />
      <GlowingSeparator />

      {/* Skills Section */}
      <DynamicSkills />
      <GlowingSeparator />

      {/* Projects Section - Hover Lens Showcase */}
      <ProjectShowcase />
      <GlowingSeparator />

      {/* Professional Experience Section */}
      <DynamicExperience />
      <GlowingSeparator />

      {/* Contact Section */}
      <DynamicContact />
      <GlowingSeparator />

      {/* Footer */}
      <DynamicFooter />
    </main>
  );
}