'use client';

import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { Service } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface ServicesSectionProps {
  services: Service[];
}

export default function ServicesSection({ services }: ServicesSectionProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeServices = services.filter((s) => s.published);

  if (activeServices.length === 0) return null;

  return (
    <section id="services" className="py-16 sm:py-24 lg:py-28 bg-[#0A0C12] relative overflow-hidden border-b border-zinc-900">
      <div className="absolute inset-0 studio-grid-bg opacity-40 pointer-events-none" />
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              EXPERTISE & CAPABILITIES
            </span>
            <h2 className="font-syne font-black text-5xl sm:text-6xl md:text-7xl tracking-tight text-white uppercase">
              WHAT I DO
            </h2>
          </div>
          <p className="text-sm font-mono text-zinc-500 max-w-xs">
            COMPREHENSIVE VISUAL PRODUCTION & CREATIVE DIRECTION
          </p>
        </div>

        <div className="relative flex flex-col">
          {activeServices.map((service, idx) => {
            const isHovered = hoveredId === service.id;

            return (
              <Reveal key={service.id} delayMs={Math.min(idx * 45, 220)}>
                <div
                  onMouseEnter={() => setHoveredId(service.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => {
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group relative border-t border-zinc-800 py-7 md:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-200 hover:bg-zinc-900/50 px-4 md:px-8 rounded-xl cursor-pointer"
                >
                  <div className="flex items-start md:items-center gap-6 md:gap-12">
                    <span className="font-mono text-xs md:text-sm font-bold text-zinc-500 group-hover:text-blue-400 transition-colors duration-200">
                      {service.number}
                    </span>

                    <div className="transition-transform duration-200 group-hover:translate-x-1.5">
                      <h3 className="font-syne font-extrabold text-3xl sm:text-5xl md:text-6xl text-zinc-200 group-hover:text-white transition-colors duration-200 tracking-tight">
                        {service.title}
                      </h3>
                      <p className="text-sm sm:text-base text-zinc-400 group-hover:text-zinc-200 transition-colors duration-200 mt-2 max-w-2xl font-normal">
                        {service.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end md:self-center">
                    {isHovered && service.previewImage && (
                      <div className="hidden lg:block relative w-40 h-24 rounded-xl overflow-hidden border border-zinc-700 bg-black shrink-0 animate-modal-pop">
                        <Image
                          src={service.previewImage}
                          alt={service.title}
                          fill
                          className="object-cover"
                          sizes="160px"
                        />
                      </div>
                    )}

                    <div className="w-12 h-12 rounded-full border border-zinc-800 group-hover:border-blue-500 group-hover:bg-blue-600 group-hover:text-white group-hover:rotate-45 text-zinc-400 flex items-center justify-center transition-all duration-200">
                      <ArrowUpRight size={20} />
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
          <div className="border-b border-zinc-800" />
        </div>
      </div>
    </section>
  );
}
