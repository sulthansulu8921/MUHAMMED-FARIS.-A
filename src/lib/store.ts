import {
  Project, Showreel, Service, GalleryItem, VideographyItem,
  Testimonial, CreativeTool, Inquiry, ProfileInfo, SiteSettings, MediaFile
} from './types';
import {
  initialProfile, initialSiteSettings, initialShowreel,
  initialServices, initialProjects, initialGalleryItems,
  initialVideographyItems, initialCreativeTools, initialTestimonials, initialInquiries
} from '@/data/seed-data';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabase';
import { parseVideoLink } from './media-links';
import fs from 'fs';
import path from 'path';

const DB_FILE_PATH = path.join(process.cwd(), 'src/data/db.json');
const TMP_DB_FILE_PATH = '/tmp/fari-db.json';

export interface AdminAuthConfig {
  email: string;
  password: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  profile: ProfileInfo;
  settings: SiteSettings;
  showreel: Showreel;
  services: Service[];
  projects: Project[];
  gallery: GalleryItem[];
  videography: VideographyItem[];
  tools: CreativeTool[];
  testimonials: Testimonial[];
  inquiries: Inquiry[];
  media: MediaFile[];
  adminAuth?: AdminAuthConfig;
  lastSavedAt?: string;
}

const getInitialData = (): DatabaseSchema => ({
  profile: initialProfile,
  settings: initialSiteSettings,
  showreel: initialShowreel,
  services: initialServices,
  projects: initialProjects,
  gallery: initialGalleryItems,
  videography: initialVideographyItems,
  tools: initialCreativeTools,
  testimonials: initialTestimonials,
  inquiries: initialInquiries,
  media: [],
});

