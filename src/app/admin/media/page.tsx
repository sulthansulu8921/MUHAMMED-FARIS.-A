'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { MediaFile } from '@/lib/types';
import { Search, Copy, Check, Trash2 } from 'lucide-react';
import Image from 'next/image';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'External';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/media');
      if (res.ok) {
        const data = await res.json();
        setMedia(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (item: MediaFile) => {
    if (!confirm(`Delete "${item.name}" from Media Library?`)) return;
    const res = await fetch(`/api/media/${item.id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchMedia();
    }
  };

  const handleUploadedOrUrl = async (url: string) => {
    if (!url) return;
    // Uploaded files via /api/upload are already added to db.media; external URLs need explicit registration
    if (!url.startsWith('/uploads/')) {
      const name = url.split('/').pop()?.split('?')[0] || 'External Media';
      await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, url }),
      });
    }
    fetchMedia();
  };

  const filtered = media.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || m.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
          CMS STORAGE SYSTEM
        </span>
        <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
          MEDIA LIBRARY ({media.length})
        </h1>
      </div>

      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800">
        <MediaUploader
          label="UPLOAD NEW ASSET TO MEDIA LIBRARY"
          value=""
          onChange={handleUploadedOrUrl}
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search media files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2 text-xs font-mono">
          {(['all', 'image', 'video'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl uppercase transition-all ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400'
              }`}
            >
              {tab === 'all' ? 'ALL' : `${tab}S`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500">LOADING MEDIA...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
          NO MEDIA ASSETS FOUND.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col justify-between"
            >
              <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                {item.type === 'video' ? (
                  <video src={item.url} className="w-full h-full object-cover" />
                ) : (
                  <Image src={item.url} alt={item.name} fill className="object-cover" />
                )}

                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[9px] font-mono text-zinc-300 uppercase">
                  {item.type} • {formatBytes(item.size)}
                </div>
              </div>

              <div className="p-3 border-t border-zinc-800 flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-zinc-300 truncate">{item.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(item.url, item.id)}
                    className="p-1.5 rounded bg-zinc-800 hover:bg-blue-600 text-zinc-300 hover:text-white transition-colors"
                    title="Copy URL"
                  >
                    {copiedId === item.id ? (
                      <Check size={14} className="text-emerald-400" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 transition-colors"
                    title="Delete Media"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
