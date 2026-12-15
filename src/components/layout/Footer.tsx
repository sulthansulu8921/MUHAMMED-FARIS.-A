'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUp,
  Instagram,
  Youtube,
  Facebook,
  Linkedin,
  ExternalLink,
  Phone,
  Code2,
  X,
  ArrowUpRight,
} from 'lucide-react';

interface FooterProps {
  profile?: {
    name: string;
    title: string;
    location: string;
    socialLinks: {
      instagram: string;
      youtube: string;
      behance: string;
      facebook: string;
      linkedin: string;
    };
  };
}

export default function Footer({ profile }: FooterProps) {
  const [devOpen, setDevOpen] = useState(false);

  useEffect(() => {
    if (!devOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDevOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [devOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#050505] border-t border-zinc-900 pt-16 sm:pt-20 pb-10 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(30,58,138,0.16), transparent 60%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-10 md:gap-12 pb-12 sm:pb-16 border-b border-zinc-900">
          <div className="sm:col-span-2 md:col-span-6 flex flex-col justify-between">
            <div>
              <Link href="/" className="inline-block mb-4">
                <span className="font-syne font-black text-4xl tracking-tighter text-white">
                  MF<span className="text-blue-500">.</span>
                </span>
              </Link>
              <h3 className="font-syne font-extrabold text-xl md:text-2xl text-white tracking-tight mb-2">
                {profile?.name || 'MUHAMMED FARIS. A'}
              </h3>
              <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase max-w-md">
                {profile?.title || 'VFX ARTIST · GRAPHIC DESIGNER · VIDEOGRAPHER · VIDEO EDITOR'}
              </p>
            </div>

            <p className="text-xs text-zinc-500 font-mono mt-6">
              Based in {profile?.location || 'Palakkad, Ellapully, Kerala 678622'}
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3 text-xs font-medium tracking-widest uppercase text-zinc-400">
            <span className="text-zinc-600 font-mono text-[10px] mb-2">NAVIGATION</span>
            <Link href="/" className="hover:text-white transition-colors">HOME</Link>
            <Link href="/#work" className="hover:text-white transition-colors">SELECTED WORK</Link>
            <Link href="/#services" className="hover:text-white transition-colors">SERVICES</Link>
            <Link href="/#about" className="hover:text-white transition-colors">ABOUT ME</Link>
            <Link href="/#contact" className="hover:text-white transition-colors">CONTACT</Link>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3 text-xs font-medium tracking-widest uppercase text-zinc-400">
            <span className="text-zinc-600 font-mono text-[10px] mb-2">CONNECT</span>
            <a
              href={profile?.socialLinks?.instagram || 'https://instagram.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              <Instagram size={14} /> INSTAGRAM
            </a>
            <a
              href={profile?.socialLinks?.youtube || 'https://youtube.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              <Youtube size={14} /> YOUTUBE
            </a>
            <a
              href={profile?.socialLinks?.behance || 'https://behance.net'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              <ExternalLink size={14} /> BEHANCE
            </a>
            <a
              href={profile?.socialLinks?.linkedin || 'https://linkedin.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              <Linkedin size={14} /> LINKEDIN
            </a>
            <a
              href={profile?.socialLinks?.facebook || 'https://facebook.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-400 transition-colors flex items-center gap-2"
            >
              <Facebook size={14} /> FACEBOOK
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-6 text-[11px] font-mono text-zinc-500">
          <div className="text-center lg:text-left">
            © {currentYear} {profile?.name || 'MUHAMMED FARIS. A'} — ALL RIGHTS RESERVED
          </div>

          <button
            type="button"
            onClick={() => setDevOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={devOpen}
            className="group flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2 rounded-2xl sm:rounded-full bg-zinc-900/75 border border-zinc-800/90 hover:border-blue-500/60 hover:bg-zinc-900 transition-all cursor-pointer text-center"
          >
            <Code2 size={12} className="text-blue-400 shrink-0" />
            <span className="text-[10px] tracking-[0.18em] text-zinc-400 group-hover:text-zinc-200 uppercase transition-colors">
              WEBSITE DESIGN &amp; DEVELOPMENT
            </span>
            <span className="text-zinc-700 hidden sm:inline">•</span>
            <span className="text-white font-bold tracking-wider group-hover:text-blue-400 transition-colors underline decoration-blue-500/40 underline-offset-4">
              © 2026 SULTHAN.DEV
            </span>
          </button>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-white transition-colors group shrink-0"
          >
            <span>BACK TO TOP</span>
            <div className="p-2 rounded-full bg-zinc-900 border border-zinc-800 group-hover:border-blue-500 transition-colors">
              <ArrowUp size={12} />
            </div>
          </button>
        </div>
      </div>

      {devOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SULTHAN.DEV Developer Info"
          onClick={() => setDevOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0D1017] border border-zinc-800 shadow-2xl p-6 sm:p-7 relative animate-modal-pop"
          >
            <button
              type="button"
              onClick={() => setDevOpen(false)}
              aria-label="Close developer card"
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-[10px] font-mono tracking-[0.2em] text-blue-400 uppercase mb-4">
              <Code2 size={12} />
              <span>WEBSITE DESIGN &amp; DEVELOPMENT</span>
            </div>

            <h3 className="font-syne font-black text-2xl sm:text-3xl tracking-tight text-white mb-2">
              SULTHAN<span className="text-blue-500">.DEV</span>
            </h3>

            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Custom website designing, interactive UI/UX architecture, portfolio experiences, and full-stack web development.
            </p>

            <div className="space-y-3">
              <a
                href="https://www.instagram.com/sulthxncodez/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-blue-500/60 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Instagram size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">
                      INSTAGRAM
                    </span>
                    <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                      @sulthxncodez
                    </span>
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-zinc-500 group-hover:text-blue-400 transition-colors" />
              </a>

              <a
                href="tel:+918921624007"
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-blue-500/60 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400">
                    <Phone size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block">
                      MOBILE NUMBER
                    </span>
                    <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                      8921624007
                    </span>
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-zinc-500 group-hover:text-blue-400 transition-colors" />
              </a>
            </div>

            <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
              <span>© 2026 SULTHAN.DEV</span>
              <span>WEB STUDIO</span>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