function mergeWithDefaults(parsed: Partial<DatabaseSchema>): DatabaseSchema {
  const defaults = getInitialData();
  return {
    profile: {
      ...defaults.profile,
      ...(parsed.profile || {}),
      socialLinks: {
        ...defaults.profile.socialLinks,
        ...(parsed.profile?.socialLinks || {}),
      },
      stats: Array.isArray(parsed.profile?.stats) ? parsed.profile.stats : defaults.profile.stats,
    },
    settings: { ...defaults.settings, ...(parsed.settings || {}) },
    showreel: { ...defaults.showreel, ...(parsed.showreel || {}) },
    services: Array.isArray(parsed.services) ? parsed.services : defaults.services,
    projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
    gallery: Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery,
    videography: Array.isArray(parsed.videography) ? parsed.videography : defaults.videography,
    tools: Array.isArray(parsed.tools) ? parsed.tools : defaults.tools,
    testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : defaults.testimonials,
    inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : defaults.inquiries,
    media: Array.isArray(parsed.media) ? parsed.media : defaults.media,
    adminAuth: parsed.adminAuth,
    lastSavedAt: parsed.lastSavedAt,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function readLocalDB(): DatabaseSchema {
  const defaults = getInitialData();
  try {
    const readPath = fs.existsSync(TMP_DB_FILE_PATH) ? TMP_DB_FILE_PATH : DB_FILE_PATH;
    if (fs.existsSync(readPath)) {
      const fileData = fs.readFileSync(readPath, 'utf-8');
      return mergeWithDefaults(JSON.parse(fileData) as Partial<DatabaseSchema>);
    }
  } catch (err) {
    console.error('Error reading DB file, using initial data:', err);
  }
  writeLocalDB(defaults);
  return defaults;
}

function writeLocalDB(data: DatabaseSchema): 'local' | 'tmp' {
  const serialized = JSON.stringify(data, null, 2);
  try {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${DB_FILE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf-8');
    fs.renameSync(tmpPath, DB_FILE_PATH);
    return 'local';
  } catch {
    const fallbackTmp = `${TMP_DB_FILE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(fallbackTmp, serialized, 'utf-8');
    fs.renameSync(fallbackTmp, TMP_DB_FILE_PATH);
    return 'tmp';
  }
}

export function isLocalDiskWritable(): boolean {
  try {
    const probe = path.join(path.dirname(DB_FILE_PATH), `.write-check-${process.pid}.tmp`);
    fs.writeFileSync(probe, 'ok', 'utf-8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

export async function getStorageStatus(): Promise<{
  mode: 'supabase' | 'local' | 'ephemeral';
  supabaseConfigured: boolean;
  supabaseReachable: boolean;
  localDiskWritable: boolean;
}> {
  const supabaseConfigured = isSupabaseConfigured();
  let supabaseReachable = false;

  if (supabaseConfigured) {
    const client = getSupabaseAdmin();
    if (client) {
      const { error } = await client.from('cms_store').select('id').eq('id', 'main').maybeSingle();
      supabaseReachable = !error;
    }
  }

  const localWritable = isLocalDiskWritable();
  const mode = supabaseReachable ? 'supabase' : localWritable ? 'local' : 'ephemeral';

  return {
    mode,
    supabaseConfigured,
    supabaseReachable,
    localDiskWritable: localWritable,
  };
}

export async function readDBAsync(): Promise<DatabaseSchema> {
  if (isSupabaseConfigured()) {
    const client = getSupabaseAdmin();
    if (client) {
      try {
        const { data, error } = await client
          .from('cms_store')
          .select('data')
          .eq('id', 'main')
          .maybeSingle();

        if (!error && data && data.data) {
          return mergeWithDefaults(data.data as Partial<DatabaseSchema>);
        }

        if (!error && !data) {
          const seed = readLocalDB();
          await client.from('cms_store').upsert({
            id: 'main',
            data: seed,
            updated_at: new Date().toISOString(),
          });
          return seed;
        }
      } catch (err) {
        console.error('Supabase readDB fallback to local:', err);
      }
    }
  }

  return readLocalDB();
}

export async function writeDBAsync(data: DatabaseSchema): Promise<void> {
  const stamped: DatabaseSchema = {
    ...data,
    lastSavedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const client = getSupabaseAdmin();
    if (client) {
      try {
        const { error } = await client.from('cms_store').upsert({
          id: 'main',
          data: stamped,
          updated_at: stamped.lastSavedAt,
        });
        if (!error) {
          return;
        }
        console.error('Supabase writeDB error, falling back:', error.message);
      } catch (err) {
        console.error('Supabase writeDB exception, falling back:', err);
      }
    }
  }

  writeLocalDB(stamped);
}

export async function getAdminAuthStore(): Promise<AdminAuthConfig | null> {
  const db = await readDBAsync();
  return db.adminAuth || null;
}

export async function saveAdminAuthStore(email: string, password: string): Promise<AdminAuthConfig> {
  const db = await readDBAsync();
  const nextAuth: AdminAuthConfig = {
    email: email.trim(),
    password: password.trim(),
    updatedAt: new Date().toISOString(),
  };
  db.adminAuth = nextAuth;
  await writeDBAsync(db);
  return nextAuth;
}

// Keep sync exports for backwards compatibility if referenced
export function readDB(): DatabaseSchema {
  return readLocalDB();
}

export function writeDB(data: DatabaseSchema): void {
  writeLocalDB(data);
}

// Projects
export async function getProjectsStore(): Promise<Project[]> {
  const db = await readDBAsync();
  return [...db.projects].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProjectBySlugStore(slug: string): Promise<Project | null> {
  const db = await readDBAsync();
  return db.projects.find((p) => p.slug === slug) || null;
}

export async function getProjectByIdStore(id: string): Promise<Project | null> {
  const db = await readDBAsync();
  return db.projects.find((p) => p.id === id) || null;
}

export async function saveProjectStore(project: Partial<Project> & { title: string }): Promise<Project> {
  const db = await readDBAsync();
  const now = new Date().toISOString();

  const existingIndex = project.id
    ? db.projects.findIndex((p) => p.id === project.id)
    : -1;

  let baseSlug = slugify(project.slug || project.title) || `project-${Date.now()}`;
  const slugConflict = db.projects.some(
    (p, idx) => p.slug === baseSlug && idx !== existingIndex
  );
  if (slugConflict) {
    baseSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  if (existingIndex >= 0) {
    const existing = db.projects[existingIndex];
    const updated: Project = {
      ...existing,
      ...project,
      id: existing.id,
      slug: baseSlug,
      gallery: Array.isArray(project.gallery) ? project.gallery : existing.gallery,
      software: Array.isArray(project.software) ? project.software : existing.software,
      tags: Array.isArray(project.tags) ? project.tags : existing.tags,
      creativeProcess: project.creativeProcess ?? existing.creativeProcess,
      createdAt: existing.createdAt,
      updatedAt: now,
    };
    db.projects[existingIndex] = updated;
    await writeDBAsync(db);
    return updated;
  }

  const autoThumbnail =
    !project.thumbnail && project.videoUrl
      ? parseVideoLink(project.videoUrl).thumbnailUrl || ''
      : '';

  const newProject: Project = {
    id: `proj-${Date.now()}`,
    title: project.title,
    slug: baseSlug,
    category: project.category || 'VFX',
    description: project.description || '',
    year: project.year || new Date().getFullYear().toString(),
    client: project.client || '',
    role: project.role || '',
    thumbnail: project.thumbnail || autoThumbnail,
    videoUrl: project.videoUrl || '',
    previewVideoUrl: project.previewVideoUrl || '',
    gallery: Array.isArray(project.gallery) ? project.gallery : [],
    software: Array.isArray(project.software) ? project.software : ['Adobe Premiere Pro', 'After Effects'],
    tags: Array.isArray(project.tags) ? project.tags : [],
    featured: project.featured ?? false,
    published: project.published ?? true,
    sortOrder: typeof project.sortOrder === 'number' ? project.sortOrder : db.projects.length + 1,
    creativeProcess: project.creativeProcess || {},
    createdAt: now,
    updatedAt: now,
  };
  db.projects.push(newProject);
  await writeDBAsync(db);
  return newProject;
}

export async function deleteProjectStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const filtered = db.projects.filter((p) => p.id !== id);
  if (filtered.length !== db.projects.length) {
    db.projects = filtered;
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Showreel
export async function getShowreelStore(): Promise<Showreel> {
  const db = await readDBAsync();
  return db.showreel;
}

export async function saveShowreelStore(showreel: Partial<Showreel>): Promise<Showreel> {
  const db = await readDBAsync();
  db.showreel = {
    ...db.showreel,
    ...showreel,
    id: db.showreel.id,
    updatedAt: new Date().toISOString(),
  };
  await writeDBAsync(db);
  return db.showreel;
}

// Services
export async function getServicesStore(): Promise<Service[]> {
  const db = await readDBAsync();
  return [...db.services].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveServiceStore(service: Partial<Service> & { title: string }): Promise<Service> {
  const db = await readDBAsync();
  const existingIdx = service.id ? db.services.findIndex((s) => s.id === service.id) : -1;
  if (existingIdx >= 0) {
    db.services[existingIdx] = {
      ...db.services[existingIdx],
      ...service,
      id: db.services[existingIdx].id,
    };
    await writeDBAsync(db);
    return db.services[existingIdx];
  }

  const nextNum = db.services.length + 1;
  const newService: Service = {
    id: `srv-${Date.now()}`,
    number: service.number || nextNum.toString().padStart(2, '0'),
    title: service.title,
    description: service.description || '',
    previewImage: service.previewImage || '',
    previewVideo: service.previewVideo || '',
    sortOrder: typeof service.sortOrder === 'number' ? service.sortOrder : nextNum,
    published: service.published ?? true,
  };
  db.services.push(newService);
  await writeDBAsync(db);
  return newService;
}

export async function deleteServiceStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const initialLen = db.services.length;
  db.services = db.services.filter((s) => s.id !== id);
  if (db.services.length !== initialLen) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Gallery
export async function getGalleryStore(): Promise<GalleryItem[]> {
  const db = await readDBAsync();
  return [...db.gallery].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveGalleryStore(
  item: Partial<GalleryItem> & { title: string; imageUrl: string }
): Promise<GalleryItem> {
  const db = await readDBAsync();
  const idx = item.id ? db.gallery.findIndex((g) => g.id === item.id) : -1;
  if (idx >= 0) {
    db.gallery[idx] = {
      ...db.gallery[idx],
      ...item,
      id: db.gallery[idx].id,
      createdAt: db.gallery[idx].createdAt,
    };
    await writeDBAsync(db);
    return db.gallery[idx];
  }

  const newItem: GalleryItem = {
    id: `gal-${Date.now()}`,
    title: item.title,
    category: item.category || 'Posters',
    imageUrl: item.imageUrl,
    description: item.description || '',
    sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : db.gallery.length + 1,
    published: item.published ?? true,
    createdAt: new Date().toISOString(),
  };
  db.gallery.push(newItem);
  await writeDBAsync(db);
  return newItem;
}

export async function deleteGalleryStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const init = db.gallery.length;
  db.gallery = db.gallery.filter((g) => g.id !== id);
  if (db.gallery.length !== init) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Videography
export async function getVideographyStore(): Promise<VideographyItem[]> {
  const db = await readDBAsync();
  return [...db.videography].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveVideographyStore(
  item: Partial<VideographyItem> & { title: string; imageUrl: string }
): Promise<VideographyItem> {
  const db = await readDBAsync();
  const idx = item.id ? db.videography.findIndex((v) => v.id === item.id) : -1;
  if (idx >= 0) {
    db.videography[idx] = {
      ...db.videography[idx],
      ...item,
      id: db.videography[idx].id,
    };
    await writeDBAsync(db);
    return db.videography[idx];
  }

  const newItem: VideographyItem = {
    id: `vid-${Date.now()}`,
    title: item.title,
    category: item.category || 'Cinematic',
    imageUrl: item.imageUrl,
    videoUrl: item.videoUrl || '',
    location: item.location || '',
    year: item.year || new Date().getFullYear().toString(),
    sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : db.videography.length + 1,
    published: item.published ?? true,
  };
  db.videography.push(newItem);
  await writeDBAsync(db);
  return newItem;
}

export async function deleteVideographyStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const init = db.videography.length;
  db.videography = db.videography.filter((v) => v.id !== id);
  if (db.videography.length !== init) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Testimonials
export async function getTestimonialsStore(): Promise<Testimonial[]> {
  const db = await readDBAsync();
  return [...db.testimonials].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveTestimonialStore(
  item: Partial<Testimonial> & { clientName: string; review: string }
): Promise<Testimonial> {
  const db = await readDBAsync();
  const idx = item.id ? db.testimonials.findIndex((t) => t.id === item.id) : -1;
  if (idx >= 0) {
    db.testimonials[idx] = {
      ...db.testimonials[idx],
      ...item,
      id: db.testimonials[idx].id,
    };
    await writeDBAsync(db);
    return db.testimonials[idx];
  }

  const newItem: Testimonial = {
    id: `test-${Date.now()}`,
    clientName: item.clientName,
    company: item.company || 'Client',
    profileImage: item.profileImage || '',
    review: item.review,
    sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : db.testimonials.length + 1,
    published: item.published ?? true,
  };
  db.testimonials.push(newItem);
  await writeDBAsync(db);
  return newItem;
}

export async function deleteTestimonialStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const init = db.testimonials.length;
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  if (db.testimonials.length !== init) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Creative Tools
export async function getToolsStore(): Promise<CreativeTool[]> {
  const db = await readDBAsync();
  return [...db.tools].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveToolStore(tool: Partial<CreativeTool> & { name: string }): Promise<CreativeTool> {
  const db = await readDBAsync();
  const idx = tool.id ? db.tools.findIndex((t) => t.id === tool.id) : -1;
  if (idx >= 0) {
    db.tools[idx] = { ...db.tools[idx], ...tool, id: db.tools[idx].id };
    await writeDBAsync(db);
    return db.tools[idx];
  }

  const newTool: CreativeTool = {
    id: `tool-${Date.now()}`,
    name: tool.name,
    category: tool.category || 'Creative Tool',
    logoUrl: tool.logoUrl || '',
    iconName: tool.iconName || 'Film',
    sortOrder: typeof tool.sortOrder === 'number' ? tool.sortOrder : db.tools.length + 1,
    published: tool.published ?? true,
  };
  db.tools.push(newTool);
  await writeDBAsync(db);
  return newTool;
}

export async function deleteToolStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const init = db.tools.length;
  db.tools = db.tools.filter((t) => t.id !== id);
  if (db.tools.length !== init) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Inquiries
export async function getInquiriesStore(): Promise<Inquiry[]> {
  const db = await readDBAsync();
  return [...db.inquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiryStore(
  inquiry: Omit<Inquiry, 'id' | 'createdAt' | 'status'>
): Promise<Inquiry> {
  const db = await readDBAsync();
  const newInq: Inquiry = {
    id: `inq-${Date.now()}`,
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone || '',
    projectType: inquiry.projectType || 'Other',
    budget: inquiry.budget || '',
    message: inquiry.message,
    status: 'NEW',
    createdAt: new Date().toISOString(),
  };
  db.inquiries.unshift(newInq);
  await writeDBAsync(db);
  return newInq;
}

export async function updateInquiryStatusStore(
  id: string,
  status: Inquiry['status']
): Promise<Inquiry | null> {
  const db = await readDBAsync();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx >= 0) {
    db.inquiries[idx].status = status;
    await writeDBAsync(db);
    return db.inquiries[idx];
  }
  return null;
}

export async function deleteInquiryStore(id: string): Promise<boolean> {
  const db = await readDBAsync();
  const init = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  if (db.inquiries.length !== init) {
    await writeDBAsync(db);
    return true;
  }
  return false;
}

// Profile & Site Settings
export async function getProfileStore(): Promise<ProfileInfo> {
  const db = await readDBAsync();
  return db.profile;
}

export async function updateProfileStore(profile: Partial<ProfileInfo>): Promise<ProfileInfo> {
  const db = await readDBAsync();
  db.profile = {
    ...db.profile,
    ...profile,
    socialLinks: { ...db.profile.socialLinks, ...(profile.socialLinks || {}) },
    stats: Array.isArray(profile.stats) ? profile.stats : db.profile.stats,
  };
  await writeDBAsync(db);
  return db.profile;
}

export async function getSiteSettingsStore(): Promise<SiteSettings> {
  const db = await readDBAsync();
  return db.settings;
}

export async function updateSiteSettingsStore(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  const db = await readDBAsync();
  db.settings = { ...db.settings, ...settings };
  await writeDBAsync(db);
  return db.settings;
}

// Media Library
export async function getMediaFilesStore(): Promise<MediaFile[]> {
  const db = await readDBAsync();
  return [...db.media].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function addMediaFileStore(
  file: Omit<MediaFile, 'id' | 'createdAt'>
): Promise<MediaFile> {
  const db = await readDBAsync();
  const newMedia: MediaFile = {
    id: `med-${Date.now()}`,
    ...file,
    createdAt: new Date().toISOString(),
  };
  db.media.unshift(newMedia);
  await writeDBAsync(db);
  return newMedia;
}

export async function deleteMediaFileStore(id: string): Promise<MediaFile | null> {
  const db = await readDBAsync();
  const target = db.media.find((m) => m.id === id) || null;
  if (target) {
    db.media = db.media.filter((m) => m.id !== id);
    await writeDBAsync(db);
  }
  return target;
}
