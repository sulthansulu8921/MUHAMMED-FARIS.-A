'use client';

import React from 'react';
import { SiteSettings } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface IntroSectionProps {
  settings?: SiteSettings;
}

export default function IntroSection({ settings }: IntroSectionProps) {
  const heading = settings?.introHeading || 'I TURN IDEAS INTO VISUAL EXPERIENCES.';
  const introCopy =
    settings?.introText ||
    'I am Muhammed Faris, a VFX artist, graphic designer, videographer and video editor based in Palakkad, Kerala. I enjoy creating visuals that combine storytelling, design, motion and technology.';

  return (
    <section id="intro" className="py-16 sm:py-24 lg:py-28 bg-[#050505] relative overflow-hidden border-b border-zinc-900/60">
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <Reveal direction="left">
          <div className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase mb-6 flex items-center gap-3">
            <span className="w-8 h-[1px] bg-blue-500" />
            <span>01 — INTRODUCTION</span>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <h2 className="font-syne font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white uppercase max-w-5xl mb-10 leading-[0.95]">
            {heading}
          </h2>
        </Reveal>

        <Reveal delayMs={130}>
          <p className="max-w-4xl text-xl sm:text-2xl md:text-3xl lg:text-4xl font-normal text-zinc-200 leading-snug">
            {introCopy}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
