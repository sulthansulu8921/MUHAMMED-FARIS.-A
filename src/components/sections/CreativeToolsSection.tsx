'use client';

import React from 'react';
import Image from 'next/image';
import { Film, Sparkles, Palette, Image as ImageIcon, PenTool, Volume2 } from 'lucide-react';
import { CreativeTool } from '@/lib/types';
import Reveal from '@/components/ui/Reveal';

interface CreativeToolsSectionProps {
  tools: CreativeTool[];
}

const iconMap: Record<string, React.ReactNode> = {
  Film: <Film size={28} className="text-blue-400" />,
  Sparkles: <Sparkles size={28} className="text-violet-400" />,
  Palette: <Palette size={28} className="text-cyan-400" />,
  Image: <ImageIcon size={28} className="text-blue-300" />,
  PenTool: <PenTool size={28} className="text-amber-400" />,
  Volume2: <Volume2 size={28} className="text-emerald-400" />,
};

export default function CreativeToolsSection({ tools }: CreativeToolsSectionProps) {
  const publishedTools = tools.filter((t) => t.published);
  if (publishedTools.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 lg:py-28 bg-[#050505] relative overflow-hidden border-b border-zinc-900">
      <div className="absolute inset-0 studio-light-section pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-4">
          <div>
            <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
              PRODUCTION ECOSYSTEM
            </span>
            <h2 className="font-syne font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-white uppercase">
              CREATIVE TOOLS & SOFTWARE
            </h2>
          </div>
          <p className="text-xs font-mono text-zinc-500 max-w-xs">
            INDUSTRY-STANDARD CREATIVE SUITE
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-6">
          {publishedTools.map((tool, idx) => (
            <Reveal key={tool.id} delayMs={Math.min(idx * 45, 220)} direction="scale">
              <div
                className="group p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-blue-500/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/30 transition-all duration-200 flex flex-col items-center text-center h-full"
              >
                <div className="relative w-16 h-16 rounded-2xl bg-black/80 border border-zinc-800 flex items-center justify-center mb-4 overflow-hidden group-hover:scale-105 group-hover:border-blue-500/50 transition-all duration-200 p-1.5">
                  {tool.logoUrl ? (
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-white">
                      <Image
                        src={tool.logoUrl}
                        alt={tool.name}
                        fill
                        className="object-contain p-0.5"
                        sizes="64px"
                      />
                    </div>
                  ) : tool.iconName && iconMap[tool.iconName] ? (
                    iconMap[tool.iconName]
                  ) : (
                    <Film size={28} className="text-blue-400" />
                  )}
                </div>

                <h3 className="font-syne font-bold text-lg sm:text-xl text-white group-hover:text-blue-300 transition-colors mb-1">
                  {tool.name}
                </h3>
                <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                  {tool.category}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
