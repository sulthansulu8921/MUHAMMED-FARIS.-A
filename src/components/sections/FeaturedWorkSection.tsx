'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Play, Film } from 'lucide-react';
import Image from 'next/image';
import { Project } from '@/lib/types';
import { parseVideoLink } from '@/lib/media-links';
import Reveal from '@/components/ui/Reveal';

interface FeaturedWorkSectionProps {
  projects: Project[];
  featuredOnly?: boolean;
  showCategoryFilter?: boolean;
}

export default function FeaturedWorkSection({
  projects,
  featuredOnly = false,
  showCategoryFilter = false,
}: FeaturedWorkSectionProps) {
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const publishedProjects = projects.filter((p) => p.published);
  const featuredProjects = publishedProjects.filter((p) => p.featured);
  const baseProjects =
    featuredOnly && featuredProjects.length > 0 ? featuredProjects : publishedProjects;

  const categories = ['ALL', ...Array.from(new Set(publishedProjects.map((p) => p.category)))];
  const displayProjects =
    showCategoryFilter && selectedCategory !== 'ALL'
      ? baseProjects.filter((p) => p.category === selectedCategory)
      : baseProjects;

  return (
    <section id="work" className="py-16 sm:py-24 lg:py-28 bg-[#050505] relative overflow-hidden">
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              02 — SELECTED WORK
            </span>
            <h2 className="font-syne font-black text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white uppercase">
              {featuredOnly ? 'SELECTED PROJECTS' : 'PORTFOLIO ARCHIVE'}
            </h2>
          </div>

          {featuredOnly && publishedProjects.length > 0 && (
            <Link
              href="/work"
              className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-zinc-400 hover:text-white uppercase transition-colors group"
            >
              <span>VIEW ALL PROJECTS ({publishedProjects.length})</span>
              <ArrowUpRight
                size={16}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
              />
            </Link>
          )}
        </div>

        {showCategoryFilter && categories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-colors duration-150 ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {displayProjects.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40">
            <Film size={28} className="text-zinc-600 mx-auto mb-3" />
            <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
              NO PROJECTS PUBLISHED YET
            </p>
            <p className="text-xs text-zinc-500 mt-2">
              Add your real projects anytime from the Studio CMS.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            {displayProjects.map((project, index) => {
              let colSpan = 'md:col-span-12';
              if (index % 3 === 1) colSpan = 'md:col-span-7';
              else if (index % 3 === 2) colSpan = 'md:col-span-5';

              const isHovered = hoveredProjectId === project.id;

              return (
                <Reveal
                  key={project.id}
                  delayMs={Math.min((index % 3) * 70, 200)}
                  className={`${colSpan} project-card group relative flex flex-col`}
                >
                  <div
                    onMouseEnter={() => setHoveredProjectId(project.id)}
                    onMouseLeave={() => setHoveredProjectId(null)}
                    className="flex flex-col"
                  >
                  <Link href={`/work/${project.slug}`} className="block relative">
                    <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800/80 shadow-2xl">
                      {isHovered && project.previewVideoUrl ? (
                        <video
                          src={project.previewVideoUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : project.thumbnail ? (
                        <Image
                          src={project.thumbnail}
                          alt={project.title}
                          fill
                          className="object-cover project-card-image filter brightness-95 contrast-105"
                          sizes="(max-width: 768px) 100vw, 800px"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,_rgba(59,130,246,0.18),_#0a0a0a_75%)] text-zinc-400 gap-2">
                          <Film size={36} className="text-blue-400" />
                          {project.videoUrl && (
                            <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-blue-300">
                              {parseVideoLink(project.videoUrl).provider.toUpperCase()} VIDEO
                            </span>
                          )}
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-150" />

                      <div className="absolute top-4 left-4 z-10">
                        <span className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-zinc-700/80 text-[10px] font-mono tracking-widest text-zinc-300 uppercase">
                          {project.category}
                        </span>
                      </div>

                      {project.videoUrl && (
                        <div className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-lg">
                          <Play size={14} fill="white" className="ml-0.5" />
                        </div>
                      )}

                      <div className="absolute bottom-0 inset-x-0 p-6 md:p-8 flex justify-between items-end z-10">
                        <div>
                          <span className="text-xs font-mono text-blue-400 tracking-widest uppercase block mb-1">
                            {project.year} • {project.client || 'CREATIVE PROJECT'}
                          </span>
                          <h3 className="font-syne font-extrabold text-xl sm:text-3xl text-white tracking-tight group-hover:text-blue-300 transition-colors duration-150">
                            {project.title}
                          </h3>
                        </div>

                        <div className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-md transition-colors duration-150">
                          <ArrowUpRight size={18} />
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-xs md:text-sm text-zinc-400 font-light max-w-xl line-clamp-2">
                      {project.description}
                    </p>
                  </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
