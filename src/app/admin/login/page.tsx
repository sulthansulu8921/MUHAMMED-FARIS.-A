'use client';

import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const params = new URLSearchParams(window.location.search);
        const nextPath = params.get('next');
        const safeNext =
          nextPath && nextPath.startsWith('/admin') && !nextPath.startsWith('//')
            ? nextPath
            : '/admin';
        window.location.assign(safeNext);
      } else {
        setError(data.message || 'Invalid email or password');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(59,130,246,0.12), transparent 55%)',
        }}
      />

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8 flex flex-col items-center">
          <Link href="/" className="inline-block mb-3">
            <span className="font-syne font-black text-4xl tracking-tighter text-white">
              MF<span className="text-blue-500">.</span>
            </span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            <ShieldCheck size={12} className="text-blue-400" />
            <span>PORTFOLIO CMS ADMIN</span>
          </div>
        </div>

        <div className="p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 backdrop-blur-xl shadow-2xl">
          <h1 className="font-syne font-extrabold text-2xl text-white tracking-tight text-center mb-2">
            ADMINISTRATOR LOGIN
          </h1>
          <p className="text-xs font-mono text-zinc-400 text-center mb-8">
            MUHAMMED FARIS. A STUDIO CMS
          </p>

          {error && (
            <div role="alert" className="p-3 mb-6 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="admin-email" className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                ADMIN EMAIL
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Mhdfari015@gmail.com"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="admin-password" className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
                PASSWORD
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-11 pr-11 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-extrabold text-xs tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-blue-950/50 mt-2"
              data-cursor="BUTTON"
            >
              {loading ? (
                <span>AUTHENTICATING...</span>
              ) : (
                <>
                  <span>ACCESS CMS DASHBOARD</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-white transition-colors">
            ← RETURN TO PORTFOLIO SITE
          </Link>
        </div>
      </div>
    </div>
  );
}
