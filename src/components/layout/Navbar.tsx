'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const navLinks = [
  { name: 'HOME', href: '/' },
  { name: 'WORK', href: '/#work' },
  { name: 'SERVICES', href: '/#services' },
  { name: 'ABOUT', href: '/#about' },
  { name: 'GALLERY', href: '/#gallery' },
  { name: 'CONTACT', href: '/#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[50] transition-all duration-200 ${
          scrolled
            ? 'bg-[#050505]/90 backdrop-blur-md border-b border-zinc-900/80 py-3.5 shadow-xl'
            : 'bg-transparent py-4 sm:py-5 md:py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-4">
          <Link href="/" className="group flex items-center gap-1 shrink-0">
            <span className="font-syne font-black text-2xl md:text-3xl tracking-tighter text-white group-hover:text-blue-400 transition-colors">
              MF<span className="text-blue-500">.</span>
            </span>
          </Link>

          {/* Tablet & Laptop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-8 text-[11px] lg:text-xs font-semibold tracking-[0.18em] text-zinc-400">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="hover:text-white transition-colors py-1 whitespace-nowrap"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Actions (Tablet & Laptop) */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-1.5 px-4 lg:px-6 py-2 lg:py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] lg:text-xs font-bold tracking-widest uppercase transition-colors shadow-lg shadow-blue-950/50 whitespace-nowrap"
            >
              <span>LET&apos;S TALK</span>
              <ArrowUpRight size={14} />
            </Link>

            <Link
              href="/admin/login"
              className="text-[10px] font-mono tracking-widest text-zinc-500 hover:text-zinc-200 transition-colors uppercase"
            >
              CMS
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-white hover:text-blue-400 transition-colors"
            aria-label="Toggle Navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[40] bg-[#050505] flex flex-col justify-between p-6 pt-24 md:hidden overflow-y-auto">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-syne font-extrabold text-3xl text-zinc-300 hover:text-white transition-colors block tracking-tight"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="border-t border-zinc-900 pt-6 flex flex-col gap-4">
            <Link
              href="/#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-4 rounded-xl bg-blue-600 text-white font-bold text-center tracking-widest uppercase text-xs"
            >
              LET&apos;S TALK →
            </Link>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-mono">
              <span>MUHAMMED FARIS. A</span>
              <Link
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-zinc-300 hover:text-white"
              >
                CMS ADMIN
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
