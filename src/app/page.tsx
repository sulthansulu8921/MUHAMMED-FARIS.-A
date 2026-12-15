import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import IntroSection from '@/components/sections/IntroSection';
import ServicesSection from '@/components/sections/ServicesSection';
import FeaturedWorkSection from '@/components/sections/FeaturedWorkSection';
import ShowreelSection from '@/components/sections/ShowreelSection';
import AboutSection from '@/components/sections/AboutSection';
import CreativeToolsSection from '@/components/sections/CreativeToolsSection';
import ProcessSection from '@/components/sections/ProcessSection';
import GraphicGallerySection from '@/components/sections/GraphicGallerySection';
import VideographySection from '@/components/sections/VideographySection';
import TestimonialsSection from '@/components/sections/TestimonialsSection';
import ContactSection from '@/components/sections/ContactSection';
import {
  getProjectsStore,
  getShowreelStore,
  getServicesStore,
  getGalleryStore,
  getToolsStore,
  getTestimonialsStore,
  getProfileStore,
  getSiteSettingsStore,
  getVideographyStore,
} from '@/lib/store';

export const revalidate = 0;

export default async function HomePage() {
  const [
    projects,
    showreel,
    services,
    gallery,
    tools,
    testimonials,
    profile,
    settings,
    videography,
  ] = await Promise.all([
    getProjectsStore(),
    getShowreelStore(),
    getServicesStore(),
    getGalleryStore(),
    getToolsStore(),
    getTestimonialsStore(),
    getProfileStore(),
    getSiteSettingsStore(),
    getVideographyStore(),
  ]);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30 selection:text-white">
      <Navbar />

      <main>
        <HeroSection settings={settings} showreel={showreel} profile={profile} />
        <IntroSection settings={settings} />
        <ServicesSection services={services} />
        <FeaturedWorkSection projects={projects} featuredOnly />
        <ShowreelSection showreel={showreel} />
        <AboutSection profile={profile} />
        <CreativeToolsSection tools={tools} />
        <ProcessSection />
        <GraphicGallerySection gallery={gallery} />
        <VideographySection items={videography} />
        <TestimonialsSection testimonials={testimonials} />
        <ContactSection profile={profile} settings={settings} />
      </main>

      <Footer profile={profile} />
    </div>
  );
}
