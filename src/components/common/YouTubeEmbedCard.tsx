import { useEffect, useState } from 'react';
import { PlayCircle, ExternalLink, Tv } from 'lucide-react';
import type { PreferredLanguage, VerifiedVideoRef } from '../../types/trailmap';

export function YouTubeEmbedCard({
  videos,
  preferredLang,
  heading = 'Curated YouTube Tutorials (English & Hindi)',
}: {
  videos: VerifiedVideoRef[];
  preferredLang: PreferredLanguage;
  heading?: string;
}) {
  const ordered = (() => {
    if (preferredLang === 'hi') {
      return [...videos].sort((a, b) => (a.lang === 'hi' ? -1 : 1) - (b.lang === 'hi' ? -1 : 1));
    }
    if (preferredLang === 'en') {
      return [...videos].sort((a, b) => (a.lang === 'en' ? -1 : 1) - (b.lang === 'en' ? -1 : 1));
    }
    return videos;
  })();

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [preferredLang, videos.map((v) => v.videoId).join(',')]);

  if (!ordered.length) return null;
  const active = ordered[activeIdx] || ordered[0];

  return (
    <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 overflow-hidden bg-slate-950 text-white shadow-md">
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold flex items-center gap-1.5 text-yellow-300">
          <Tv className="h-4 w-4 text-rose-500" /> {heading}
        </span>
        <a
          href={active.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-yellow-300"
        >
          Open on YouTube <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Responsive 16:9 verified YouTube iframe */}
      <div className="aspect-video bg-black">
        <iframe
          key={active.videoId}
          src={`${active.embedUrl}?rel=0`}
          title={active.title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>

      {/* Track info + Playlist switcher pills */}
      <div className="p-3.5 bg-slate-900/90 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-white line-clamp-1">{active.title}</div>
            <div className="text-[11px] text-slate-400">
              Channel: <span className="text-slate-200 font-semibold">{active.channel}</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${
              active.lang === 'hi'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-blue-500 text-white'
            }`}
          >
            {active.lang === 'hi' ? '🇮🇳 हिंदी / Hinglish' : '🇬🇧 English'}
          </span>
        </div>

        {ordered.length > 1 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-800">
            {ordered.map((v, idx) => (
              <button
                key={v.videoId}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition text-left ${
                  idx === activeIdx
                    ? 'bg-yellow-300 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="uppercase text-[9px] font-mono-code opacity-80">
                  {v.lang === 'hi' ? 'HI' : 'EN'}
                </span>
                <span className="truncate max-w-[200px]">{v.channel}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
