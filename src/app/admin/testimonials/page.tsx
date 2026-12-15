'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { Testimonial } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Trash2, Edit, Save, CheckCircle2, Quote } from 'lucide-react';
import Image from 'next/image';

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [editingItem, setEditingItem] = useState<Partial<Testimonial> | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchItems = async () => {
    const res = await adminFetch<Testimonial[]>('/api/testimonials');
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
    if (!editingItem || !editingItem.clientName?.trim() || !editingItem.review?.trim()) {
      setErrorMsg('Client name and review are required.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      const url = editingItem.id ? `/api/testimonials/${editingItem.id}` : '/api/testimonials';
      const method = editingItem.id ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingItem),
      });

      if (res.ok) {
        setEditingItem(null);
        await fetchItems();
        showToast(editingItem.id ? 'Testimonial updated!' : 'Testimonial added!');
      } else {
        setErrorMsg(res.errorMessage || 'Failed to save testimonial');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete testimonial from "${name}"?`)) return;
    setErrorMsg('');
    const res = await adminFetch(`/api/testimonials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchItems();
      showToast('Testimonial deleted');
    } else {
      setErrorMsg(res.errorMessage || 'Failed to delete testimonial');
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            SOCIAL PROOF CMS
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            TESTIMONIALS
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingItem({
              clientName: '',
              company: '',
              profileImage: '',
              review: '',
              sortOrder: items.length + 1,
              published: true,
            })
          }
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus size={16} /> ADD TESTIMONIAL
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
            {editingItem.id ? 'EDIT TESTIMONIAL' : 'ADD TESTIMONIAL'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Client Name"
              value={editingItem.clientName || ''}
              onChange={(e) => setEditingItem({ ...editingItem, clientName: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white font-syne text-sm"
            />
            <input
              type="text"
              placeholder="Company / Role"
              value={editingItem.company || ''}
              onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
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

          <textarea
            required
            rows={4}
            placeholder="Client endorsement quote..."
            value={editingItem.review || ''}
            onChange={(e) => setEditingItem({ ...editingItem, review: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-sm"
          />

          <MediaUploader
            label="CLIENT AVATAR IMAGE (OPTIONAL)"
            value={editingItem.profileImage || ''}
            onChange={(url) => setEditingItem({ ...editingItem, profileImage: url })}
            accept="image/*"
          />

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
              <Save size={16} /> SAVE TESTIMONIAL
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4">
              {item.profileImage ? (
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-zinc-700 shrink-0">
                  <Image src={item.profileImage} alt={item.clientName} fill className="object-cover" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-blue-400 shrink-0">
                  <Quote size={18} />
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-syne font-bold text-base text-white">{item.clientName}</h4>
                  <span className="text-[10px] font-mono text-blue-400 uppercase">{item.company}</span>
                  {!item.published && (
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[9px] font-mono">
                      HIDDEN
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-300 font-light leading-relaxed max-w-2xl">
                  &ldquo;{item.review}&rdquo;
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem(item)}
                className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white"
              >
                <Edit size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id, item.clientName)}
                className="p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
