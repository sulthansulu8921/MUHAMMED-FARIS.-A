'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { CreativeTool } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Edit, Trash2, Save, CheckCircle2, Film } from 'lucide-react';

const ICON_OPTIONS = ['Film', 'Sparkles', 'Palette', 'Image', 'PenTool', 'Volume2'];

export default function AdminToolsPage() {
  const [tools, setTools] = useState<CreativeTool[]>([]);
  const [editingTool, setEditingTool] = useState<Partial<CreativeTool> | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTools = async () => {
    const res = await adminFetch<CreativeTool[]>('/api/tools');
    if (res.ok && Array.isArray(res.data)) {
      setTools(res.data);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTool || !editingTool.name?.trim()) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const url = editingTool.id ? `/api/tools/${editingTool.id}` : '/api/tools';
      const method = editingTool.id ? 'PUT' : 'POST';

      const res = await adminFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTool),
      });

      if (!res.ok) {
        setErrorMsg(res.errorMessage || 'Failed to save tool');
        return;
      }

      setEditingTool(null);
      await fetchTools();
      showToast(editingTool.id ? 'Tool updated!' : 'Tool added!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete tool "${name}"?`)) return;
    setErrorMsg('');
    const res = await adminFetch(`/api/tools/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await fetchTools();
      showToast('Tool deleted');
    } else {
      setErrorMsg(res.errorMessage || 'Failed to delete tool');
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            CREATIVE SUITE CMS
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            CREATIVE TOOLS
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingTool({
              name: '',
              category: 'Video Editing',
              logoUrl: '',
              iconName: 'Film',
              sortOrder: tools.length + 1,
              published: true,
            })
          }
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus size={16} /> ADD TOOL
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

      {editingTool && (
        <form onSubmit={handleSave} className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 space-y-5">
          <h3 className="font-syne font-bold text-lg text-white">
            {editingTool.id ? 'EDIT CREATIVE TOOL' : 'ADD CREATIVE TOOL'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Tool Name (e.g. After Effects)"
              value={editingTool.name || ''}
              onChange={(e) => setEditingTool({ ...editingTool, name: e.target.value })}
              className="md:col-span-2 px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white font-syne text-sm"
            />
            <input
              type="text"
              placeholder="Category (e.g. VFX & Motion)"
              value={editingTool.category || ''}
              onChange={(e) => setEditingTool({ ...editingTool, category: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            />
            <select
              value={editingTool.iconName || 'Film'}
              onChange={(e) => setEditingTool({ ...editingTool, iconName: e.target.value })}
              className="px-4 py-3 rounded-xl bg-black border border-zinc-800 text-white text-xs font-mono"
            >
              {ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  Fallback Icon: {icon}
                </option>
              ))}
            </select>
          </div>

          <MediaUploader
            label="TOOL ICON / LOGO IMAGE"
            value={editingTool.logoUrl || ''}
            onChange={(url) => setEditingTool({ ...editingTool, logoUrl: url })}
            accept="image/*"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-xs font-mono text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingTool.published ?? true}
                  onChange={(e) => setEditingTool({ ...editingTool, published: e.target.checked })}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>PUBLISHED</span>
              </label>

              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <span>ORDER:</span>
                <input
                  type="number"
                  value={editingTool.sortOrder ?? 1}
                  onChange={(e) =>
                    setEditingTool({ ...editingTool, sortOrder: Number(e.target.value) || 1 })
                  }
                  className="w-20 px-3 py-1.5 rounded-lg bg-black border border-zinc-800 text-white"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditingTool(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-xs font-bold"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase flex items-center gap-2"
              >
                <Save size={14} /> SAVE TOOL
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative w-12 h-12 rounded-xl bg-black border border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                {tool.logoUrl ? (
                  <Image
                    src={tool.logoUrl}
                    alt={tool.name}
                    fill
                    className="object-contain p-1 bg-white rounded-xl"
                    sizes="48px"
                  />
                ) : (
                  <Film size={18} className="text-blue-400" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-syne font-bold text-base text-white truncate">{tool.name}</h4>
                  {!tool.published && (
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[9px] font-mono">
                      HIDDEN
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase block truncate">
                  {tool.category}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditingTool(tool)}
                className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                title="Edit Tool"
              >
                <Edit size={14} />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(tool.id, tool.name)}
                className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300"
                title="Delete Tool"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
