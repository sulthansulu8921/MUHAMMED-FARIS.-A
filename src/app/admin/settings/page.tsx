'use client';

import React, { useState, useEffect } from 'react';
import MediaUploader from '@/components/admin/MediaUploader';
import { ProfileInfo, SiteSettings } from '@/lib/types';
import { adminFetch } from '@/lib/admin-fetch';
import { Save, CheckCircle2, Plus, Trash2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        setProfile(data.profile);
        setSettings(data.settings);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !settings) return;
    setLoading(true);
    setError('');

    try {
      const res = await adminFetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, settings }),
      });

      if (res.ok) {
        setSavedAt(new Date().toLocaleTimeString());
        setTimeout(() => setSavedAt(null), 5000);
      } else {
        setError(res.errorMessage || 'Failed to save settings');
      }
    } catch {
      setError('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  if (!profile || !settings) {
    return <div className="p-12 text-center text-zinc-500 font-mono">LOADING SITE SETTINGS...</div>;
  }

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="border-b border-zinc-800 pb-6">
        <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
          CMS SYSTEM CONFIGURATION
        </span>
        <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
          SITE & PROFILE SETTINGS
        </h1>
      </div>

      {savedAt && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={16} /> SETTINGS UPDATED & LIVE SITE REFRESHED AT {savedAt}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-10">
        {/* Profile Section */}
        <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase border-b border-zinc-800 pb-3">
            01 — ARTIST PROFILE INFORMATION
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                ARTIST NAME
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white font-syne font-bold text-sm"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                PROFESSIONAL TITLE
              </label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                PHONE NUMBER
              </label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                EMAIL ADDRESS
              </label>
              <input
                type="text"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                LOCATION
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              BIOGRAPHY
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>

          <MediaUploader
            label="PROFILE PORTRAIT IMAGE"
            value={profile.profileImage}
            onChange={(url) => setProfile({ ...profile, profileImage: url })}
            accept="image/*"
          />

          {/* Portfolio Stats */}
          <div className="space-y-3 pt-4 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                HIGHLIGHT STATS ({profile.stats?.length || 0})
              </span>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    stats: [...(profile.stats || []), { label: 'NEW STAT', value: '10+' }],
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-white flex items-center gap-1"
              >
                <Plus size={12} /> ADD STAT
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(profile.stats || []).map((stat, idx) => (
                <div key={idx} className="flex items-center gap-2 p-3 rounded-xl bg-black/60 border border-zinc-800">
                  <input
                    type="text"
                    placeholder="120+"
                    value={stat.value}
                    onChange={(e) => {
                      const next = [...profile.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setProfile({ ...profile, stats: next });
                    }}
                    className="w-24 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-syne font-bold text-sm"
                  />
                  <input
                    type="text"
                    placeholder="PROJECTS DELIVERED"
                    value={stat.label}
                    onChange={(e) => {
                      const next = [...profile.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setProfile({ ...profile, stats: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        stats: profile.stats.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hero & Contact Copy Section */}
        <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase border-b border-zinc-800 pb-3">
            02 — HOMEPAGE HERO, INTRO & CONTACT COPY
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                HERO BADGE NAME
              </label>
              <input
                type="text"
                value={settings.heroHeading}
                onChange={(e) => setSettings({ ...settings, heroHeading: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                HERO ROLES SUBHEADING
              </label>
              <input
                type="text"
                value={settings.heroSubheading}
                onChange={(e) => setSettings({ ...settings, heroSubheading: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              HERO MAIN HEADLINE
            </label>
            <input
              type="text"
              value={settings.heroStatement}
              onChange={(e) => setSettings({ ...settings, heroStatement: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white font-syne font-bold text-sm"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              HERO SECONDARY TEXT
            </label>
            <textarea
              rows={2}
              value={settings.heroSecondaryText}
              onChange={(e) => setSettings({ ...settings, heroSecondaryText: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                INTRO SECTION HEADING
              </label>
              <input
                type="text"
                value={settings.introHeading || 'I TURN IDEAS INTO VISUAL EXPERIENCES.'}
                onChange={(e) => setSettings({ ...settings, introHeading: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                CONTACT SECTION HEADING
              </label>
              <input
                type="text"
                value={settings.contactHeading}
                onChange={(e) => setSettings({ ...settings, contactHeading: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              INTRO PARAGRAPH
            </label>
            <textarea
              rows={3}
              value={
                settings.introText ||
                'I am Muhammed Faris, a VFX artist, graphic designer, videographer and video editor based in Palakkad, Kerala. I enjoy creating visuals that combine storytelling, design, motion and technology.'
              }
              onChange={(e) => setSettings({ ...settings, introText: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              CONTACT SUBHEADING
            </label>
            <input
              type="text"
              value={settings.contactSubheading}
              onChange={(e) => setSettings({ ...settings, contactSubheading: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>
        </div>

        {/* Social Links Section */}
        <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase border-b border-zinc-800 pb-3">
            03 — SOCIAL MEDIA LINKS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(['instagram', 'youtube', 'behance', 'linkedin', 'facebook'] as const).map((platform) => (
              <div key={platform} className="flex flex-col gap-2">
                <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                  {platform}
                </label>
                <input
                  type="text"
                  value={profile.socialLinks?.[platform] || ''}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      socialLinks: { ...profile.socialLinks, [platform]: e.target.value },
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono"
                />
              </div>
            ))}
          </div>
        </div>

        {/* SEO Section */}
        <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
          <h3 className="font-syne font-bold text-xl text-white uppercase border-b border-zinc-800 pb-3">
            04 — SEO & META DATA
          </h3>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              HOMEPAGE SEO TITLE
            </label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              SEO META DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={settings.seoDescription}
              onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-extrabold text-xs tracking-widest uppercase transition-all shadow-lg shadow-blue-950/50 flex items-center justify-center gap-2"
        >
          <Save size={16} /> {loading ? 'SAVING SETTINGS...' : 'SAVE ALL SITE & PROFILE SETTINGS'}
        </button>
      </form>
    </div>
  );
}
