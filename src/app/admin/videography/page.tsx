'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { VideographyItem } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Trash2, Edit, Save, CheckCircle2, MapPin, Film } from 'lucide-react';
import Image from 'next/image';

const VIDEOGRAPHY_CATEGORIES = ['Portrait', 'Events', 'Commercial', 'Cinematic', 'Product', 'Travel'];

export default function AdminVideographyPage() {
  const [items, setItems] = useState<VideographyItem[]>([]);
  const [editingItem, setEditingItem] = useState<Partial<VideographyItem> | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchItems = async () => {
    const res = await adminFetch<VideographyItem[]>('/api/videography');
    if (res.ok && Array.isArray(res.data)) {
      setItems(res.data);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.title?.trim() || !editingItem.imageUrl) {
      setErrorMsg('Frame title and image are required.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      const url = editingItem.id ? `/api/videography/${editingItem.id}` : '/api/videography';
      const method = editingItem.id ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });

      if (res.ok) {
        setEditingItem(null);
        await fetchItems();
        showToast(editingItem.id ? 'Frame updated!' : 'Frame added!');
      } else {
        setErrorMsg(res.errorMessage || 'Failed to save frame');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    setErrorMsg('');
    const res = await adminFetch(`/api/videography/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchItems();
      showToast('Frame deleted');
    } else {
      setErrorMsg(res.errorMessage || 'Failed to delete frame');
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            CINEMATOGRAPHY CMS
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            VIDEOGRAPHY & FRAMES
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingItem({
              title: '',
              category: 'Cinematic',
              imageUrl: '',
              videoUrl: '',
              location: '',
              year: new Date().getFullYear().toString(),
              sortOrder: items.length + 1,
              published: true,
            })
          }
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus size={16} /> ADD FRAME / REEL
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
        <form onSubmit={handleSave} className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase">
            {editingItem.id ? 'EDIT VIDEOGRAPHY FRAME' : 'ADD VIDEOGRAPHY FRAME'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Frame Title"
              value={editingItem.title || ''}
              onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
              className="md:col-span-2 px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white font-syne text-sm"
            />
            <select
              value={editingItem.category || 'Cinematic'}
              onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            >
              {VIDEOGRAPHY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Year (2026)"
              value={editingItem.year || ''}
              onChange={(e) => setEditingItem({ ...editingItem, year: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Location (e.g. Palakkad Hills, Kerala)"
              value={editingItem.location || ''}
              onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={editingItem.sortOrder ?? 1}
              onChange={(e) =>
                setEditingItem({ ...editingItem, sortOrder: Number(e.target.value) || 1 })
              }
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MediaUploader
              label="FRAME / STILL IMAGE *"
              value={editingItem.imageUrl || ''}
              onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })}
              accept="image/*"
            />
            <MediaUploader
              label="VIDEO CLIP / INSTAGRAM / YOUTUBE (OPTIONAL)"
              value={editingItem.videoUrl || ''}
              onChange={(url) => setEditingItem({ ...editingItem, videoUrl: url })}
              isVideo
            />
          </div>

          <label className="flex items-center gap-3 text-xs font-mono text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={editingItem.published ?? true}
              onChange={(e) => setEditingItem({ ...editingItem, published: e.target.checked })}
              className="w-4 h-4 accent-blue-600 rounded"
            />
            <span>PUBLISHED ON LIVE SITE</span>
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="px-5 py-2.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold uppercase"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase flex items-center gap-2"
            >
              <Save size={16} /> SAVE FRAME
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-zinc-900/60 border border-zinc-800 overflow-hidden flex flex-col justify-between"
          >
            <div className="relative w-full aspect-[16/9] bg-black">
              <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="px-2.5 py-1 rounded bg-black/80 text-[10px] font-mono text-zinc-300 uppercase">
                  {item.category} • {item.year}
                </span>
                {item.videoUrl && (
                  <span className="px-2.5 py-1 rounded bg-blue-600 text-[10px] font-mono text-white flex items-center gap-1">
                    <Film size={10} /> VIDEO
                  </span>
                )}
              </div>
              {!item.published && (
                <span className="absolute top-3 right-3 px-2 py-1 rounded bg-zinc-900/90 text-[10px] font-mono text-zinc-400">
                  HIDDEN
                </span>
              )}
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h4 className="font-syne font-bold text-base text-white truncate">{item.title}</h4>
                {item.location && (
                  <p className="text-xs font-mono text-zinc-400 flex items-center gap-1 mt-1">
                    <MapPin size={12} className="text-blue-400" /> {item.location}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                >
                  <Edit size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.title)}
                  className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
