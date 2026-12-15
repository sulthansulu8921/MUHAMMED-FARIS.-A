'use client';

import React from 'react';
import Reveal from '@/components/ui/Reveal';

const steps = [
  {
    number: '01',
    title: 'DISCOVER',
    description: 'Understand the idea, audience and visual direction through detailed brief alignment.',
  },
  {
    number: '02',
    title: 'PLAN',
    description: 'Develop the concept, structure, storyboards, style frames and creative direction.',
  },
  {
    number: '03',
    title: 'CREATE',
    description: 'Edit, design, compositing, animate 2D/3D elements and build the core visual experience.',
  },
  {
    number: '04',
    title: 'REFINE',
    description: 'Color grading, sound engineering, visual effects pass, transitions and micro details.',
  },
  {
    number: '05',
    title: 'DELIVER',
    description: 'Export in optimal formats, master finishing and final delivery of polished work.',
  },
];

export default function ProcessSection() {
  return (
    <section className="py-16 sm:py-24 lg:py-28 bg-[#0A0C12] relative overflow-hidden border-b border-zinc-900">
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="mb-16">
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
            METHODOLOGY
          </span>
          <h2 className="font-syne font-black text-5xl sm:text-6xl md:text-7xl tracking-tight text-white uppercase">
            CREATIVE PROCESS
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-8 relative">
          {steps.map((step, idx) => (
            <Reveal key={step.number} delayMs={idx * 60}>
              <div
                className="relative p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col justify-between h-full group hover:border-blue-500/50 hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-8">
                  <span className="font-mono text-2xl font-black text-blue-500 group-hover:scale-110 transition-transform">
                    {step.number}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-zinc-700 group-hover:bg-blue-400 transition-colors" />
                </div>

                <div>
                  <h3 className="font-syne font-extrabold text-2xl sm:text-3xl text-white tracking-tight uppercase mb-3 group-hover:text-blue-300 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-300 font-normal leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
