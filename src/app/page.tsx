import DynamicHero from '@/components/dynamic/Hero';
import DynamicProjects from '@/components/dynamic/Projects';
import DynamicExperience from '@/components/dynamic/Experience';
import DynamicEducation from '@/components/dynamic/Education';
import DynamicSkills from '@/components/dynamic/Skills';
import DynamicAchievements from '@/components/dynamic/Achievements';
import DynamicContact from '@/components/dynamic/Contact';
import DynamicFooter from '@/components/dynamic/Footer';
import GlowingSeparator from '@/components/ui/GlowingSeparator';

export default function Home() {
  return (
    <main className="relative bg-black text-white">
      {/* Hero Section */}
      <DynamicHero />
      <GlowingSeparator />

      {/* Education Section */}
      <DynamicEducation />
      <GlowingSeparator />

      {/* Achievements Section */}
      <DynamicAchievements />
      <GlowingSeparator />

      {/* Skills Section */}
      <DynamicSkills />
      <GlowingSeparator />

      {/* Projects Section */}
      <DynamicProjects />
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
