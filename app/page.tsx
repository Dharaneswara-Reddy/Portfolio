import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { Footer } from "@/components/sections/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ChapterRail } from "@/components/shared/ChapterRail";
import { MissionHud } from "@/components/shared/MissionHud";
import { Navbar } from "@/components/shared/Navbar";
import { HotspotLayer } from "@/components/space/HotspotLayer";
import { JourneyProvider } from "@/components/space/JourneyProvider";
import { Preloader } from "@/components/space/Preloader";
import { SpaceCanvas } from "@/components/space/SpaceCanvas";
import { SpaceCursor } from "@/components/space/SpaceCursor";

export default function Home() {
  return (
    <JourneyProvider>
      {/* Covers the page until the scene has painted its first frame. */}
      <Preloader />

      <a className="skip-link" href="#about">
        Skip to content
      </a>

      {/* Environment layer — decorative, and never required to read the page. */}
      <SpaceCanvas />

      {/*
        Legibility scrim for narrow screens. On desktop the type sits in a
        column beside the 3D subject; on a phone there is no beside, so the
        lower half of the frame is darkened to keep body copy readable over
        whatever the camera is passing. Sits between the canvas (-z-10) and
        the content (z-10).
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-[5] bg-gradient-to-b from-transparent via-[#03050f]/45 to-[#03050f]/85 md:hidden"
      />

      <HotspotLayer />
      <MissionHud />
      <SpaceCursor />

      <Navbar />
      <ChapterRail />

      <main id="main" className="relative z-10">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>

      <Footer />
    </JourneyProvider>
  );
}
