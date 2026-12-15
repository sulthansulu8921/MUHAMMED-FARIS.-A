import type { Metadata } from 'next';
import './globals.css';
import { getProfileStore, getSiteSettingsStore } from '@/lib/store';

export async function generateMetadata(): Promise<Metadata> {
  const [settings, profile] = await Promise.all([
    getSiteSettingsStore(),
    getProfileStore(),
  ]);

  const title =
    settings.seoTitle || 'Muhammed Faris A — VFX Artist, Video Editor & Graphic Designer';
  const description =
    settings.seoDescription ||
    'Portfolio of Muhammed Faris A, a VFX artist, graphic designer, videographer and video editor from Palakkad, Kerala.';
  const previewImage = profile.profileImage || '/uploads/profile-faris.jpg';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://muhammed-faris-a.vercel.app';

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: [
      'Muhammed Faris',
      'VFX Artist',
      'Video Editor',
      'Graphic Designer',
      'Videographer',
      'Palakkad',
      'Kerala',
      'Cinematography',
      'After Effects',
      'Premiere Pro',
      'DaVinci Resolve',
    ],
    authors: [{ name: profile.name || 'MUHAMMED FARIS. A' }],
    openGraph: {
      title,
      description,
      url: '/',
      siteName: `${profile.name || 'MUHAMMED FARIS. A'} Portfolio`,
      images: [
        {
          url: previewImage,
          width: 1000,
          height: 1250,
          alt: profile.name || 'MUHAMMED FARIS. A',
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [previewImage],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="bg-[#050505] text-white font-sans selection:bg-blue-500/30 antialiased">
        {children}
      </body>
    </html>
  );
}
