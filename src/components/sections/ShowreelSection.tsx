'use client';

import React from 'react';
import VideoPlayer from '@/components/ui/VideoPlayer';
import { Showreel } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface ShowreelSectionProps {
  showreel?: Showreel;
}

export default function ShowreelSection({ showreel }: ShowreelSectionProps) {
  if (!showreel || !showreel.active || !showreel.videoUrl) return null;

  return (
    <section className="py-16 sm:py-24 lg:py-32 bg-[#050505] relative overflow-hidden border-t border-b border-zinc-900">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(59,130,246,0.12), transparent 60%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
            03 — SHOWREEL
          </span>
          <h2 className="font-syne font-black text-4xl md:text-6xl lg:text-7xl tracking-tight text-white uppercase mb-4">
            WATCH THE REEL
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 font-light">
            A compilation of selected visual effects, film editing, videography and motion graphics work.
          </p>
        </div>

        <Reveal direction="scale" className="max-w-5xl mx-auto">
          <VideoPlayer
            src={showreel.videoUrl}
            poster={showreel.posterUrl || undefined}
            className="aspect-[16/9] shadow-2xl border-zinc-800"
          />
        </Reveal>
      </div>
    </section>
  );
}
