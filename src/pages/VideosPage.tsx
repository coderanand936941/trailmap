import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Video, PlayCircle, Search, Clock, CheckCircle2, ArrowRight, FileText } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { YouTubeEmbedCard } from '../components/common/YouTubeEmbedCard';
import type { VerifiedVideoRef } from '../types/trailmap';

interface CatalogVideoWithTags extends VerifiedVideoRef {
  tags?: string[];
}

export function VideosPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { catalog } = useCatalog();
  const { learner } = useLearner();
  const [query, setQuery] = useState('');
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'shortest'>('newest');
  const [ytPool, setYtPool] = useState<CatalogVideoWithTags[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL || '/'}data/verified-youtube.json`)
      .then((r) => (r.ok ? r.json() : []))
      .then((j) => {
        if (active && Array.isArray(j)) setYtPool(j);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const trackCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    catalog.videoSlots.forEach((v) => {
      counts[v.roadmapSlug] = (counts[v.roadmapSlug] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [catalog.videoSlots]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.videoSlots.filter((v) => {
      const okTrack = selectedTracks.length === 0 || selectedTracks.includes(v.roadmapSlug);
      const okQ =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.roadmapSlug.toLowerCase().includes(q) ||
        v.conceptBrief.toLowerCase().includes(q);
      return okTrack && okQ;
    });
    if (sortBy === 'shortest') {
      return [...list].sort((a, b) => a.durationTarget.localeCompare(b.durationTarget));
    }
    return list;
  }, [catalog.videoSlots, query, selectedTracks, sortBy]);

  if (slug) {
    const video = catalog.videoSlots.find((v) => v.id === slug || v.fileName.replace('.mp4', '') === slug);
    if (!video) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Video Not Found</h1>
          <Link to="/videos" className="text-sm font-bold text-blue-600 underline">
            ← Back to Videos
          </Link>
        </div>
      );
    }

    const isPublished = video.status === 'published' && Boolean(video.publishedUrl?.trim());
    const url = video.publishedUrl || '';
    const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
    const embedUrl = isYoutube
      ? url.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
      : url.startsWith('http')
      ? url
      : `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}`;

    const moreVideos = catalog.videoSlots.filter((v) => v.id !== video.id).slice(0, 3);

    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Link to="/videos" className="hover:text-slate-900 dark:hover:text-yellow-300">
                Videos
              </Link>
              <span>›</span>
              <span className="text-slate-900 dark:text-white font-bold">{video.title}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <LangSwitcher />
              <Link
                to={`/r/${video.roadmapSlug}`}
                className="inline-flex items-center gap-1 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3.5 py-1.5 text-xs font-bold text-slate-950"
              >
                Open {video.roadmapSlug} Roadmap <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              {/* 16:9 Player or Interactive Breakdown */}
              <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 overflow-hidden bg-slate-950 text-white shadow-lg">
                {isPublished ? (
                  isYoutube ? (
                    <iframe src={embedUrl} title={video.title} className="w-full aspect-video" allowFullScreen />
                  ) : (
                    <video src={embedUrl} controls className="w-full aspect-video" />
                  )
                ) : (
                  <div className="aspect-video p-6 sm:p-10 flex flex-col justify-between gap-3 bg-hero-grid">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-yellow-300 text-slate-950 shrink-0">
                        Walkthrough Guide · {video.durationTarget}
                      </span>
                      <span className="text-xs font-mono-code text-slate-400 break-all">
                        public/{video.folderPath}/{video.fileName}
                      </span>
                    </div>
                    <div className="space-y-3 max-w-2xl">
                      <h1 className="text-2xl sm:text-3xl font-extrabold font-casual">{video.title}</h1>
                      <p className="text-sm text-slate-300 leading-relaxed">{video.conceptBrief}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs">
                      <span className="text-slate-400">
                        Full 5-part chapter notes & recording script available below (MP4 slot ready in Admin).
                      </span>
                      <Link
                        to="/admin"
                        className="rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 font-bold"
                      >
                        Upload / Link Video in Admin →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Curated YouTube Tutorials matched to this roadmap track */}
              {(() => {
                const trackMatched = ytPool.filter(
                  (v) =>
                    (v.tags || []).includes(video.roadmapSlug) ||
                    v.title.toLowerCase().includes(video.roadmapSlug.replace(/-/g, ' '))
                );
                const fallbackList = trackMatched.length > 0 ? trackMatched : ytPool.slice(0, 3);
                return fallbackList.length > 0 ? (
                  <YouTubeEmbedCard
                    videos={fallbackList.slice(0, 4)}
                    preferredLang={learner.preferredLang || 'both'}
                    heading={`Related Verified YouTube Lessons (${video.roadmapSlug})`}
                  />
                ) : null;
              })()}

              {/* Chapters & Transcript Notes */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h2 className="text-xl font-extrabold font-casual flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" /> Lesson Chapters & Walkthrough Notes
                </h2>
                <div className="space-y-4">
                  {video.scriptSections.map((sec, idx) => (
                    <div key={idx} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-slate-900 dark:text-yellow-300">
                          {sec.heading}
                        </span>
                        <span className="font-mono-code text-slate-500">{sec.timestamp}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {sec.spokenText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-extrabold text-sm">What You Will Learn</h3>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  {video.scriptSections.slice(0, 4).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s.heading}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h3 className="font-extrabold text-sm">More Videos</h3>
                <div className="space-y-2.5">
                  {moreVideos.map((mv) => (
                    <Link
                      key={mv.id}
                      to={`/videos/${mv.id}`}
                      className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-slate-900 dark:hover:border-yellow-300"
                    >
                      <div className="text-xs font-bold line-clamp-2">{mv.title}</div>
                      <div className="text-[11px] font-mono-code text-slate-500 mt-1">
                        {mv.roadmapSlug} · {mv.durationTarget}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-4 text-sm font-bold mb-3">
              <Link to="/packs" className="text-slate-500 hover:text-slate-900 pb-1">
                Courses
              </Link>
              <span className="border-b-2 border-slate-950 dark:border-yellow-300 pb-1">Videos</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual flex items-center gap-2.5">
              <Video className="h-8 w-8 text-purple-600" /> Walkthrough Videos
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Visual deep dives & chapter walkthroughs mapped directly to TrailMap roadmaps.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 space-y-6 text-xs">
            <div className="space-y-2">
              <h3 className="font-extrabold uppercase tracking-wider text-slate-500">Sort by</h3>
              <div className="flex gap-2">
                {(['newest', 'shortest'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSortBy(s)}
                    className={`px-3 py-1.5 rounded-lg border font-bold capitalize ${
                      sortBy === s ? 'bg-slate-900 text-yellow-300 border-slate-900' : ''
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold uppercase tracking-wider text-slate-500">Roadmap</h3>
                {selectedTracks.length > 0 && (
                  <button onClick={() => setSelectedTracks([])} className="text-blue-600 font-bold">
                    Clear
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto space-y-1 pr-1">
                {trackCounts.map(([slugKey, cnt]) => {
                  const checked = selectedTracks.includes(slugKey);
                  return (
                    <label
                      key={slugKey}
                      className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2 font-semibold capitalize">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedTracks((prev) =>
                              e.target.checked ? [...prev, slugKey] : prev.filter((x) => x !== slugKey)
                            )
                          }
                        />
                        {slugKey.replace(/-/g, ' ')}
                      </span>
                      <span className="font-mono-code text-slate-400">{cnt}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* 3-Column Dark Video Cards Grid */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((vid) => {
              const live = vid.status === 'published' && Boolean(vid.publishedUrl?.trim());
              return (
                <Link
                  key={vid.id}
                  to={`/videos/${vid.id}`}
                  className="rounded-2xl border border-slate-800 bg-[#0b1120] text-white overflow-hidden hover:border-yellow-300 transition flex flex-col justify-between group"
                >
                  <div className="aspect-video bg-hero-grid p-4 flex flex-col justify-between relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-yellow-300">
                        {vid.roadmapSlug}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          live ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {live ? 'Video Live' : 'Walkthrough'}
                      </span>
                    </div>
                    <div className="flex items-center justify-center my-2">
                      <PlayCircle className="h-11 w-11 text-yellow-300/90 group-hover:scale-110 transition" />
                    </div>
                    <div className="flex justify-end">
                      <span className="text-[11px] font-mono-code bg-black/70 px-2 py-0.5 rounded inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {vid.durationTarget}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h2 className="font-bold text-sm line-clamp-2 group-hover:text-yellow-300 transition">
                      {vid.title}
                    </h2>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
