'use client';

import React, { useState, useEffect } from 'react';
import { Inquiry } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Mail, Phone, Calendar, Trash2, Search } from 'lucide-react';

const STATUS_FILTERS: Array<'ALL' | Inquiry['status']> = [
  'ALL',
  'NEW',
  'CONTACTED',
  'IN PROGRESS',
  'COMPLETED',
  'CLOSED',
];

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | Inquiry['status']>('ALL');
  const [search, setSearch] = useState('');

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<Inquiry[]>('/api/inquiries');
      if (res.ok && Array.isArray(res.data)) {
        setInquiries(res.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleStatusChange = async (id: string, status: Inquiry['status']) => {
    const res = await adminFetch(`/api/inquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      fetchInquiries();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this inquiry?')) return;
    const res = await adminFetch(`/api/inquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchInquiries();
    }
  };

  const statusColors: Record<Inquiry['status'], string> = {
    NEW: 'bg-rose-950 text-rose-300 border-rose-800',
    CONTACTED: 'bg-blue-950 text-blue-300 border-blue-800',
    'IN PROGRESS': 'bg-amber-950 text-amber-300 border-amber-800',
    COMPLETED: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    CLOSED: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  };

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'ALL' || inq.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      inq.name.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      inq.projectType.toLowerCase().includes(q) ||
      inq.message.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
          CLIENT CONTACT CMS
        </span>
        <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
          PROJECT INQUIRIES ({inquiries.length})
        </h1>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search inquiries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/60 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-[10px] font-mono uppercase transition-all ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500">LOADING INQUIRIES...</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-xs font-mono text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
          NO INQUIRIES MATCH YOUR FILTER.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-syne font-bold text-lg text-white">{inq.name}</span>
                  <span className="px-3 py-1 rounded-full bg-blue-950 border border-blue-800 text-[10px] font-mono text-blue-300 uppercase font-bold">
                    {inq.projectType}
                  </span>
                  {inq.budget && (
                    <span className="px-3 py-1 rounded-full bg-zinc-800 text-[10px] font-mono text-zinc-300">
                      BUDGET: {inq.budget}
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-300 font-light leading-relaxed max-w-3xl">
                  {inq.message}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
                  <a href={`mailto:${inq.email}`} className="hover:text-white flex items-center gap-1">
                    <Mail size={12} /> {inq.email}
                  </a>
                  {inq.phone && (
                    <a href={`tel:${inq.phone}`} className="hover:text-white flex items-center gap-1">
                      <Phone size={12} /> {inq.phone}
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar size={12} /> {new Date(inq.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-center">
                <select
                  value={inq.status}
                  onChange={(e) => handleStatusChange(inq.id, e.target.value as Inquiry['status'])}
                  className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border appearance-none cursor-pointer ${statusColors[inq.status]}`}
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="IN PROGRESS">IN PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleDelete(inq.id)}
                  className="p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 transition-colors"
                  title="Delete Inquiry"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
