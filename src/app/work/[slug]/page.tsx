import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import VideoPlayer from '@/components/ui/VideoPlayer';
import { parseVideoLink } from '@/lib/media-links';
import { getProjectBySlugStore, getProjectsStore, getProfileStore } from '@/lib/store';
import { ArrowLeft, ArrowUpRight, Sparkles, Film, Tag } from 'lucide-react';
import { Metadata } from 'next';

export const revalidate = 0;

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProjectBySlugStore(params.slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return {
    title: `${project.title} — Muhammed Faris A`,
    description: project.description,
    openGraph: {
      title: `${project.title} — Muhammed Faris A`,
      description: project.description,
      images: [project.thumbnail],
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const project = await getProjectBySlugStore(params.slug);
  if (!project || !project.published) {
    notFound();
  }

  const allProjects = await getProjectsStore();
  const profile = await getProfileStore();

  const relatedProjects = allProjects
    .filter((p) => p.slug !== project.slug && p.published)
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      <main className="pt-28 md:pt-36 pb-28">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          {/* Back link */}
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white uppercase tracking-widest mb-10 transition-colors"
            data-cursor="BUTTON"
          >
            <ArrowLeft size={14} />
            <span>BACK TO PROJECTS</span>
          </Link>

          {/* Header info */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 border-b border-zinc-900 pb-12">
            <div className="max-w-3xl">
              <span className="px-3.5 py-1.5 rounded-full bg-blue-950/60 border border-blue-800/60 text-xs font-mono tracking-widest text-blue-300 uppercase inline-block mb-4">
                {project.category}
              </span>
              <h1 className="font-syne font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-white uppercase leading-tight mb-4">
                {project.title}
              </h1>
              <p className="text-zinc-400 text-base md:text-xl font-light leading-relaxed">
                {project.description}
              </p>
            </div>

            {/* Metadata sidebar pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 lg:border-l lg:border-zinc-800 lg:pl-8 font-mono text-xs text-zinc-400">
              <div>
                <span className="text-zinc-600 block text-[10px] uppercase mb-1">YEAR</span>
                <span className="text-white font-bold">{project.year}</span>
              </div>
              {project.client && (
                <div>
                  <span className="text-zinc-600 block text-[10px] uppercase mb-1">CLIENT</span>
                  <span className="text-white font-bold">{project.client}</span>
                </div>
              )}
              {project.role && (
                <div>
                  <span className="text-zinc-600 block text-[10px] uppercase mb-1">ROLE</span>
                  <span className="text-white font-bold">{project.role}</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Media Player or Thumbnail */}
          <div className="mb-20">
            {project.videoUrl ? (
              <VideoPlayer
                src={project.videoUrl}
                poster={project.thumbnail || undefined}
                className={
                  parseVideoLink(project.videoUrl).provider === 'instagram'
                    ? 'aspect-[4/5] w-full max-w-lg mx-auto min-h-[540px]'
                    : 'aspect-[16/9] w-full max-h-[75vh]'
                }
              />
            ) : project.thumbnail ? (
              <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl">
                <Image
                  src={project.thumbnail}
                  alt={project.title}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            ) : (
              <div className="w-full aspect-[16/9] rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 font-mono text-xs">
                NO MEDIA UPLOADED
              </div>
            )}
          </div>

          {/* Software & Creative Tools */}
          {project.software && project.software.length > 0 && (
            <div className="mb-16 p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800">
              <span className="text-xs font-mono text-blue-400 tracking-widest uppercase block mb-4">
                SOFTWARE & PRODUCTION SUITE
              </span>
              <div className="flex flex-wrap gap-3">
                {project.software.map((sw) => (
                  <span
                    key={sw}
                    className="px-4 py-2 rounded-lg bg-black/60 border border-zinc-700 text-xs font-mono text-zinc-200"
                  >
                    {sw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Creative Process Section */}
          {project.creativeProcess &&
            Object.values(project.creativeProcess).some((v) => Boolean(v && v.trim())) && (
            <div className="mb-20">
              <h3 className="font-syne font-black text-2xl md:text-4xl text-white uppercase mb-8 tracking-tight">
                CREATIVE PROCESS & EXECUTION
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {project.creativeProcess.concept && (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
                    <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-2">01 — CONCEPT & DIRECTION</span>
                    <p className="text-sm text-zinc-300 font-light leading-relaxed">{project.creativeProcess.concept}</p>
                  </div>
                )}
                {project.creativeProcess.editing && (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
                    <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-2">02 — EDITING & PACING</span>
                    <p className="text-sm text-zinc-300 font-light leading-relaxed">{project.creativeProcess.editing}</p>
                  </div>
                )}
                {project.creativeProcess.vfx && (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
                    <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-2">03 — VFX & COMPOSITING</span>
                    <p className="text-sm text-zinc-300 font-light leading-relaxed">{project.creativeProcess.vfx}</p>
                  </div>
                )}
                {project.creativeProcess.outcome && (
                  <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
                    <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-2">04 — FINAL IMPACT & RESULT</span>
                    <p className="text-sm text-zinc-300 font-light leading-relaxed">{project.creativeProcess.outcome}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Project Gallery Stills */}
          {project.gallery && project.gallery.length > 0 && (
            <div className="mb-24">
              <h3 className="font-syne font-black text-2xl md:text-4xl text-white uppercase mb-8 tracking-tight">
                STILLS & VISUAL FRAMES
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {project.gallery.map((img, idx) => (
                  <div key={idx} className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
                    <Image src={img} alt={`${project.title} frame ${idx + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Project Call to action */}
          <div className="my-24 p-12 md:p-20 rounded-3xl bg-gradient-to-r from-blue-950/40 via-zinc-900/80 to-violet-950/40 border border-blue-900/40 text-center flex flex-col items-center">
            <Sparkles size={32} className="text-blue-400 mb-6" />
            <h3 className="font-syne font-black text-3xl md:text-5xl text-white uppercase tracking-tight mb-4">
              HAVE A PROJECT IN MIND?
            </h3>
            <p className="text-zinc-400 text-sm md:text-lg max-w-xl font-light mb-8">
              LET'S CREATE SOMETHING GREAT TOGETHER.
            </p>
            <Link
              href="/#contact"
              className="px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-widest uppercase transition-all shadow-xl shadow-blue-950/50"
              data-cursor="BUTTON"
            >
              START A PROJECT INQUIRY
            </Link>
          </div>

          {/* Related Projects */}
          {relatedProjects.length > 0 && (
            <div className="border-t border-zinc-900 pt-16">
              <h4 className="text-xs font-mono text-zinc-500 tracking-[0.3em] uppercase mb-8">NEXT PROJECTS</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {relatedProjects.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/work/${rel.slug}`}
                    className="group p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 flex items-center justify-between hover:border-blue-500 transition-colors"
                  >
                    <div>
                      <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest block mb-1">
                        {rel.category}
                      </span>
                      <h5 className="font-syne font-bold text-xl text-white group-hover:text-blue-300 transition-colors">
                        {rel.title}
                      </h5>
                    </div>
                    <ArrowUpRight size={20} className="text-zinc-500 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer profile={profile} />
    </div>
  );
}
