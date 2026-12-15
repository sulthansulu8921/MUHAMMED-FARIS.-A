export type ProjectCategory = 
  | 'VFX' 
  | 'VIDEO EDITING' 
  | 'GRAPHIC DESIGN' 
  | 'VIDEOGRAPHY' 
  | 'MOTION GRAPHICS' 
  | 'COMMERCIAL' 
  | 'SOCIAL MEDIA' 
  | 'CINEMATIC';

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory | string;
  description: string;
  year: string;
  client?: string;
  role?: string;
  thumbnail: string;
  videoUrl?: string;
  previewVideoUrl?: string;
  gallery: string[];
  software: string[];
  tags: string[];
  featured: boolean;
  published: boolean;
  sortOrder: number;
  creativeProcess?: {
    concept?: string;
    editing?: string;
    vfx?: string;
    outcome?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Showreel {
  id: string;
  title: string;
  videoUrl: string;
  posterUrl: string;
  active: boolean;
  updatedAt: string;
}

export interface Service {
  id: string;
  number: string;
  title: string;
  description: string;
  previewImage?: string;
  previewVideo?: string;
  sortOrder: number;
  published: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Posters' | 'Social Media' | 'Branding' | 'Thumbnails' | 'Promotional' | 'Artwork' | string;
  imageUrl: string;
  description?: string;
  sortOrder: number;
  published: boolean;
  createdAt: string;
}

export interface VideographyItem {
  id: string;
  title: string;
  category: 'Portrait' | 'Events' | 'Commercial' | 'Cinematic' | 'Product' | 'Travel' | string;
  imageUrl: string;
  videoUrl?: string;
  location?: string;
  year: string;
  sortOrder: number;
  published: boolean;
}

export interface Testimonial {
  id: string;
  clientName: string;
  company: string;
  profileImage?: string;
  review: string;
  sortOrder: number;
  published: boolean;
}

export interface CreativeTool {
  id: string;
  name: string;
  category: string;
  logoUrl?: string;
  iconName?: string;
  sortOrder: number;
  published: boolean;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  budget?: string;
  message: string;
  status: 'NEW' | 'CONTACTED' | 'IN PROGRESS' | 'COMPLETED' | 'CLOSED';
  createdAt: string;
}

export interface ProfileInfo {
  name: string;
  title: string;
  phone: string;
  location: string;
  email: string;
  bio: string;
  profileImage: string;
  socialLinks: {
    instagram: string;
    youtube: string;
    behance: string;
    facebook: string;
    linkedin: string;
  };
  stats: {
    label: string;
    value: string;
  }[];
}

export interface SiteSettings {
  heroHeading: string;
  heroSubheading: string;
  heroStatement: string;
  heroSecondaryText: string;
  introHeading?: string;
  introText?: string;
  seoTitle: string;
  seoDescription: string;
  contactHeading: string;
  contactSubheading: string;
}

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  size: number;
  type: 'image' | 'video';
  mimeType: string;
  createdAt: string;
}
