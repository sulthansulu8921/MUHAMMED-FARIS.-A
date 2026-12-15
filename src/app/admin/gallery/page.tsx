'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { GalleryItem } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Trash2, Edit, Save, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<GalleryItem> | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchGallery = async () => {
    const res = await adminFetch<GalleryItem[]>('/api/gallery');
    if (res.ok && Array.isArray(res.data)) {
      setGallery(res.data);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.title?.trim() || !editingItem.imageUrl) {
      setErrorMsg('Artwork title and image are required.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      const url = editingItem.id ? `/api/gallery/${editingItem.id}` : '/api/gallery';
      const method = editingItem.id ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });

      if (res.ok) {
        setEditingItem(null);
        await fetchGallery();
        showToast(editingItem.id ? 'Artwork updated!' : 'Artwork added!');
      } else {
        setErrorMsg(res.errorMessage || 'Failed to save artwork');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this gallery item?')) return;
    setErrorMsg('');
    const res = await adminFetch(`/api/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchGallery();
      showToast('Artwork deleted');
    } else {
      setErrorMsg(res.errorMessage || 'Failed to delete artwork');
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            GRAPHIC DESIGN CMS
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            GALLERY MANAGEMENT
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingItem({
              title: '',
              category: 'Posters',
              imageUrl: '',
              description: '',
              sortOrder: gallery.length + 1,
              published: true,
            })
          }
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-blue-950/50 self-start sm:self-auto"
        >
          <Plus size={16} /> ADD ARTWORK
        </button>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={16} /> {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      {editingItem && (
        <div className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase">
            {editingItem.id ? 'EDIT ARTWORK' : 'ADD NEW ARTWORK'}
          </h3>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                  ARTWORK TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.title || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. CYBERPUNK MOOD POSTER"
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white font-syne text-sm"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                  CATEGORY *
                </label>
                <select
                  value={editingItem.category || 'Posters'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
                >
                  <option value="Posters">Posters</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Branding">Branding</option>
                  <option value="Thumbnails">Thumbnails</option>
                  <option value="Promotional">Promotional</option>
                  <option value="Artwork">Artwork</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                  SORT ORDER
                </label>
                <input
                  type="number"
                  value={editingItem.sortOrder ?? 1}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, sortOrder: Number(e.target.value) || 1 })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                DESCRIPTION
              </label>
              <textarea
                rows={2}
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Brief visual notes shown in the lightbox..."
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs"
              />
            </div>

            <MediaUploader
              label="ARTWORK IMAGE *"
              value={editingItem.imageUrl || ''}
              onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })}
              accept="image/*"
            />

            <label className="flex items-center gap-3 text-xs font-mono text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={editingItem.published ?? true}
                onChange={(e) => setEditingItem({ ...editingItem, published: e.target.checked })}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span>PUBLISHED ON LIVE GALLERY</span>
            </label>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold uppercase"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase flex items-center gap-2"
              >
                <Save size={16} /> SAVE ARTWORK
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="group rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col justify-between"
          >
            <div className="relative w-full aspect-[4/5] bg-black">
              <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
              <div className="absolute top-2 left-2 px-2.5 py-1 rounded bg-black/80 text-[10px] font-mono text-zinc-300 uppercase">
                {item.category}
              </div>
              {!item.published && (
                <div className="absolute top-2 right-2 px-2 py-1 rounded bg-zinc-900/90 text-[9px] font-mono text-zinc-400">
                  HIDDEN
                </div>
              )}
            </div>

            <div className="p-4 flex items-center justify-between gap-2">
              <span className="font-syne font-bold text-xs text-white truncate">{item.title}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="text-blue-400 hover:text-white"
                >
                  <Edit size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-rose-400 hover:text-white"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
