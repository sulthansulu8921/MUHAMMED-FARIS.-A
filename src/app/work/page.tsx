import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import FeaturedWorkSection from '@/components/sections/FeaturedWorkSection';
import { getProjectsStore, getProfileStore } from '@/lib/store';

export const revalidate = 0;

export default async function WorkPage() {
  const projects = await getProjectsStore();
  const profile = await getProfileStore();

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      <main className="pt-24 md:pt-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 border-b border-zinc-900">
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
            COMPLETE PORTFOLIO
          </span>
          <h1 className="font-syne font-black text-4xl sm:text-6xl md:text-8xl tracking-tight uppercase mb-6">
            ALL PROJECTS
          </h1>
          <p className="text-sm md:text-lg text-zinc-400 max-w-2xl font-light">
            A comprehensive showcase of visual effects, film editing, graphic design, videography and motion graphics work by Muhammed Faris A.
          </p>
        </div>

        <FeaturedWorkSection projects={projects} showCategoryFilter />
      </main>

      <Footer profile={profile} />
    </div>
  );
}
