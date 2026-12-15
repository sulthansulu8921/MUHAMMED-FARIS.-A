'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import MediaUploader from '@/components/admin/MediaUploader';
import { Project } from '@/lib/types';
import { parseVideoLink } from '@/lib/media-links';
import { Save, Trash2, ArrowLeft, Plus, X } from 'lucide-react';
import Link from 'next/link';

interface ProjectFormProps {
  initialData?: Project | null;
}

export default function ProjectForm({ initialData }: ProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [softwareText, setSoftwareText] = useState(
    (initialData?.software || ['Adobe Premiere Pro', 'After Effects']).join(', ')
  );
  const [tagsText, setTagsText] = useState((initialData?.tags || ['VFX', 'Editing']).join(', '));
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const [formData, setFormData] = useState<Partial<Project>>({
    id: initialData?.id || '',
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    category: initialData?.category || 'VFX',
    description: initialData?.description || '',
    year: initialData?.year || new Date().getFullYear().toString(),
    client: initialData?.client || '',
    role: initialData?.role || '',
    thumbnail: initialData?.thumbnail || '',
    videoUrl: initialData?.videoUrl || '',
    previewVideoUrl: initialData?.previewVideoUrl || '',
    gallery: initialData?.gallery || [],
    featured: initialData?.featured ?? false,
    published: initialData?.published ?? true,
    sortOrder: initialData?.sortOrder ?? 1,
    creativeProcess: initialData?.creativeProcess || {
      concept: '',
      editing: '',
      vfx: '',
      outcome: '',
    },
  });

  const categories = [
    'VFX',
    'VIDEO EDITING',
    'GRAPHIC DESIGN',
    'VIDEOGRAPHY',
    'MOTION GRAPHICS',
    'COMMERCIAL',
    'SOCIAL MEDIA',
    'CINEMATIC',
  ];

  const handleSave = async (publishedState: boolean) => {
    if (!formData.title?.trim()) {
      setError('Project title is required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        published: publishedState,
        software: softwareText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const url = initialData?.id ? `/api/projects/${initialData.id}` : '/api/projects';
      const method = initialData?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/admin/projects');
        router.refresh();
      } else {
        setError(data.message || 'Failed to save project');
      }
    } catch {
      setError('Error saving project');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id || !confirm('Are you sure you want to delete this project?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${initialData.id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/admin/projects');
        router.refresh();
      } else {
        setError('Failed to delete project');
      }
    } catch {
      setError('Failed to delete project');
    } finally {
      setLoading(false);
    }
  };

  const addGalleryFrame = (url: string) => {
    const clean = url.trim();
    if (!clean) return;
    setFormData((prev) => ({
      ...prev,
      gallery: [...(prev.gallery || []), clean],
    }));
    setNewGalleryUrl('');
  };

  const removeGalleryFrame = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/projects"
            className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <span className="text-xs font-mono text-blue-500 uppercase tracking-widest block">
              {initialData ? 'EDIT PROJECT' : 'CREATE NEW PROJECT'}
            </span>
            <h1 className="font-syne font-black text-2xl md:text-4xl text-white uppercase">
              {formData.title || 'Untitled Project'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {initialData?.id && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="p-3 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold transition-colors"
              title="Delete Project"
            >
              <Trash2 size={16} />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs font-bold uppercase transition-colors"
          >
            SAVE DRAFT
          </button>

          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-blue-950/50 transition-colors"
          >
            <Save size={16} /> PUBLISH PROJECT
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 space-y-6">
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
              PROJECT TITLE *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. CYBERPUNK VFX SHORT FILM"
              className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 font-syne font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                URL SLUG (AUTO IF EMPTY)
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="cyberpunk-vfx-short-film"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                SORT ORDER
              </label>
              <input
                type="number"
                value={formData.sortOrder ?? 1}
                onChange={(e) => setFormData({ ...formData, sortOrder: Number(e.target.value) || 1 })}
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                CATEGORY *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500 appearance-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-zinc-900 text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                YEAR *
              </label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                placeholder="2026"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                CLIENT / STUDIO
              </label>
              <input
                type="text"
                value={formData.client}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                placeholder="Starlight Studios"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                YOUR ROLE
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="Lead VFX Artist & Editor"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
              PROJECT DESCRIPTION *
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed project summary..."
              className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                SOFTWARE / TOOLS (COMMA SEPARATED)
              </label>
              <input
                type="text"
                value={softwareText}
                onChange={(e) => setSoftwareText(e.target.value)}
                placeholder="After Effects, Premiere Pro, DaVinci Resolve"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                TAGS (COMMA SEPARATED)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="VFX, Compositing, 3D"
                className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>
          </div>

          {/* Creative Process Breakdown */}
          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-4">
            <h3 className="font-syne font-bold text-sm text-white uppercase">
              CREATIVE PROCESS BREAKDOWN
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <textarea
                rows={2}
                placeholder="01 Concept & Direction..."
                value={formData.creativeProcess?.concept || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    creativeProcess: { ...formData.creativeProcess, concept: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs text-white"
              />
              <textarea
                rows={2}
                placeholder="02 Editing & Pacing..."
                value={formData.creativeProcess?.editing || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    creativeProcess: { ...formData.creativeProcess, editing: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs text-white"
              />
              <textarea
                rows={2}
                placeholder="03 VFX & Compositing..."
                value={formData.creativeProcess?.vfx || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    creativeProcess: { ...formData.creativeProcess, vfx: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs text-white"
              />
              <textarea
                rows={2}
                placeholder="04 Final Outcome..."
                value={formData.creativeProcess?.outcome || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    creativeProcess: { ...formData.creativeProcess, outcome: e.target.value },
                  })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-5 space-y-6">
          <MediaUploader
            label="PROJECT THUMBNAIL IMAGE *"
            value={formData.thumbnail || ''}
            onChange={(url) => setFormData({ ...formData, thumbnail: url })}
          />

          <MediaUploader
            label="MAIN PROJECT VIDEO (INSTAGRAM / YOUTUBE / VIMEO / MP4)"
            value={formData.videoUrl || ''}
            onChange={(url) => {
              const parsed = parseVideoLink(url);
              setFormData((prev) => ({
                ...prev,
                videoUrl: url,
                thumbnail: prev.thumbnail || parsed.thumbnailUrl || '',
              }));
            }}
            isVideo
          />

          <MediaUploader
            label="SHORT HOVER PREVIEW VIDEO (OPTIONAL)"
            value={formData.previewVideoUrl || ''}
            onChange={(url) => setFormData({ ...formData, previewVideoUrl: url })}
            isVideo
          />

          {/* Gallery Stills */}
          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <span className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase block">
              STILLS & GALLERY FRAMES ({(formData.gallery || []).length})
            </span>

            <div className="flex gap-2">
              <input
                type="text"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Paste still image URL..."
                className="flex-1 px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs font-mono text-white"
              />
              <button
                type="button"
                onClick={() => addGalleryFrame(newGalleryUrl)}
                className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1"
              >
                <Plus size={14} /> ADD
              </button>
            </div>

            <MediaUploader
              label="OR UPLOAD GALLERY FRAME"
              value=""
              onChange={(url) => {
                if (url) addGalleryFrame(url);
              }}
              accept="image/*"
            />

            {(formData.gallery || []).length > 0 && (
              <div className="space-y-2 pt-2">
                {(formData.gallery || []).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/60 border border-zinc-800 text-xs font-mono text-zinc-300"
                  >
                    <span className="truncate">{imgUrl}</span>
                    <button
                      type="button"
                      onClick={() => removeGalleryFrame(idx)}
                      className="text-rose-400 hover:text-rose-300 shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-white uppercase">FEATURE ON HOMEPAGE</span>
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-white uppercase">PUBLISHED ON LIVE SITE</span>
              <input
                type="checkbox"
                checked={formData.published}
                onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
