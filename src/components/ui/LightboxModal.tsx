'use client';

import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import Image from 'next/image';

interface LightboxItem {
  id: string;
  title: string;
  category?: string;
  imageUrl: string;
  description?: string;
}

interface LightboxModalProps {
  items: LightboxItem[];
  currentIndex: number | null;
  onClose: () => void;
  onIndexChange?: (index: number) => void;
}

export default function LightboxModal({
  items,
  currentIndex,
  onClose,
  onIndexChange,
}: LightboxModalProps) {
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentIndex === null) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentIndex < items.length - 1) {
        onIndexChange?.(currentIndex + 1);
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onIndexChange?.(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, items.length, onClose, onIndexChange]);

  if (currentIndex === null || !items[currentIndex]) return null;

  const current = items[currentIndex];

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      onIndexChange?.(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      onIndexChange?.(currentIndex - 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/95 flex flex-col justify-between p-4 md:p-8 animate-modal-pop"
      onClick={onClose}
    >
      <div className="flex items-center justify-between z-10" onClick={(e) => e.stopPropagation()}>
        <div>
          <h3 className="text-white font-syne font-bold text-lg md:text-xl tracking-tight">
            {current.title}
          </h3>
          {current.category && (
            <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">
              {current.category}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setZoom(!zoom)}
            className="p-3 bg-zinc-900/90 hover:bg-zinc-800 text-white rounded-full transition-colors border border-zinc-800"
            title={zoom ? 'Reset Zoom' : 'Zoom In'}
          >
            {zoom ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors"
            title="Close Lightbox"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center my-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative max-w-full max-h-[80vh] w-full h-full flex items-center justify-center transition-transform duration-150 ${
            zoom ? 'scale-125' : 'scale-100'
          }`}
        >
          <div className="relative w-full h-full max-w-5xl max-h-[75vh]">
            <Image
              src={current.imageUrl}
              alt={current.title}
              fill
              className="object-contain"
              sizes="(max-width: 1200px) 100vw, 1200px"
              priority
            />
          </div>
        </div>

        {currentIndex > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 md:left-6 p-3 sm:p-4 bg-black/75 hover:bg-zinc-900 border border-zinc-800 text-white rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {currentIndex < items.length - 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 md:right-6 p-3 sm:p-4 bg-black/75 hover:bg-zinc-900 border border-zinc-800 text-white rounded-full transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      <div
        className="flex flex-col md:flex-row items-center justify-between border-t border-zinc-900 pt-4 text-xs text-zinc-400"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="max-w-xl text-center md:text-left mb-2 md:mb-0">{current.description}</p>
        <div className="font-mono text-zinc-500">
          {currentIndex + 1} / {items.length}
        </div>
      </div>
    </div>
  );
}
