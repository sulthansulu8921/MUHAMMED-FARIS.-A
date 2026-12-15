'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Film,
  Image as ImageIcon,
  Layers,
  PenTool,
  Inbox,
  FolderArchive,
  Settings,
  LogOut,
  ExternalLink,
  Camera,
  Quote,
  Menu,
  X,
  Database,
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Projects', href: '/admin/projects', icon: FolderKanban },
  { name: 'Showreel', href: '/admin/showreel', icon: Film },
  { name: 'Graphic Gallery', href: '/admin/gallery', icon: ImageIcon },
  { name: 'Videography', href: '/admin/videography', icon: Camera },
  { name: 'Services', href: '/admin/services', icon: Layers },
  { name: 'Creative Tools', href: '/admin/tools', icon: PenTool },
  { name: 'Testimonials', href: '/admin/testimonials', icon: Quote },
  { name: 'Inquiries', href: '/admin/inquiries', icon: Inbox },
  { name: 'Media Library', href: '/admin/media', icon: FolderArchive },
  { name: 'Site Settings', href: '/admin/settings', icon: Settings },
  { name: 'Setup & Backup', href: '/admin/setup', icon: Database },
];

export default function AdminSidebar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.assign('/admin/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navContent = (
    <>
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 border-b border-zinc-800/80 flex items-center justify-between">
          <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
            <span className="font-syne font-black text-2xl tracking-tight text-white">
              MF<span className="text-blue-500">.</span>
            </span>
            <span className="text-[10px] font-mono tracking-widest text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
              CMS
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="View Live Site"
            >
              <ExternalLink size={16} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/50'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon size={17} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-zinc-800/80">
        <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-white truncate">Muhammed Faris</span>
            <span className="text-[10px] font-mono text-zinc-500 truncate">
              {userEmail || 'Administrator'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors shrink-0"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#0B0B0B] border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="font-syne font-black text-xl text-white">
            MF<span className="text-blue-500">.</span>
          </span>
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
            CMS
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#0B0B0B] border-r border-zinc-800/80 flex-col justify-between h-screen sticky top-0 z-40 shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B0B0B] border-r border-zinc-800 flex flex-col justify-between h-full z-10">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
