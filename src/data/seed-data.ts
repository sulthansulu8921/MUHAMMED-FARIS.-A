import {
  Project,
  Showreel,
  Service,
  GalleryItem,
  VideographyItem,
  Testimonial,
  CreativeTool,
  Inquiry,
  ProfileInfo,
  SiteSettings,
} from '@/lib/types';

export const initialProfile: ProfileInfo = {
  name: 'MUHAMMED FARIS. A',
  title: 'VFX ARTIST · GRAPHIC DESIGNER · VIDEOGRAPHER · VIDEO EDITOR',
  phone: '+91 91881 28454',
  location: 'Palakkad, Ellapully, Kerala 678622',
  email: 'Mhdfari015@gmail.com',
  bio: 'VFX Artist, Graphic Designer, Videographer and Video Editor passionate about transforming ideas into powerful visual experiences through editing, motion, design, visual effects and storytelling.',
  profileImage: '/uploads/profile-faris.jpg',
  socialLinks: {
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    behance: 'https://behance.net',
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
  },
  stats: [],
};

export const initialSiteSettings: SiteSettings = {
  heroHeading: 'MUHAMMED FARIS. A',
  heroSubheading: 'VFX ARTIST · GRAPHIC DESIGNER · VIDEOGRAPHER · VIDEO EDITOR',
  heroStatement: 'I CREATE VISUALS THAT TELL STORIES.',
  heroSecondaryText: 'Transforming ideas, footage and imagination into powerful visual experiences.',
  introHeading: 'I TURN IDEAS INTO VISUAL EXPERIENCES.',
  introText:
    'I am Muhammed Faris, a VFX artist, graphic designer, videographer and video editor based in Palakkad, Kerala. I enjoy creating visuals that combine storytelling, design, motion and technology.',
  seoTitle: 'Muhammed Faris A — VFX Artist, Video Editor & Graphic Designer',
  seoDescription:
    'Portfolio of Muhammed Faris A, a VFX artist, graphic designer, videographer and video editor from Palakkad, Kerala.',
  contactHeading: "LET'S CREATE SOMETHING UNFORGETTABLE.",
  contactSubheading: "Have an idea, project or story? Let's turn it into something visual.",
};

export const initialShowreel: Showreel = {
  id: 'showreel-1',
  title: 'Muhammed Faris A — Official Showreel',
  videoUrl: '',
  posterUrl: '',
  active: false,
  updatedAt: new Date().toISOString(),
};

export const initialServices: Service[] = [
  {
    id: 'srv-1',
    number: '01',
    title: 'VIDEO EDITING',
    description:
      'Precision editing, narrative pacing, rhythmic timing and seamless transitions for films, commercials and music videos.',
    previewImage: '',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'srv-2',
    number: '02',
    title: 'VFX & VISUAL EFFECTS',
    description:
      'Compositing, dynamic 3D elements, green screen extraction, rotoscoping, cleanups and photorealistic CGI integration.',
    previewImage: '',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'srv-3',
    number: '03',
    title: 'GRAPHIC DESIGN',
    description:
      'Bold brand identities, cinematic posters, high-impact social media designs, cover art and visual communications.',
    previewImage: '',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'srv-4',
    number: '04',
    title: 'VIDEOGRAPHY',
    description:
      'Cinematic camera operation, lighting direction, creative composition and high-end production shoot execution.',
    previewImage: '',
    sortOrder: 4,
    published: true,
  },
  {
    id: 'srv-5',
    number: '05',
    title: 'MOTION GRAPHICS',
    description:
      'Kinetic typography, 2D/3D animated titles, HUD elements, logo animations and broadcast design.',
    previewImage: '',
    sortOrder: 5,
    published: true,
  },
  {
    id: 'srv-6',
    number: '06',
    title: 'COLOR GRADING',
    description:
      'Filmic color pass, tone curve manipulation, mood mapping and DaVinci Resolve color grading perfection.',
    previewImage: '',
    sortOrder: 6,
    published: true,
  },
  {
    id: 'srv-7',
    number: '07',
    title: 'SOCIAL MEDIA CONTENT',
    description:
      'Short-form viral edits, reels, TikToks, YouTube thumbnails and high-retention digital visual content.',
    previewImage: '',
    sortOrder: 7,
    published: true,
  },
  {
    id: 'srv-8',
    number: '08',
    title: 'CREATIVE VISUAL DESIGN',
    description:
      'Full-spectrum visual direction, moodboarding, concept art, visual pitch decks and aesthetic curation.',
    previewImage: '',
    sortOrder: 8,
    published: true,
  },
];

export const initialProjects: Project[] = [];

export const initialGalleryItems: GalleryItem[] = [];

export const initialVideographyItems: VideographyItem[] = [];

export const initialCreativeTools: CreativeTool[] = [
  {
    id: 'tool-1',
    name: 'After Effects',
    category: 'VFX & Motion Graphics',
    logoUrl: '/tools/after-effects.png',
    iconName: 'Sparkles',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'tool-2',
    name: 'Premiere Pro',
    category: 'Video Editing',
    logoUrl: '/tools/premiere-pro.png',
    iconName: 'Film',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'tool-3',
    name: 'DaVinci Resolve',
    category: 'Color Grading & Finishing',
    logoUrl: '/tools/davinci-resolve.jpg',
    iconName: 'Palette',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'tool-4',
    name: 'Illustrator',
    category: 'Vector & Graphic Design',
    logoUrl: '/tools/illustrator.jpg',
    iconName: 'PenTool',
    sortOrder: 4,
    published: true,
  },
  {
    id: 'tool-5',
    name: 'Blender',
    category: '3D Modeling & CGI',
    logoUrl: '/tools/blender.jpg',
    iconName: 'Sparkles',
    sortOrder: 5,
    published: true,
  },
  {
    id: 'tool-6',
    name: 'Nuke',
    category: 'Node-Based VFX Compositing',
    logoUrl: '/tools/nuke.jpg',
    iconName: 'Film',
    sortOrder: 6,
    published: true,
  },
  {
    id: 'tool-7',
    name: 'Photoshop',
    category: 'Photo Manipulation & Design',
    logoUrl: '/tools/photoshop.png',
    iconName: 'Image',
    sortOrder: 7,
    published: true,
  },
  {
    id: 'tool-8',
    name: 'Adobe Audition',
    category: 'Audio Mixing & Sound Design',
    logoUrl: '/tools/adobe-audition.png',
    iconName: 'Volume2',
    sortOrder: 8,
    published: true,
  },
  {
    id: 'tool-9',
    name: 'Adobe Animate',
    category: '2D Animation & Motion',
    logoUrl: '/tools/adobe-animate.png',
    iconName: 'Sparkles',
    sortOrder: 9,
    published: true,
  },
];

export const initialTestimonials: Testimonial[] = [];

export const initialInquiries: Inquiry[] = [];
