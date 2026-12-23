'use client';

import { useState } from 'react';
import { DEMO_VIDEO_ID } from '@/lib/site';

// Muestra una imagen y carga el reproductor de YouTube solo al pulsar,
// para no gastar datos ni tiempo de carga hasta que el visitante quiera verlo.
export function DemoVideo() {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        className="aspect-video w-full rounded-2xl border border-border bg-black"
        src={`https://www.youtube-nocookie.com/embed/${DEMO_VIDEO_ID}?autoplay=1&rel=0`}
        title="Video demo de DentaFlow"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface-2 text-left"
      aria-label="Reproducir el video demo de DentaFlow"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/video-poster.png" alt="" className="h-full w-full object-cover" />
      <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/20">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-brand-fg shadow-elevated">
          <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
