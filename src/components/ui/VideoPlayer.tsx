'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, ExternalLink } from 'lucide-react';
import { parseVideoLink } from '@/lib/media-links';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  className?: string;
  onEnded?: () => void;
}

export default function VideoPlayer({
  src,
  poster,
  autoPlay = false,
  muted = false,
  loop = false,
  controls = true,
  className = '',
  onEnded,
}: VideoPlayerProps) {
  const parsed = parseVideoLink(src, autoPlay);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(muted);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setDuration(video.duration || 0);
      if (video.duration) {
        setProgress((video.currentTime / video.duration) * 100);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, []);

  if (parsed.embedUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-black rounded-2xl border border-zinc-800 shadow-2xl ${className}`}
      >
        <iframe
          src={parsed.embedUrl}
          title={`${parsed.provider} video player`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full border-0"
        />

        {parsed.provider === 'instagram' && (
          <a
            href={parsed.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/80 hover:bg-blue-600 border border-zinc-700 text-[10px] font-mono text-white flex items-center gap-1.5 transition-colors z-10"
          >
            <span>OPEN INSTAGRAM</span>
            <ExternalLink size={11} />
          </a>
        )}
      </div>
    );
  }

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(console.error);
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current || !duration) return;
    const newTime = (parseFloat(e.target.value) / 100) * duration;
    videoRef.current.currentTime = newTime;
    setProgress(parseFloat(e.target.value));
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(console.error);
    } else {
      containerRef.current.requestFullscreen().catch(console.error);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={`relative group overflow-hidden bg-black rounded-2xl border border-zinc-800 shadow-2xl ${className}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        muted={isMuted}
        loop={loop}
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
        onClick={togglePlay}
        className="w-full h-full object-cover cursor-pointer"
      />

      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-200 cursor-pointer"
        >
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-blue-600/90 text-white flex items-center justify-center pl-1 shadow-2xl hover:scale-105 transition-transform duration-200 border border-white/20">
            <Play size={36} fill="white" />
          </div>
        </div>
      )}

      {controls && (
        <div
          className={`absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 md:p-6 transition-opacity duration-200 flex flex-col gap-2 ${
            showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <input
            type="range"
            min="0"
            max="100"
            value={progress || 0}
            onChange={handleSeek}
            className="w-full h-1 bg-zinc-800 accent-blue-500 rounded-lg cursor-pointer"
          />

          <div className="flex items-center justify-between text-white text-xs font-mono mt-1">
            <div className="flex items-center gap-4">
              <button type="button" onClick={togglePlay} className="hover:text-blue-400 transition-colors p-1">
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>

              <button type="button" onClick={toggleMute} className="hover:text-blue-400 transition-colors p-1">
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              <span>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <button type="button" onClick={toggleFullscreen} className="hover:text-blue-400 transition-colors p-1">
              <Maximize size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
