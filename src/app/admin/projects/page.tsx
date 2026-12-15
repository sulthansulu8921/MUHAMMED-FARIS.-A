'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Project } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Plus, Edit, Trash2, Eye, Star, Search } from 'lucide-react';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleToggle = async (project: Project, field: 'published' | 'featured') => {
    const res = await adminFetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: !project[field] }),
    });
    if (res.ok) {
      fetchProjects();
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete project "${title}"?`)) return;
    const res = await adminFetch(`/api/projects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchProjects();
    }
  };

  const categories = ['ALL', ...Array.from(new Set(projects.map((p) => p.category)))];

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.client || '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            CMS PORTFOLIO MANAGER
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            PROJECT MANAGEMENT ({projects.length})
          </h1>
        </div>

        <Link
          href="/admin/projects/new"
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-blue-950/50 transition-colors self-start md:self-auto"
        >
          <Plus size={16} /> CREATE PROJECT
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search projects or clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-2 rounded-xl text-[10px] font-mono uppercase transition-all ${
                categoryFilter === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500">LOADING PROJECTS...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
          NO PROJECTS MATCH YOUR FILTER.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="group rounded-2xl bg-zinc-900/60 border border-zinc-800 overflow-hidden flex flex-col justify-between hover:border-zinc-700 transition-colors"
            >
              <div>
                <div className="relative w-full aspect-[16/10] bg-black flex items-center justify-center">
                  {project.thumbnail ? (
                    <Image src={project.thumbnail} alt={project.title} fill className="object-cover" />
                  ) : (
                    <span className="text-[10px] font-mono text-zinc-600">NO THUMBNAIL</span>
                  )}
                  <div className="absolute top-3 left-3 z-10 flex gap-2">
                    <span className="px-2.5 py-1 rounded bg-black/80 border border-zinc-700 text-[10px] font-mono text-zinc-300 uppercase">
                      {project.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggle(project, 'featured')}
                      title="Toggle Featured on Homepage"
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-colors ${
                        project.featured
                          ? 'bg-blue-600 text-white'
                          : 'bg-black/70 text-zinc-400 border border-zinc-700 hover:text-white'
                      }`}
                    >
                      <Star size={10} fill={project.featured ? 'white' : 'none'} />
                      {project.featured ? 'FEATURED' : 'STANDARD'}
                    </button>
                  </div>

                  <div className="absolute top-3 right-3 z-10">
                    <button
                      type="button"
                      onClick={() => handleToggle(project, 'published')}
                      title="Toggle Published Status"
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold transition-colors ${
                        project.published
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      {project.published ? 'PUBLISHED' : 'DRAFT'}
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <span className="text-[10px] font-mono text-zinc-500 block mb-1">
                    YEAR {project.year} • {project.client || 'NO CLIENT'}
                  </span>
                  <h3 className="font-syne font-bold text-lg text-white mb-2 leading-tight">
                    {project.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">{project.description}</p>
                </div>
              </div>

              <div className="p-4 border-t border-zinc-800/80 bg-black/40 flex items-center justify-between text-xs font-mono">
                <Link
                  href={`/work/${project.slug}`}
                  target="_blank"
                  className="text-zinc-500 hover:text-white flex items-center gap-1"
                >
                  <Eye size={12} /> PREVIEW
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(project.id, project.title)}
                    className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800/80 text-rose-300 transition-colors"
                    title="Delete Project"
                  >
                    <Trash2 size={13} />
                  </button>
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="px-4 py-1.5 rounded-lg bg-blue-600/90 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Edit size={12} /> EDIT
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
