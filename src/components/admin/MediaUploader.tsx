'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Trash2, RefreshCw, Link2, FolderOpen } from 'lucide-react';
import Image from 'next/image';
import { MediaFile } from '@/lib/types';
import { parseVideoLink } from '@/lib/media-links';

interface MediaUploaderProps {
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  label?: string;
  isVideo?: boolean;
}

export default function MediaUploader({
  value,
  onChange,
  accept = 'video/*,image/*',
  label = 'Upload Media',
  isVideo = false,
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [showUrlMode, setShowUrlMode] = useState(isVideo);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaFile[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setProgress(20);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      setProgress(55);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      setProgress(100);

      if (res.ok && data.success && data.url) {
        onChange(data.url);
      } else {
        setError(data.message || 'File upload failed');
      }
    } catch {
      setError('Upload failed due to network error');
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 300);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUpload(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const openLibrary = async () => {
    setShowLibrary((prev) => !prev);
    if (!showLibrary) {
      setLoadingLibrary(true);
      try {
        const res = await fetch('/api/media');
        if (res.ok) {
          const data = await res.json();
          setLibraryItems(Array.isArray(data) ? data : []);
        }
      } finally {
        setLoadingLibrary(false);
      }
    }
  };

  const applyExternalUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setUrlInput('');
    setError('');
  };

  const parsedEmbed = value ? parseVideoLink(value, false) : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
          {label}
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowUrlMode(!showUrlMode)}
            className="text-[10px] font-mono text-zinc-400 hover:text-blue-400 flex items-center gap-1 transition-colors"
          >
            <Link2 size={12} /> {showUrlMode ? 'HIDE LINK BOX' : 'PASTE LINK'}
          </button>
          <button
            type="button"
            onClick={openLibrary}
            className="text-[10px] font-mono text-zinc-400 hover:text-blue-400 flex items-center gap-1 transition-colors"
          >
            <FolderOpen size={12} /> LIBRARY
          </button>
        </div>
      </div>

      {showUrlMode && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyExternalUrl();
              }
            }}
            placeholder={
              isVideo
                ? 'Paste Instagram Reel, YouTube, Vimeo, or MP4 link...'
                : 'Paste image URL (https://... or /uploads/...)'
            }
            className="flex-1 px-3 py-2.5 rounded-lg bg-black border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="button"
            onClick={applyExternalUrl}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase shrink-0"
          >
            APPLY
          </button>
        </div>
      )}

      {showLibrary && (
        <div className="p-3 rounded-xl bg-black/80 border border-zinc-800 max-h-56 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase">
            <span>SELECT FROM MEDIA LIBRARY</span>
            <button type="button" onClick={() => setShowLibrary(false)} className="hover:text-white">
              CLOSE
            </button>
          </div>
          {loadingLibrary ? (
            <p className="text-xs font-mono text-zinc-500 py-4 text-center">Loading library...</p>
          ) : libraryItems.length === 0 ? (
            <p className="text-xs font-mono text-zinc-500 py-4 text-center">No uploaded media yet.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {libraryItems
                .filter((m) => (isVideo ? m.type === 'video' : true))
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.url);
                      setShowLibrary(false);
                    }}
                    className="group relative aspect-video rounded-lg overflow-hidden border border-zinc-800 hover:border-blue-500 bg-zinc-900"
                    title={item.name}
                  >
                    {item.type === 'video' ? (
                      <video src={item.url} className="w-full h-full object-cover" />
                    ) : (
                      <Image src={item.url} alt={item.name} fill className="object-cover" />
                    )}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="relative rounded-xl border border-zinc-800 bg-black overflow-hidden p-3 flex flex-col gap-3">
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-zinc-900 flex items-center justify-center">
            {parsedEmbed?.embedUrl ? (
              <iframe
                src={parsedEmbed.embedUrl}
                title="Embedded Video Preview"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : isVideo || /\.(mp4|mov|webm)$/i.test(value) ? (
              <video src={value} controls className="w-full h-full object-cover" />
            ) : (
              <Image src={value} alt="Uploaded preview" fill className="object-contain" />
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-zinc-400 truncate max-w-xs">{value}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw size={12} /> REPLACE
              </button>

              <button
                type="button"
                onClick={() => onChange('')}
                className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-800/80 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Trash2 size={12} /> REMOVE
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-blue-500 bg-blue-950/20'
              : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/40'
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3 w-full max-w-xs">
              <RefreshCw size={28} className="text-blue-400 animate-spin" />
              <span className="text-xs font-mono text-zinc-300">UPLOADING MEDIA ({progress}%)</span>
              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-zinc-800 text-blue-400 flex items-center justify-center mb-2">
                <UploadCloud size={20} />
              </div>
              <h4 className="font-syne font-bold text-sm text-white mb-1">
                {isVideo ? 'PASTE LINK ABOVE OR DROP VIDEO FILE' : 'DROP MEDIA OR PASTE LINK'}
              </h4>
              <span className="text-[10px] font-mono text-zinc-500 uppercase">
                {isVideo
                  ? 'INSTAGRAM REEL · YOUTUBE · VIMEO · MP4'
                  : 'PNG, JPG, WEBP, GIF OR IMAGE URL'}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
