import type { Metadata } from 'next';
import './globals.css';
import { getSiteSettingsStore } from '@/lib/store';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsStore();
  const title =
    settings.seoTitle || 'Muhammed Faris A — VFX Artist, Video Editor & Graphic Designer';
  const description =
    settings.seoDescription ||
    'Portfolio of Muhammed Faris A, a VFX artist, graphic designer, videographer and video editor from Palakkad, Kerala.';

  return {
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
    authors: [{ name: 'MUHAMMED FARIS. A' }],
    openGraph: {
      title,
      description,
      url: 'https://muhammedfaris.com',
      siteName: 'MUHAMMED FARIS. A Portfolio',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop',
          width: 1200,
          height: 630,
          alt: 'MUHAMMED FARIS. A Portfolio',
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop',
      ],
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
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
        />
      </head>
      <body className="bg-[#050505] text-white font-sans selection:bg-blue-500/30 antialiased">
        {children}
      </body>
    </html>
  );
}
