import { useState } from 'react';
import { Play, ExternalLink, Search, X } from 'lucide-react';
import { MIRROR_NOTE, type VidSet } from '../data/videos';

const ytSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

/** A plain link to a YouTube search, for things without a picked video. */
export function FindVideo({ q }: { q: string }) {
  return (
    <a href={ytSearch(q)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-2 text-[12px] font-semibold text-gray-200">
      <Search size={13} /> Find a video
    </a>
  );
}

/**
 * Coaching videos, tap to play in place. Nothing loads from YouTube until a tap, so pages stay light and work offline.
 * `mirror` adds the southpaw note when any of them is not a southpaw video.
 */
export default function Videos({ set, mirror }: { set?: VidSet; mirror?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!set) return null;
  const playing = set.v.find(x => x.id === open);
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <div className="space-y-1.5" data-testid="videos">
      {set.v.map(x => (
        <button key={x.id} onClick={() => setOpen(o => (o === x.id ? null : x.id))} aria-expanded={open === x.id}
          className={`w-full flex items-center gap-2.5 text-left rounded-xl px-2.5 py-2 ${open === x.id ? 'bg-red-500/15' : 'bg-white/[0.05]'}`}>
          <span className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center flex-shrink-0">{open === x.id ? <X size={15} /> : <Play size={14} fill="currentColor" />}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-gray-100 leading-snug">{x.t}</span>
            {(x.by || x.sp) && <span className="block text-[11px] text-gray-400 leading-snug">{[x.by, x.sp && 'southpaw'].filter(Boolean).join(' · ')}</span>}
          </span>
        </button>
      ))}
      {playing && (
        <div className="rounded-xl overflow-hidden bg-black/40" data-testid="player">
          {offline
            ? <p className="text-[12px] text-gray-300 px-3 py-4">Videos need signal. The written steps work offline.</p>
            : <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                <iframe key={playing.id} className="absolute inset-0 w-full h-full" title={playing.t}
                  src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&playsinline=1&rel=0`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
              </div>}
          <div className="flex flex-wrap gap-2 p-2">
            <a href={`https://www.youtube.com/watch?v=${playing.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-2 text-[12px] font-semibold text-gray-100"><ExternalLink size={13} /> Open in YouTube</a>
            <a href={ytSearch(set.find)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.08] px-3 py-2 text-[12px] font-semibold text-gray-100"><Search size={13} /> Find another</a>
          </div>
        </div>
      )}
      {mirror && set.v.some(x => !x.sp) && <p className="text-[11px] text-gray-400 leading-snug">{MIRROR_NOTE}</p>}
    </div>
  );
}
