'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUp, Instagram, Youtube, Facebook, Linkedin, ExternalLink } from 'lucide-react';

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

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-zinc-500">
          <div className="text-center sm:text-left">
            © {currentYear} {profile?.name || 'MUHAMMED FARIS. A'} — ALL RIGHTS RESERVED
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-white transition-colors group"
          >
            <span>BACK TO TOP</span>
            <div className="p-2 rounded-full bg-zinc-900 border border-zinc-800 group-hover:border-blue-500 transition-colors">
              <ArrowUp size={12} />
            </div>
          </button>
        </div>
      </div>
    </footer>
  );
}
