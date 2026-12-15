'use client';

import React, { useEffect, useState, useRef } from 'react';
import { adminFetch } from '@/lib/admin-fetch';
import {
  Database,
  ShieldCheck,
  Download,
  Upload,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  KeyRound,
  Server,
} from 'lucide-react';

interface EnvConfigPayload {
  adminEmail: string;
  hasCustomDbCredentials: boolean;
  credentialsUpdatedAt: string | null;
  lastSavedAt: string | null;
  storage: {
    mode: 'supabase' | 'local' | 'ephemeral';
    supabaseConfigured: boolean;
    supabaseReachable: boolean;
    localDiskWritable: boolean;
  };
  envFileWritable: boolean;
  env: {
    NEXT_PUBLIC_SITE_URL: string;
    NEXT_PUBLIC_SUPABASE_URL: string;
    hasServiceRoleKey: boolean;
    hasAnonKey: boolean;
    hasSessionSecret: boolean;
  };
}

const SUPABASE_SQL = `CREATE TABLE IF NOT EXISTS cms_store (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-media', 'portfolio-media', true)
ON CONFLICT (id) DO NOTHING;`;

export default function AdminSetupPage() {
  const [config, setConfig] = useState<EnvConfigPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Editable Env & Auth fields
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseServiceKey, setSupabaseServiceKey] = useState('');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
  const [sessionSecret, setSessionSecret] = useState('');

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await adminFetch<EnvConfigPayload>('/api/env-config');
      if (res.ok && res.data) {
        setConfig(res.data);
        setAdminEmail(res.data.adminEmail || 'Mhdfari015@gmail.com');
        setSiteUrl(res.data.env.NEXT_PUBLIC_SITE_URL || 'https://muhammed-faris-a.vercel.app');
        setSupabaseUrl(res.data.env.NEXT_PUBLIC_SUPABASE_URL || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSaveEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const res = await adminFetch<{
        success: boolean;
        message: string;
        lastSavedAt?: string;
      }>('/api/env-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail: adminPassword ? adminEmail : undefined,
          adminPassword: adminPassword || undefined,
          env: {
            NEXT_PUBLIC_SITE_URL: siteUrl,
            NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
            SUPABASE_SERVICE_ROLE_KEY: supabaseServiceKey,
            NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
            ADMIN_SESSION_SECRET: sessionSecret,
          },
        }),
      });

      if (res.ok && res.data?.success) {
        setAdminPassword('');
        setSupabaseServiceKey('');
        setSupabaseAnonKey('');
        setSessionSecret('');
        setStatusMsg(
          `${res.data.message} (Saved at ${new Date(
            res.data.lastSavedAt || Date.now()
          ).toLocaleTimeString()})`
        );
        await loadConfig();
      } else {
        setErrorMsg(res.errorMessage || 'Failed to save configuration');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestSupabase = async () => {
    setTesting(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await adminFetch<{ success: boolean; message: string }>('/api/env-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: supabaseUrl,
          key: supabaseServiceKey || supabaseAnonKey,
        }),
      });
      if (res.ok && res.data?.success) {
        setStatusMsg(res.data.message);
      } else {
        setErrorMsg(res.errorMessage || res.data?.message || 'Supabase test failed');
      }
    } finally {
      setTesting(false);
    }
  };

  const copySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const copyEnvSnippet = () => {
    const lines = [
      `NEXT_PUBLIC_SITE_URL=${siteUrl || 'https://muhammed-faris-a.vercel.app'}`,
      `NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl || 'https://your-project.supabase.co'}`,
      `SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey || 'your-service-role-key'}`,
      `NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey || 'your-anon-key'}`,
      `ADMIN_EMAIL=${adminEmail || 'Mhdfari015@gmail.com'}`,
      `ADMIN_PASSWORD=${adminPassword || 'your-strong-password'}`,
      `ADMIN_SESSION_SECRET=${sessionSecret || 'change-this-to-a-long-random-secret'}`,
    ].join('\n');
    navigator.clipboard.writeText(lines);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMsg('');

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await adminFetch<{ success: boolean; message: string }>('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      if (res.ok && res.data?.success) {
        setStatusMsg(`Backup JSON restored at ${new Date().toLocaleTimeString()}!`);
        loadConfig();
      } else {
        setErrorMsg(res.errorMessage || 'Restore failed');
      }
    } catch {
      setErrorMsg('Invalid JSON backup file');
    } finally {
      e.target.value = '';
    }
  };

  const modeLabel =
    config?.storage.mode === 'supabase'
      ? 'SUPABASE CLOUD (PERSISTENT)'
      : config?.storage.mode === 'local'
      ? 'LOCAL DISK JSON (PERSISTENT)'
      : 'EPHEMERAL SERVERLESS (/tmp)';

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            SYSTEM CONFIGURATION & ENVIRONMENT
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            CMS SETUP & ENV CONFIG
          </h1>
          {config?.lastSavedAt && (
            <p className="text-xs font-mono text-zinc-400 flex items-center gap-1.5 mt-2">
              <Clock size={12} className="text-blue-400" />
              Last CMS save: {new Date(config.lastSavedAt).toLocaleString()}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={loadConfig}
          className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-mono text-zinc-200 flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> REFRESH STATUS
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

      {/* System Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-400 uppercase">DATABASE & STORAGE MODE</span>
            <Database size={18} className="text-blue-400" />
          </div>

          <div className="flex items-center gap-2">
            {config?.storage.mode === 'ephemeral' ? (
              <AlertTriangle size={18} className="text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            )}
            <span className="font-syne font-bold text-xl text-white">{modeLabel}</span>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            {config?.storage.mode === 'supabase'
              ? 'All CMS edits, inquiries, and uploads are persisted permanently in Supabase.'
              : config?.storage.mode === 'local'
              ? 'All CMS edits save directly to src/data/db.json and .env.local on local disk.'
              : 'Running on read-only serverless hosting without Supabase configured. Configure Supabase below for permanent cloud persistence.'}
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-400 uppercase">ENVIRONMENT & AUTH STATUS</span>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            <div className="flex items-center justify-between text-zinc-300">
              <span>ADMIN EMAIL</span>
              <span className="text-blue-300">{config?.adminEmail}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>SUPABASE_SERVICE_ROLE_KEY</span>
              <span className={config?.env.hasServiceRoleKey ? 'text-emerald-400' : 'text-zinc-500'}>
                {config?.env.hasServiceRoleKey ? 'CONFIGURED' : 'NOT SET'}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>ADMIN_SESSION_SECRET</span>
              <span className={config?.env.hasSessionSecret ? 'text-emerald-400' : 'text-amber-400'}>
                {config?.env.hasSessionSecret ? 'CUSTOM ENV' : 'DEFAULT FALLBACK'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Environment & Credentials Form */}
      <form onSubmit={handleSaveEnv} className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <h2 className="font-syne font-bold text-2xl text-white uppercase flex items-center gap-2">
              <Server size={20} className="text-blue-400" /> ENVIRONMENT & ADMIN CREDENTIALS
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Update admin login credentials, site URL, and Supabase keys directly inside the CMS.
            </p>
          </div>

          <button
            type="button"
            onClick={copyEnvSnippet}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-blue-600 text-xs font-mono text-white flex items-center gap-2 self-start sm:self-auto transition-colors"
          >
            {copiedEnv ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            {copiedEnv ? 'COPIED .ENV' : 'COPY .ENV FOR VERCEL'}
          </button>
        </div>

        {/* Admin Credentials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase flex items-center gap-1.5">
              <KeyRound size={12} className="text-blue-400" /> ADMIN LOGIN EMAIL
            </label>
            <input
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Mhdfari015@gmail.com"
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              NEW ADMIN PASSWORD (LEAVE BLANK TO KEEP CURRENT)
            </label>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter new password..."
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Site URL & Supabase */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-zinc-800/80">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              NEXT_PUBLIC_SITE_URL (FOR WHATSAPP / OG LINKS)
            </label>
            <input
              type="url"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="https://muhammed-faris-a.vercel.app"
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              NEXT_PUBLIC_SUPABASE_URL
            </label>
            <input
              type="url"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              SUPABASE_SERVICE_ROLE_KEY {config?.env.hasServiceRoleKey ? '(SET)' : ''}
            </label>
            <input
              type="password"
              value={supabaseServiceKey}
              onChange={(e) => setSupabaseServiceKey(e.target.value)}
              placeholder="Enter to set or rotate key..."
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              NEXT_PUBLIC_SUPABASE_ANON_KEY {config?.env.hasAnonKey ? '(SET)' : ''}
            </label>
            <input
              type="password"
              value={supabaseAnonKey}
              onChange={(e) => setSupabaseAnonKey(e.target.value)}
              placeholder="Enter to set or rotate anon key..."
              className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            ADMIN_SESSION_SECRET {config?.env.hasSessionSecret ? '(SET)' : ''}
          </label>
          <input
            type="password"
            value={sessionSecret}
            onChange={(e) => setSessionSecret(e.target.value)}
            placeholder="Long random string for signing admin cookies..."
            className="px-4 py-3 rounded-xl bg-black/60 border border-zinc-800 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider"
          >
            {saving ? 'SAVING...' : 'SAVE ENVIRONMENT & CREDENTIALS'}
          </button>

          <button
            type="button"
            disabled={testing}
            onClick={handleTestSupabase}
            className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider"
          >
            {testing ? 'TESTING...' : 'TEST SUPABASE CONNECTION'}
          </button>
        </div>
      </form>

      {/* Backup & Restore */}
      <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h2 className="font-syne font-bold text-2xl text-white uppercase">
          BACKUP & RESTORE PORTFOLIO DATA
        </h2>
        <p className="text-xs text-zinc-400">
          Download a complete JSON snapshot of your projects, services, gallery, tools, settings, and inquiries, or restore from a saved backup.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="/api/backup"
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Download size={16} /> EXPORT BACKUP JSON
          </a>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleRestore}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2"
          >
            <Upload size={16} /> RESTORE FROM JSON
          </button>
        </div>
      </div>

      {/* Supabase Cloud Setup SQL */}
      <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-syne font-bold text-2xl text-white uppercase">
              SUPABASE CLOUD SQL SETUP
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Run this SQL once in Supabase SQL Editor to enable permanent cloud saves on Vercel.
            </p>
          </div>

          <button
            type="button"
            onClick={copySql}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-blue-600 text-xs font-mono text-white flex items-center gap-2 self-start sm:self-auto transition-colors"
          >
            {copiedSql ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            {copiedSql ? 'COPIED SQL' : 'COPY SQL'}
          </button>
        </div>

        <pre className="p-4 rounded-2xl bg-black border border-zinc-800 text-xs font-mono text-blue-300 overflow-x-auto">
          {SUPABASE_SQL}
        </pre>
      </div>
    </div>
  );
}
