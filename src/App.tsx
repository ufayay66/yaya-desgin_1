import { useState } from 'react';
import AboutSection from './components/AboutSection';
import CapabilitiesSection from './components/CapabilitiesSection';
import Footer from './components/Footer';
import Header from './components/Header';
import ProjectModal from './components/ProjectModal';
import UnicornHero from './components/UnicornHero';
import WorkBento from './components/WorkBento';
import type { ProjectItem } from './data/portfolioData';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [preselectedScope, setPreselectedScope] = useState<string | undefined>(undefined);

  const scrollToContact = (scope?: string) => {
    if (scope) {
      setPreselectedScope(scope);
    }
    setSelectedProject(null);
    document.body.style.overflow = '';
    window.requestAnimationFrame(() => {
      const emailTarget = document.getElementById('contact-email');
      const target = emailTarget ?? document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (emailTarget) {
          emailTarget.focus({ preventScroll: true });
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F4F5FA]">
      <Header onStartProject={() => scrollToContact()} />

      <main>
        {/* First Screen: Clean WebGL2 Rolling Image Gallery with identical stretch & cursor interaction */}
        <UnicornHero onSelectProject={setSelectedProject} />

        {/* Selected Works Bento Grid */}
        <WorkBento onSelectProject={setSelectedProject} />

        {/* Studio Proof Strip & Capabilities */}
        <CapabilitiesSection />

        {/* Studio Bio, Portrait & Client Voices */}
        <AboutSection />
      </main>

      <Footer preselectedScope={preselectedScope} />

      {/* Fullscreen Case Study Lightbox Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
        onInquireScope={(category) => scrollToContact(category)}
      />
    </div>
  );
}
