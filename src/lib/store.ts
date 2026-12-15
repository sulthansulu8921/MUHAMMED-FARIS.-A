import {
  Project, Showreel, Service, GalleryItem, VideographyItem,
  Testimonial, CreativeTool, Inquiry, ProfileInfo, SiteSettings, MediaFile
} from './types';
import {
  initialProfile, initialSiteSettings, initialShowreel,
  initialServices, initialProjects, initialGalleryItems,
  initialVideographyItems, initialCreativeTools, initialTestimonials, initialInquiries
} from '@/data/seed-data';
import fs from 'fs';
import path from 'path';

const DB_FILE_PATH = path.join(process.cwd(), 'src/data/db.json');
const TMP_DB_FILE_PATH = '/tmp/fari-db.json';

function getActiveDbReadPath(): string {
  if (fs.existsSync(TMP_DB_FILE_PATH)) {
    return TMP_DB_FILE_PATH;
  }
  return DB_FILE_PATH;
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

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function readDB(): DatabaseSchema {
  const defaults = getInitialData();
  try {
    const readPath = getActiveDbReadPath();
    if (fs.existsSync(readPath)) {
      const fileData = fs.readFileSync(readPath, 'utf-8');
      const parsed = JSON.parse(fileData) as Partial<DatabaseSchema>;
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
      };
    }
  } catch (err) {
    console.error('Error reading DB file, using initial data:', err);
  }

  writeDB(defaults);
  return defaults;
}

