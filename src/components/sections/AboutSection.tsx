'use client';

import React from 'react';
import Image from 'next/image';
import { MapPin, Mail, Phone } from 'lucide-react';
import { ProfileInfo } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface AboutSectionProps {
  profile?: ProfileInfo;
}

export default function AboutSection({ profile }: AboutSectionProps) {
  const bioText =
    profile?.bio ||
    'VFX Artist, Graphic Designer, Videographer and Video Editor passionate about transforming ideas into powerful visual stories.';
  const name = profile?.name || 'MUHAMMED FARIS. A';
  const location = profile?.location || 'Palakkad, Ellapully, Kerala 678622';
  const email = profile?.email || 'Mhdfari015@gmail.com';
  const phone = profile?.phone || '+91 91881 28454';
  const cleanPhone = phone.replace(/[^0-9+]/g, '');
  const profileImage = profile?.profileImage || '';
  const stats = profile?.stats || [];

  return (
    <section id="about" className="py-16 sm:py-24 lg:py-32 bg-[#0A0C12] relative overflow-hidden border-b border-zinc-900">
      <div className="absolute inset-0 studio-grid-bg opacity-35 pointer-events-none" />
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <Reveal direction="left" className="lg:col-span-5 relative w-full max-w-md mx-auto lg:max-w-none">
            <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-2xl flex items-center justify-center">
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt={name}
                  fill
                  className="object-cover object-top transition-transform duration-300 hover:scale-[1.02]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 448px, 500px"
                />
              ) : (
                <div className="w-full h-full bg-[radial-gradient(circle_at_50%_40%,_rgba(59,130,246,0.2),_#0a0a0a_70%)] flex flex-col items-center justify-center">
                  <span className="font-syne font-black text-7xl tracking-tighter text-white/90">
                    MF<span className="text-blue-500">.</span>
                  </span>
                  <span className="text-[10px] font-mono tracking-[0.3em] text-zinc-500 uppercase mt-2">
                    STUDIO PROFILE
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-transparent to-transparent opacity-80" />

              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 rounded-xl bg-black/75 border border-zinc-800/80">
                <span className="text-[10px] font-mono text-blue-400 tracking-widest uppercase block">
                  CREATIVE ARTIST & DIRECTOR
                </span>
                <h4 className="font-syne font-bold text-base sm:text-lg text-white">{name}</h4>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delayMs={80} className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              04 — ABOUT ME
            </span>

            <h2 className="font-syne font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-white uppercase mb-6 sm:mb-8 leading-[0.95]">
              VISUAL CREATOR. STORYTELLER. PERFECTIONIST.
            </h2>

            <p className="text-lg md:text-2xl text-zinc-200 font-normal leading-relaxed mb-8">
              {bioText}
            </p>

            <div className="flex flex-wrap gap-3 text-xs font-mono text-zinc-400 mb-10">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                <MapPin size={14} className="text-blue-400 shrink-0" />
                <span>{location}</span>
              </div>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-blue-500 hover:text-white transition-colors"
              >
                <Mail size={14} className="text-blue-400 shrink-0" />
                <span>{email}</span>
              </a>
              <a
                href={`tel:${cleanPhone}`}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-blue-500 hover:text-white transition-colors"
              >
                <Phone size={14} className="text-blue-400 shrink-0" />
                <span>{phone}</span>
              </a>
            </div>

            {stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-zinc-800">
                {stats.map((stat, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="font-syne font-black text-3xl md:text-4xl text-white tracking-tight">
                      {stat.value}
                    </span>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase mt-1">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
