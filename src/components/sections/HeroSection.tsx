'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowDown, Sparkles } from 'lucide-react';
import { Showreel, SiteSettings } from '@/lib/types';

interface HeroSectionProps {
  settings?: SiteSettings;
  showreel?: Showreel;
}

export default function HeroSection({ settings, showreel }: HeroSectionProps) {
  const videoSource = showreel?.active && showreel?.videoUrl ? showreel.videoUrl : '';
  const posterSource = showreel?.posterUrl || '';

  return (
    <section className="relative w-full min-h-[100svh] py-28 sm:py-32 flex items-center justify-center overflow-hidden bg-[#050505]">
      <div className="absolute inset-0 z-0">
        {videoSource ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterSource || undefined}
            className="w-full h-full object-cover opacity-45 filter contrast-125 saturate-90"
          >
            <source src={videoSource} type="video/mp4" />
          </video>
        ) : (
          <div className="w-full h-full bg-[radial-gradient(circle_at_50%_35%,_rgba(59,130,246,0.16),_rgba(5,5,5,0.95)_65%)]" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-[#050505]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#050505]/60 to-[#050505]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-[11px] sm:text-xs font-mono tracking-widest text-zinc-400 mb-6">
          <Sparkles size={12} className="text-blue-400" />
          <span>{settings?.heroHeading || 'MUHAMMED FARIS. A'}</span>
        </div>

        <h1 className="font-syne font-black text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[8.5rem] tracking-tight text-white uppercase max-w-6xl leading-[0.9] mb-6 drop-shadow-2xl">
          {settings?.heroStatement || 'I CREATE VISUALS THAT TELL STORIES.'}
        </h1>

        <div className="flex flex-wrap justify-center items-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs sm:text-sm md:text-base font-bold tracking-[0.2em] sm:tracking-[0.25em] text-blue-400 uppercase mb-6">
          {(settings?.heroSubheading || 'VFX ARTIST · GRAPHIC DESIGNER · VIDEOGRAPHER · VIDEO EDITOR')
            .split(/[·•]/)
            .map((role) => role.trim())
            .filter(Boolean)
            .map((role, idx, arr) => (
              <React.Fragment key={`${role}-${idx}`}>
                <span>{role}</span>
                {idx < arr.length - 1 && <span className="text-zinc-600">•</span>}
              </React.Fragment>
            ))}
        </div>

        <p className="text-base sm:text-lg md:text-xl text-zinc-300 max-w-2xl font-normal mb-10 leading-relaxed">
          {settings?.heroSecondaryText || 'Transforming ideas, footage and imagination into powerful visual experiences.'}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto justify-center">
          <Link
            href="/#work"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black hover:bg-blue-400 hover:text-white font-extrabold text-xs tracking-widest uppercase transition-colors duration-150 shadow-xl shadow-white/10"
          >
            EXPLORE MY WORK
          </Link>

          <Link
            href="/#contact"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-zinc-900/90 border border-zinc-700 hover:border-blue-500 text-white font-extrabold text-xs tracking-widest uppercase transition-colors duration-150 hover:bg-zinc-800"
          >
            LET&apos;S CREATE
          </Link>
        </div>
      </div>

      <button
        type="button"
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 cursor-pointer"
        onClick={() => {
          document.getElementById('intro')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        <span className="text-[10px] font-mono tracking-[0.3em] text-zinc-500 uppercase">SCROLL TO EXPLORE</span>
        <span className="p-2 rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:border-blue-500 transition-colors">
          <ArrowDown size={14} />
        </span>
      </button>
    </section>
  );
}