export function writeDB(data: DatabaseSchema): void {
  const serialized = JSON.stringify(data, null, 2);
  try {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${DB_FILE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf-8');
    fs.renameSync(tmpPath, DB_FILE_PATH);
  } catch {
    const fallbackTmp = `${TMP_DB_FILE_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(fallbackTmp, serialized, 'utf-8');
    fs.renameSync(fallbackTmp, TMP_DB_FILE_PATH);
  }
}

// Projects
export async function getProjectsStore(): Promise<Project[]> {
  const db = readDB();
  return [...db.projects].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProjectBySlugStore(slug: string): Promise<Project | null> {
  const db = readDB();
  return db.projects.find((p) => p.slug === slug) || null;
}

export async function getProjectByIdStore(id: string): Promise<Project | null> {
  const db = readDB();
  return db.projects.find((p) => p.id === id) || null;
}

export async function saveProjectStore(project: Partial<Project> & { title: string }): Promise<Project> {
  const db = readDB();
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
    writeDB(db);
    return updated;
  }

  const newProject: Project = {
    id: `proj-${Date.now()}`,
    title: project.title,
    slug: baseSlug,
    category: project.category || 'VFX',
    description: project.description || '',
    year: project.year || new Date().getFullYear().toString(),
    client: project.client || '',
    role: project.role || '',
    thumbnail: project.thumbnail || '',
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
  writeDB(db);
  return newProject;
}

export async function deleteProjectStore(id: string): Promise<boolean> {
  const db = readDB();
  const filtered = db.projects.filter((p) => p.id !== id);
  if (filtered.length !== db.projects.length) {
    db.projects = filtered;
    writeDB(db);
    return true;
  }
  return false;
}

// Showreel
export async function getShowreelStore(): Promise<Showreel> {
  const db = readDB();
  return db.showreel;
}

export async function saveShowreelStore(showreel: Partial<Showreel>): Promise<Showreel> {
  const db = readDB();
  db.showreel = {
    ...db.showreel,
    ...showreel,
    id: db.showreel.id,
    updatedAt: new Date().toISOString(),
  };
  writeDB(db);
  return db.showreel;
}

// Services
export async function getServicesStore(): Promise<Service[]> {
  const db = readDB();
  return [...db.services].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveServiceStore(service: Partial<Service> & { title: string }): Promise<Service> {
  const db = readDB();
  const existingIdx = service.id ? db.services.findIndex((s) => s.id === service.id) : -1;
  if (existingIdx >= 0) {
    db.services[existingIdx] = {
      ...db.services[existingIdx],
      ...service,
      id: db.services[existingIdx].id,
    };
    writeDB(db);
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
  writeDB(db);
  return newService;
}

export async function deleteServiceStore(id: string): Promise<boolean> {
  const db = readDB();
  const initialLen = db.services.length;
  db.services = db.services.filter((s) => s.id !== id);
  if (db.services.length !== initialLen) {
    writeDB(db);
    return true;
  }
  return false;
}

// Gallery
export async function getGalleryStore(): Promise<GalleryItem[]> {
  const db = readDB();
  return [...db.gallery].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveGalleryStore(
  item: Partial<GalleryItem> & { title: string; imageUrl: string }
): Promise<GalleryItem> {
  const db = readDB();
  const idx = item.id ? db.gallery.findIndex((g) => g.id === item.id) : -1;
  if (idx >= 0) {
    db.gallery[idx] = {
      ...db.gallery[idx],
      ...item,
      id: db.gallery[idx].id,
      createdAt: db.gallery[idx].createdAt,
    };
    writeDB(db);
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
  writeDB(db);
  return newItem;
}

export async function deleteGalleryStore(id: string): Promise<boolean> {
  const db = readDB();
  const init = db.gallery.length;
  db.gallery = db.gallery.filter((g) => g.id !== id);
  if (db.gallery.length !== init) {
    writeDB(db);
    return true;
  }
  return false;
}

// Videography
export async function getVideographyStore(): Promise<VideographyItem[]> {
  const db = readDB();
  return [...db.videography].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveVideographyStore(
  item: Partial<VideographyItem> & { title: string; imageUrl: string }
): Promise<VideographyItem> {
  const db = readDB();
  const idx = item.id ? db.videography.findIndex((v) => v.id === item.id) : -1;
  if (idx >= 0) {
    db.videography[idx] = {
      ...db.videography[idx],
      ...item,
      id: db.videography[idx].id,
    };
    writeDB(db);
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
  writeDB(db);
  return newItem;
}

export async function deleteVideographyStore(id: string): Promise<boolean> {
  const db = readDB();
  const init = db.videography.length;
  db.videography = db.videography.filter((v) => v.id !== id);
  if (db.videography.length !== init) {
    writeDB(db);
    return true;
  }
  return false;
}

// Testimonials
export async function getTestimonialsStore(): Promise<Testimonial[]> {
  const db = readDB();
  return [...db.testimonials].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveTestimonialStore(
  item: Partial<Testimonial> & { clientName: string; review: string }
): Promise<Testimonial> {
  const db = readDB();
  const idx = item.id ? db.testimonials.findIndex((t) => t.id === item.id) : -1;
  if (idx >= 0) {
    db.testimonials[idx] = {
      ...db.testimonials[idx],
      ...item,
      id: db.testimonials[idx].id,
    };
    writeDB(db);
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
  writeDB(db);
  return newItem;
}

export async function deleteTestimonialStore(id: string): Promise<boolean> {
  const db = readDB();
  const init = db.testimonials.length;
  db.testimonials = db.testimonials.filter((t) => t.id !== id);
  if (db.testimonials.length !== init) {
    writeDB(db);
    return true;
  }
  return false;
}

// Creative Tools
export async function getToolsStore(): Promise<CreativeTool[]> {
  const db = readDB();
  return [...db.tools].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveToolStore(tool: Partial<CreativeTool> & { name: string }): Promise<CreativeTool> {
  const db = readDB();
  const idx = tool.id ? db.tools.findIndex((t) => t.id === tool.id) : -1;
  if (idx >= 0) {
    db.tools[idx] = { ...db.tools[idx], ...tool, id: db.tools[idx].id };
    writeDB(db);
    return db.tools[idx];
  }

  const newTool: CreativeTool = {
    id: `tool-${Date.now()}`,
    name: tool.name,
    category: tool.category || 'Creative Tool',
    iconName: tool.iconName || 'Film',
    sortOrder: typeof tool.sortOrder === 'number' ? tool.sortOrder : db.tools.length + 1,
    published: tool.published ?? true,
  };
  db.tools.push(newTool);
  writeDB(db);
  return newTool;
}

export async function deleteToolStore(id: string): Promise<boolean> {
  const db = readDB();
  const init = db.tools.length;
  db.tools = db.tools.filter((t) => t.id !== id);
  if (db.tools.length !== init) {
    writeDB(db);
    return true;
  }
  return false;
}

// Inquiries
export async function getInquiriesStore(): Promise<Inquiry[]> {
  const db = readDB();
  return [...db.inquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiryStore(
  inquiry: Omit<Inquiry, 'id' | 'createdAt' | 'status'>
): Promise<Inquiry> {
  const db = readDB();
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
  writeDB(db);
  return newInq;
}

export async function updateInquiryStatusStore(
  id: string,
  status: Inquiry['status']
): Promise<Inquiry | null> {
  const db = readDB();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx >= 0) {
    db.inquiries[idx].status = status;
    writeDB(db);
    return db.inquiries[idx];
  }
  return null;
}

export async function deleteInquiryStore(id: string): Promise<boolean> {
  const db = readDB();
  const init = db.inquiries.length;
  db.inquiries = db.inquiries.filter((i) => i.id !== id);
  if (db.inquiries.length !== init) {
    writeDB(db);
    return true;
  }
  return false;
}

// Profile & Site Settings
export async function getProfileStore(): Promise<ProfileInfo> {
  const db = readDB();
  return db.profile;
}

export async function updateProfileStore(profile: Partial<ProfileInfo>): Promise<ProfileInfo> {
  const db = readDB();
  db.profile = {
    ...db.profile,
    ...profile,
    socialLinks: { ...db.profile.socialLinks, ...(profile.socialLinks || {}) },
    stats: Array.isArray(profile.stats) ? profile.stats : db.profile.stats,
  };
  writeDB(db);
  return db.profile;
}

export async function getSiteSettingsStore(): Promise<SiteSettings> {
  const db = readDB();
  return db.settings;
}

export async function updateSiteSettingsStore(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  const db = readDB();
  db.settings = { ...db.settings, ...settings };
  writeDB(db);
  return db.settings;
}

// Media Library
export async function getMediaFilesStore(): Promise<MediaFile[]> {
  const db = readDB();
  return [...db.media].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function addMediaFileStore(
  file: Omit<MediaFile, 'id' | 'createdAt'>
): Promise<MediaFile> {
  const db = readDB();
  const newMedia: MediaFile = {
    id: `med-${Date.now()}`,
    ...file,
    createdAt: new Date().toISOString(),
  };
  db.media.unshift(newMedia);
  writeDB(db);
  return newMedia;
}

export async function deleteMediaFileStore(id: string): Promise<MediaFile | null> {
  const db = readDB();
  const target = db.media.find((m) => m.id === id) || null;
  if (target) {
    db.media = db.media.filter((m) => m.id !== id);
    writeDB(db);
  }
  return target;
}
