'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowDown, Sparkles } from 'lucide-react';
import { ProfileInfo, Showreel, SiteSettings } from '@/lib/types';

interface HeroSectionProps {
  settings?: SiteSettings;
  showreel?: Showreel;
  profile?: ProfileInfo;
}

export default function HeroSection({ settings, showreel, profile }: HeroSectionProps) {
  const videoSource = showreel?.active && showreel?.videoUrl ? showreel.videoUrl : '';
  const posterSource = showreel?.posterUrl || '';
  const profileImg = profile?.profileImage || '/uploads/profile-faris.jpg';
  const artistName = settings?.heroHeading || profile?.name || 'MUHAMMED FARIS. A';

  return (
    <section className="relative w-full min-h-[100svh] py-28 sm:py-32 flex items-center justify-center overflow-hidden bg-[#050505]">
      {/* Studio Architectural Grid + Key Lighting Backdrop */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {videoSource ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={posterSource || undefined}
            className="w-full h-full object-cover opacity-40 filter contrast-125 saturate-90"
          >
            <source src={videoSource} type="video/mp4" />
          </video>
        ) : (
          <>
            <div className="absolute inset-0 studio-grid-bg opacity-80" />
            <div className="absolute inset-0 studio-light-hero animate-studio-pulse" />
          </>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/70" />
        <div
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.45), transparent)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 text-center flex flex-col items-center">
        {/* Profile Avatar + Studio Identity Badge */}
        <div
          className="flex flex-col items-center gap-4 mb-6 animate-hero-enter"
          style={{ animationDelay: '0ms' }}
        >
          {profileImg && (
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[2px] bg-gradient-to-tr from-blue-500 via-cyan-400 to-violet-500 shadow-[0_0_35px_rgba(59,130,246,0.35)] transition-transform duration-300 hover:scale-105">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-zinc-950">
                <Image
                  src={profileImg}
                  alt={artistName}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="96px"
                />
              </div>
            </div>
          )}

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900/85 border border-blue-500/30 text-xs font-mono tracking-widest text-zinc-200 shadow-lg">
            <Sparkles size={12} className="text-blue-400" />
            <span>{artistName}</span>
          </div>
        </div>

        <h1
          className="font-syne font-black text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[8.5rem] tracking-tight text-white uppercase max-w-6xl leading-[0.9] mb-6 drop-shadow-2xl animate-hero-enter"
          style={{ animationDelay: '70ms' }}
        >
          {settings?.heroStatement || 'I CREATE VISUALS THAT TELL STORIES.'}
        </h1>

        <div
          className="flex flex-wrap justify-center items-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs sm:text-sm md:text-base font-bold tracking-[0.2em] sm:tracking-[0.25em] text-blue-400 uppercase mb-6 animate-hero-enter"
          style={{ animationDelay: '130ms' }}
        >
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

        <p
          className="text-base sm:text-lg md:text-xl text-zinc-300 max-w-2xl font-normal mb-10 leading-relaxed animate-hero-enter"
          style={{ animationDelay: '180ms' }}
        >
          {settings?.heroSecondaryText || 'Transforming ideas, footage and imagination into powerful visual experiences.'}
        </p>

        <div
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto justify-center animate-hero-enter"
          style={{ animationDelay: '230ms' }}
        >
          <Link
            href="/#work"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black hover:bg-blue-400 hover:text-white font-extrabold text-xs tracking-widest uppercase transition-all duration-200 hover:-translate-y-0.5 shadow-xl shadow-white/10"
          >
            EXPLORE MY WORK
          </Link>

          <Link
            href="/#contact"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-zinc-900/90 border border-zinc-700 hover:border-blue-500 text-white font-extrabold text-xs tracking-widest uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800"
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
        <span className="p-2 rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:border-blue-500 transition-colors animate-studio-bob">
          <ArrowDown size={14} />
        </span>
      </button>
    </section>
  );
}
