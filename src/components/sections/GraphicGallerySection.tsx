'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import LightboxModal from '@/components/ui/LightboxModal';
import { GalleryItem } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface GraphicGallerySectionProps {
  gallery: GalleryItem[];
}

export default function GraphicGallerySection({ gallery }: GraphicGallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const published = gallery.filter((g) => g.published);
  if (published.length === 0) return null;

  const categories = ['ALL', ...Array.from(new Set(published.map((g) => g.category)))];

  const filteredItems =
    selectedCategory === 'ALL'
      ? published
      : published.filter((g) => g.category === selectedCategory);

  return (
    <section id="gallery" className="py-24 md:py-32 bg-[#050505] relative overflow-hidden border-b border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              VISUAL ARTWORK
            </span>
            <h2 className="font-syne font-black text-4xl md:text-6xl tracking-tight text-white uppercase">
              GRAPHIC DESIGN GALLERY
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-colors duration-150 ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <Reveal key={item.id} delayMs={Math.min((idx % 3) * 60, 180)}>
              <div
                className="group relative rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 aspect-[4/5] cursor-pointer hover:border-blue-500/50 transition-colors"
                onClick={() => setLightboxIndex(idx)}
              >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300 filter brightness-95"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-40 group-hover:opacity-90 transition-opacity duration-150 p-6 flex flex-col justify-between">
                <div className="flex justify-end">
                  <div className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <Maximize2 size={16} />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest block mb-1">
                    {item.category}
                  </span>
                  <h3 className="font-syne font-bold text-lg text-white tracking-tight">
                    {item.title}
                  </h3>
                </div>
              </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <LightboxModal
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={(idx) => setLightboxIndex(idx)}
      />
    </section>
  );
}
