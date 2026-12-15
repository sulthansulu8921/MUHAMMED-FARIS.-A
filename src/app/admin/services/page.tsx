'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { Service } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Edit, Trash2, Save, CheckCircle2 } from 'lucide-react';

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchServices = async () => {
    const res = await fetch('/api/services');
    if (res.ok) {
      const data = await res.json();
      setServices(Array.isArray(data) ? data : []);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService || !editingService.title?.trim()) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const url = editingService.id ? `/api/services/${editingService.id}` : '/api/services';
      const method = editingService.id ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingService),
      });

      if (!res.ok) {
        setErrorMsg(res.errorMessage || 'Failed to save service');
        return;
      }

      setEditingService(null);
      await fetchServices();
      showToast(editingService.id ? 'Service updated!' : 'Service created!');
    } catch {
      setErrorMsg('Failed to save service');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete service "${title}"?`)) return;
    const res = await adminFetch(`/api/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchServices();
      showToast('Service deleted');
    } else {
      setErrorMsg(res.errorMessage || 'Failed to delete service');
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            CMS CAPABILITIES
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            SERVICES MANAGEMENT
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingService({
              number: (services.length + 1).toString().padStart(2, '0'),
              title: '',
              description: '',
              previewImage: '',
              previewVideo: '',
              sortOrder: services.length + 1,
              published: true,
            })
          }
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus size={16} /> ADD SERVICE
        </button>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={16} /> {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      {editingService && (
        <form onSubmit={handleSave} className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-4">
          <h3 className="font-syne font-bold text-lg text-white">
            {editingService.id ? 'EDIT SERVICE' : 'CREATE NEW SERVICE'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="01"
              value={editingService.number || ''}
              onChange={(e) => setEditingService({ ...editingService, number: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
            <input
              type="text"
              required
              placeholder="VIDEO EDITING"
              value={editingService.title || ''}
              onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
              className="md:col-span-2 px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-sm font-syne font-bold"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={editingService.sortOrder ?? 1}
              onChange={(e) =>
                setEditingService({ ...editingService, sortOrder: Number(e.target.value) || 1 })
              }
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Service description..."
            value={editingService.description || ''}
            onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MediaUploader
              label="PREVIEW IMAGE"
              value={editingService.previewImage || ''}
              onChange={(url) => setEditingService({ ...editingService, previewImage: url })}
              accept="image/*"
            />
            <MediaUploader
              label="PREVIEW VIDEO (OPTIONAL)"
              value={editingService.previewVideo || ''}
              onChange={(url) => setEditingService({ ...editingService, previewVideo: url })}
              isVideo
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer text-xs font-mono text-zinc-300">
            <input
              type="checkbox"
              checked={editingService.published ?? true}
              onChange={(e) => setEditingService({ ...editingService, published: e.target.checked })}
              className="w-4 h-4 accent-blue-600 rounded"
            />
            <span>PUBLISHED ON LIVE SITE</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingService(null)}
              className="px-4 py-2 rounded-xl bg-zinc-800 text-xs font-bold"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase flex items-center gap-2"
            >
              <Save size={14} /> SAVE SERVICE
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start sm:items-center gap-5">
              <span className="font-mono text-blue-400 font-bold">{srv.number}</span>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-syne font-bold text-lg text-white">{srv.title}</h4>
                  {!srv.published && (
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px] font-mono">
                      HIDDEN
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 font-light max-w-xl">{srv.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setEditingService(srv)}
                className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white"
                title="Edit Service"
              >
                <Edit size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(srv.id, srv.title)}
                className="p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300"
                title="Delete Service"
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
