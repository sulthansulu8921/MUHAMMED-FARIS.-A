'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MapPin, Play, X } from 'lucide-react';
import { VideographyItem } from '@/lib/types';
import LightboxModal from '@/components/ui/LightboxModal';
import VideoPlayer from '@/components/ui/VideoPlayer';
import Reveal from '@/components/ui/Reveal';

interface VideographySectionProps {
  items: VideographyItem[];
}

export default function VideographySection({ items }: VideographySectionProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideoItem, setActiveVideoItem] = useState<VideographyItem | null>(null);

  const published = items.filter((v) => v.published);
  if (published.length === 0) return null;

  const handleOpenItem = (item: VideographyItem, idx: number) => {
    if (item.videoUrl) {
      setActiveVideoItem(item);
    } else {
      setLightboxIndex(idx);
    }
  };

  return (
    <section className="py-24 md:py-32 bg-[#0B0B0B] relative overflow-hidden border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              CINEMATOGRAPHY & STILLS
            </span>
            <h2 className="font-syne font-black text-4xl md:text-6xl tracking-tight text-white uppercase">
              VIDEOGRAPHY & FRAMES
            </h2>
          </div>
          <p className="text-xs font-mono text-zinc-500 max-w-xs">
            4K ANAMORPHIC CINEMATIC STILLS & CAMERA WORK
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {published.map((item, idx) => (
            <Reveal key={item.id} delayMs={Math.min(idx * 60, 200)}>
              <div
                onClick={() => handleOpenItem(item, idx)}
                className="group relative rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 aspect-[16/10] cursor-pointer hover:border-blue-500/50 transition-colors"
              >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300 filter brightness-90 contrast-105"
                sizes="(max-width: 768px) 100vw, 600px"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-6 md:p-8 flex flex-col justify-between z-10">
                <div className="flex justify-between items-center">
                  <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-zinc-700 text-[10px] font-mono tracking-widest text-zinc-300 uppercase">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.videoUrl && (
                      <span className="w-8 h-8 rounded-full bg-blue-600/90 text-white flex items-center justify-center">
                        <Play size={12} fill="white" className="ml-0.5" />
                      </span>
                    )}
                    <span className="text-xs font-mono text-zinc-400">{item.year}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-syne font-extrabold text-xl md:text-2xl text-white tracking-tight mb-2 group-hover:text-blue-300 transition-colors">
                    {item.title}
                  </h3>
                  {item.location && (
                    <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-400">
                      <MapPin size={12} className="text-blue-400" />
                      <span>{item.location}</span>
                    </div>
                  )}
                </div>
              </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <LightboxModal
        items={published}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={(idx) => setLightboxIndex(idx)}
      />

      {activeVideoItem && activeVideoItem.videoUrl && (
        <div
          className="fixed inset-0 z-[10000] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
          onClick={() => setActiveVideoItem(null)}
        >
          <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-syne font-bold text-xl text-white">{activeVideoItem.title}</h3>
                <span className="text-xs font-mono text-blue-400 uppercase">
                  {activeVideoItem.category} {activeVideoItem.location ? `• ${activeVideoItem.location}` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoItem(null)}
                className="p-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white"
              >
                <X size={18} />
              </button>
            </div>
            <VideoPlayer
              src={activeVideoItem.videoUrl}
              poster={activeVideoItem.imageUrl}
              autoPlay
              className="aspect-[16/9] w-full"
            />
          </div>
        </div>
      )}
    </section>
  );
}
