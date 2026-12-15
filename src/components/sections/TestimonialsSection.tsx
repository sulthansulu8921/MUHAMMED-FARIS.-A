'use client';

import React, { useState } from 'react';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { Testimonial } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const [index, setIndex] = useState(0);

  const published = testimonials.filter((t) => t.published);
  if (published.length === 0) return null;

  const current = published[index] || published[0];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % published.length);
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + published.length) % published.length);
  };

  return (
    <section className="py-16 sm:py-24 lg:py-32 bg-[#050505] relative overflow-hidden border-b border-zinc-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="text-center mb-12 sm:mb-16">
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
            TESTIMONIALS
          </span>
          <h2 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            CLIENT ENDORSEMENTS
          </h2>
        </div>

        <Reveal>
          <div className="relative p-6 sm:p-10 md:p-14 rounded-3xl bg-zinc-900/60 border border-zinc-800 shadow-2xl flex flex-col items-center text-center">
          <Quote size={42} className="text-blue-500/40 mb-6 sm:mb-8" />

          <div key={current.id} className="flex flex-col items-center max-w-3xl">
            <p className="text-base md:text-2xl font-light text-zinc-200 leading-relaxed italic mb-8">
              &ldquo;{current.review}&rdquo;
            </p>

            <div className="flex items-center gap-4">
              {current.profileImage && (
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-zinc-700 shrink-0">
                  <Image src={current.profileImage} alt={current.clientName} fill className="object-cover" />
                </div>
              )}
              <div className="text-left">
                <h4 className="font-syne font-bold text-base text-white">{current.clientName}</h4>
                <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">
                  {current.company}
                </span>
              </div>
            </div>
          </div>

          {published.length > 1 && (
            <div className="flex items-center gap-4 mt-10">
              <button
                type="button"
                onClick={handlePrev}
                className="p-3 rounded-full bg-black/60 border border-zinc-800 text-zinc-400 hover:text-white hover:border-blue-500 transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-xs font-mono text-zinc-500">
                {index + 1} / {published.length}
              </span>

              <button
                type="button"
                onClick={handleNext}
                className="p-3 rounded-full bg-black/60 border border-zinc-800 text-zinc-400 hover:text-white hover:border-blue-500 transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
