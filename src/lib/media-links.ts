export type VideoProvider = 'youtube' | 'instagram' | 'vimeo' | 'gdrive' | 'direct';

export interface ParsedVideoLink {
  provider: VideoProvider;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  externalUrl: string;
}

export function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match?.[1] || null;
}

export function parseVideoLink(rawUrl: string, autoPlay = false): ParsedVideoLink {
  const url = (rawUrl || '').trim();
  if (!url) {
    return { provider: 'direct', embedUrl: null, thumbnailUrl: null, externalUrl: '' };
  }

  // YouTube
  const ytId = extractYouTubeId(url);
  if (ytId) {
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      autoplay: autoPlay ? '1' : '0',
    });
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytId}?${params.toString()}`,
      thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      externalUrl: url,
    };
  }

  // Instagram (Reels, Posts, IGTV)
  const igMatch = url.match(/instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i);
  if (igMatch?.[2]) {
    const kind = igMatch[1].toLowerCase() === 'reels' ? 'reel' : igMatch[1].toLowerCase();
    return {
      provider: 'instagram',
      embedUrl: `https://www.instagram.com/${kind}/${igMatch[2]}/embed/`,
      thumbnailUrl: null,
      externalUrl: url,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=${autoPlay ? 1 : 0}`,
      thumbnailUrl: null,
      externalUrl: url,
    };
  }

  // Google Drive
  const gdriveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (gdriveMatch?.[1]) {
    return {
      provider: 'gdrive',
      embedUrl: `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`,
      thumbnailUrl: null,
      externalUrl: url,
    };
  }

  return {
    provider: 'direct',
    embedUrl: null,
    thumbnailUrl: null,
    externalUrl: url,
  };
}
