import React from 'react';
import Link from 'next/link';
import {
  getProjectsStore,
  getShowreelStore,
  getGalleryStore,
  getInquiriesStore,
  getServicesStore,
  getToolsStore,
  getTestimonialsStore,
  getVideographyStore,
  getMediaFilesStore,
  getStorageStatus,
} from '@/lib/store';
import {
  FolderKanban,
  CheckCircle2,
  FileText,
  Film,
  Image as ImageIcon,
  Inbox,
  Plus,
  Eye,
  Layers,
  PenTool,
  Camera,
  Quote,
  FolderArchive,
  Settings,
  Database,
  AlertTriangle,
} from 'lucide-react';
import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const [
    projects,
    showreel,
    gallery,
    inquiries,
    services,
    tools,
    testimonials,
    videography,
    media,
    storage,
  ] = await Promise.all([
    getProjectsStore(),
    getShowreelStore(),
    getGalleryStore(),
    getInquiriesStore(),
    getServicesStore(),
    getToolsStore(),
    getTestimonialsStore(),
    getVideographyStore(),
    getMediaFilesStore(),
    getStorageStatus(),
  ]);

  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.published).length;
  const draftProjects = projects.filter((p) => !p.published).length;
  const graphicWorksCount = gallery.length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'NEW').length;

  const quickModules = [
    { name: 'Projects', count: `${totalProjects} items`, href: '/admin/projects', icon: FolderKanban },
    { name: 'Showreel', count: showreel.active ? 'Active' : 'Inactive', href: '/admin/showreel', icon: Film },
    { name: 'Graphic Gallery', count: `${gallery.length} items`, href: '/admin/gallery', icon: ImageIcon },
    { name: 'Videography', count: `${videography.length} items`, href: '/admin/videography', icon: Camera },
    { name: 'Services', count: `${services.length} items`, href: '/admin/services', icon: Layers },
    { name: 'Creative Tools', count: `${tools.length} items`, href: '/admin/tools', icon: PenTool },
    { name: 'Testimonials', count: `${testimonials.length} items`, href: '/admin/testimonials', icon: Quote },
    { name: 'Inquiries', count: `${inquiries.length} total`, href: '/admin/inquiries', icon: Inbox },
    { name: 'Media Library', count: `${media.length} files`, href: '/admin/media', icon: FolderArchive },
    { name: 'Site Settings', count: 'Profile & SEO', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="p-6 md:p-12 max-w-7xl w-full mx-auto space-y-10">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-8">
        <div>
          <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-1">
            STUDIO CMS CONTROL CENTER
          </span>
          <h1 className="font-syne font-black text-3xl md:text-5xl tracking-tight text-white uppercase">
            STUDIO OVERVIEW
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/setup"
            className={`px-4 py-2.5 rounded-xl border text-xs font-mono uppercase flex items-center gap-2 transition-colors ${
              storage.mode === 'ephemeral'
                ? 'bg-amber-950/50 border-amber-700 text-amber-300 hover:bg-amber-950'
                : 'bg-emerald-950/40 border-emerald-800 text-emerald-300 hover:bg-emerald-950/70'
            }`}
          >
            {storage.mode === 'ephemeral' ? <AlertTriangle size={14} /> : <Database size={14} />}
            {storage.mode === 'supabase'
              ? 'SUPABASE SYNCED'
              : storage.mode === 'local'
              ? 'LOCAL DISK DB'
              : 'SETUP CLOUD DB'}
          </Link>

          <Link
            href="/admin/projects/new"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-blue-950/50 transition-colors"
          >
            <Plus size={16} /> NEW PROJECT
          </Link>

          <Link
            href="/"
            target="_blank"
            className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-mono uppercase flex items-center gap-2 transition-colors"
          >
            <Eye size={14} /> LIVE SITE
          </Link>
        </div>
      </div>

      {/* Overview Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">TOTAL PROJECTS</span>
            <FolderKanban size={18} className="text-blue-400" />
          </div>
          <span className="font-syne font-black text-3xl text-white">{totalProjects}</span>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">PUBLISHED</span>
            <CheckCircle2 size={18} className="text-emerald-400" />
          </div>
          <span className="font-syne font-black text-3xl text-emerald-400">{publishedProjects}</span>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">DRAFTS</span>
            <FileText size={18} className="text-amber-400" />
          </div>
          <span className="font-syne font-black text-3xl text-amber-400">{draftProjects}</span>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">SHOWREEL</span>
            <Film size={18} className="text-violet-400" />
          </div>
          <span className={`font-mono font-bold text-xs ${showreel.active ? 'text-emerald-400' : 'text-zinc-500'}`}>
            {showreel.active ? 'ACTIVE' : 'DISABLED'}
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">GRAPHIC WORKS</span>
            <ImageIcon size={18} className="text-cyan-400" />
          </div>
          <span className="font-syne font-black text-3xl text-white">{graphicWorksCount}</span>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">NEW INQUIRIES</span>
            <Inbox size={18} className="text-rose-400" />
          </div>
          <span className="font-syne font-black text-3xl text-rose-400">{newInquiriesCount}</span>
        </div>
      </div>

      {/* Quick Access CMS Modules */}
      <div className="space-y-4">
        <h2 className="font-syne font-bold text-xl text-white uppercase">CMS MODULES</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.name}
                href={mod.href}
                className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-blue-500/60 transition-colors flex flex-col gap-3 group"
              >
                <div className="flex items-center justify-between">
                  <Icon size={18} className="text-blue-400" />
                  <span className="text-[10px] font-mono text-zinc-500">{mod.count}</span>
                </div>
                <span className="font-syne font-bold text-base text-white group-hover:text-blue-300 transition-colors">
                  {mod.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Recent Projects & Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-syne font-bold text-lg text-white">RECENT PROJECTS</h3>
            <Link href="/admin/projects" className="text-xs font-mono text-blue-400 hover:text-blue-300">
              VIEW ALL →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500">
                  <th className="pb-3 uppercase">TITLE</th>
                  <th className="pb-3 uppercase">CATEGORY</th>
                  <th className="pb-3 uppercase">YEAR</th>
                  <th className="pb-3 uppercase">STATUS</th>
                  <th className="pb-3 uppercase text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-500">
                      No projects yet. Create your first project to publish it.
                    </td>
                  </tr>
                ) : (
                  projects.slice(0, 5).map((project) => (
                    <tr key={project.id} className="hover:bg-zinc-800/40 transition-colors">
                      <td className="py-3.5 font-bold text-white font-syne">{project.title}</td>
                      <td className="py-3.5 text-blue-400">{project.category}</td>
                      <td className="py-3.5">{project.year}</td>
                      <td className="py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            project.published
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {project.published ? 'PUBLISHED' : 'DRAFT'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="text-blue-400 hover:text-white transition-colors"
                        >
                          EDIT
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-syne font-bold text-lg text-white">RECENT INQUIRIES</h3>
            <Link href="/admin/inquiries" className="text-xs font-mono text-blue-400 hover:text-blue-300">
              VIEW ALL →
            </Link>
          </div>

          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-zinc-500">
                No inquiries received yet.
              </div>
            ) : (
              inquiries.slice(0, 4).map((inq) => (
                <div key={inq.id} className="p-4 rounded-xl bg-black/60 border border-zinc-800 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{inq.name}</span>
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-900">
                      {inq.projectType}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">{inq.message}</p>
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 font-mono mt-1">
                    <span>{inq.email}</span>
                    <span>{new Date(inq.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
