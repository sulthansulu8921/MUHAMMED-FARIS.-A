'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { Showreel } from '@/lib/types';
import { Save, Film, CheckCircle2 } from 'lucide-react';

export default function AdminShowreelPage() {
  const [showreel, setShowreel] = useState<Showreel | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/showreel')
      .then((res) => res.json())
      .then((data) => setShowreel(data));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showreel) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/showreel', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(showreel),
      });

      if (res.status === 401) {
        window.location.assign('/admin/login');
        return;
      }

      if (res.ok) {
        setSavedAt(new Date().toLocaleTimeString());
        setTimeout(() => setSavedAt(null), 5000);
      } else {
        const data = await res.json();
        setErrorMsg(data.message || 'Failed to update showreel');
      }
    } catch {
      setErrorMsg('Failed to update showreel');
    } finally {
      setLoading(false);
    }
  };

  if (!showreel) {
    return <div className="p-12 text-center text-zinc-500 font-mono">LOADING SHOWREEL DATA...</div>;
  }

  return (
    <div className="p-8 md:p-12 max-w-4xl w-full mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
          CMS SHOWREEL CONTROLLER
        </span>
        <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
          SHOWREEL MANAGEMENT
        </h1>
      </div>

      {savedAt && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={16} /> SHOWREEL UPDATED & LIVE SITE REFRESHED AT {savedAt}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
            SHOWREEL TITLE
          </label>
          <input
            type="text"
            required
            value={showreel.title}
            onChange={(e) => setShowreel({ ...showreel, title: e.target.value })}
            className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white font-syne font-bold text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <MediaUploader
            label="SHOWREEL VIDEO (MP4 / MOV / YOUTUBE / VIMEO)"
            value={showreel.videoUrl}
            onChange={(url) => setShowreel({ ...showreel, videoUrl: url })}
            isVideo
          />

          <MediaUploader
            label="SHOWREEL POSTER IMAGE"
            value={showreel.posterUrl}
            onChange={(url) => setShowreel({ ...showreel, posterUrl: url })}
            accept="image/*"
          />
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm text-white uppercase">SHOWREEL HOMEPAGE VISIBILITY</h4>
            <p className="text-xs text-zinc-400 font-mono">Enable or disable the showreel section on the live website.</p>
          </div>
          <input
            type="checkbox"
            checked={showreel.active}
            onChange={(e) => setShowreel({ ...showreel, active: e.target.checked })}
            className="w-6 h-6 accent-blue-600 rounded cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-widest uppercase transition-all shadow-lg shadow-blue-950/50 flex items-center justify-center gap-2"
        >
          <Save size={16} /> SAVE SHOWREEL SETTINGS
        </button>
      </form>
    </div>
  );
}
