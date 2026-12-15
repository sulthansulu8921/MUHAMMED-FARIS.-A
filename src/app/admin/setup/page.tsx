'use client';

import React, { useEffect, useState, useRef } from 'react';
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
} from 'lucide-react';

interface HealthPayload {
  status: string;
  timestamp: string;
  storage: {
    mode: 'supabase' | 'local' | 'ephemeral';
    supabaseConfigured: boolean;
    supabaseReachable: boolean;
    localDiskWritable: boolean;
  };
  auth: {
    customAdminEmailSet: boolean;
    customAdminPasswordSet: boolean;
    customSessionSecretSet: boolean;
  };
  counts: Record<string, number>;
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
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedSql, setCopiedSql] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        setHealth(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const copySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMsg('');

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg('Backup JSON restored successfully!');
        loadHealth();
      } else {
        setErrorMsg(data.message || 'Restore failed');
      }
    } catch {
      setErrorMsg('Invalid JSON backup file');
    } finally {
      e.target.value = '';
    }
  };

  const modeLabel =
    health?.storage.mode === 'supabase'
      ? 'SUPABASE CLOUD (PERSISTENT)'
      : health?.storage.mode === 'local'
      ? 'LOCAL DISK JSON (PERSISTENT)'
      : 'EPHEMERAL SERVERLESS (/tmp)';

  return (
    <div className="p-6 md:p-12 max-w-5xl w-full mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            SYSTEM DIAGNOSTICS & CLOUD SETUP
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            CMS SETUP & BACKUP
          </h1>
        </div>

        <button
          type="button"
          onClick={loadHealth}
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
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {errorMsg}
        </div>
      )}

      {/* System Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-400 uppercase">DATABASE & STORAGE</span>
            <Database size={18} className="text-blue-400" />
          </div>

          <div className="flex items-center gap-2">
            {health?.storage.mode === 'ephemeral' ? (
              <AlertTriangle size={18} className="text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            )}
            <span className="font-syne font-bold text-xl text-white">{modeLabel}</span>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed">
            {health?.storage.mode === 'supabase'
              ? 'All CMS edits, inquiries, and uploaded media are persisted permanently in Supabase Postgres & Storage.'
              : health?.storage.mode === 'local'
              ? 'All CMS edits and uploads are saved directly to src/data/db.json and public/uploads/ on disk.'
              : 'Running on read-only serverless hosting (e.g. Vercel) without Supabase configured. Add Supabase env vars below for permanent cloud saves.'}
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-400 uppercase">ADMIN SECURITY</span>
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-zinc-300">
              <span>ADMIN_EMAIL</span>
              <span className={health?.auth.customAdminEmailSet ? 'text-emerald-400' : 'text-zinc-400'}>
                {health?.auth.customAdminEmailSet ? 'CUSTOM ENV' : 'DEFAULT (Mhdfari015@gmail.com)'}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>ADMIN_PASSWORD</span>
              <span className={health?.auth.customAdminPasswordSet ? 'text-emerald-400' : 'text-amber-400'}>
                {health?.auth.customAdminPasswordSet ? 'CUSTOM ENV' : 'DEFAULT DEMO'}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>ADMIN_SESSION_SECRET</span>
              <span className={health?.auth.customSessionSecretSet ? 'text-emerald-400' : 'text-amber-400'}>
                {health?.auth.customSessionSecretSet ? 'CUSTOM ENV' : 'DEFAULT FALLBACK'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h2 className="font-syne font-bold text-2xl text-white uppercase">
          BACKUP & RESTORE PORTFOLIO DATA
        </h2>
        <p className="text-xs text-zinc-400">
          Download a complete JSON snapshot of your projects, services, gallery, settings, and inquiries, or restore from a saved backup.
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

      {/* Supabase Cloud Setup Guide (for Vercel) */}
      <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-syne font-bold text-2xl text-white uppercase">
              VERCEL + SUPABASE CLOUD PERSISTENCE SETUP
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Run this SQL once in Supabase SQL Editor, then add the environment variables in Vercel Project Settings.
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

        <div className="p-4 rounded-2xl bg-black/60 border border-zinc-800 space-y-2 text-xs font-mono text-zinc-300">
          <div className="text-zinc-500 uppercase text-[10px]">VERCEL ENVIRONMENT VARIABLES</div>
          <div>NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co</div>
          <div>SUPABASE_SERVICE_ROLE_KEY = your-service-role-key</div>
          <div>ADMIN_EMAIL = Mhdfari015@gmail.com</div>
          <div>ADMIN_PASSWORD = your-strong-password</div>
          <div>ADMIN_SESSION_SECRET = long-random-secret-string</div>
        </div>
      </div>
    </div>
  );
}
