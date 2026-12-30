import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookmarkCheck,
  Search,
  StickyNote,
  Download,
  ExternalLink,
  Trash2,
  Bookmark,
  Award,
  Flame,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { downloadTextFile } from '../utils/exportHelpers';
import { getLearnerRank } from '../utils/xpLevels';

export function VaultPage() {
  const { catalog } = useCatalog();
  const { learner, toggleFavorite, saveNote } = useLearner();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');

  const rank = getLearnerRank(learner.xp);
  const favRoadmaps = catalog.roadmaps.filter((r) => learner.favorites.includes(r.slug));

  const noteEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(learner.notes)
      .filter(([, text]) => Boolean(text?.trim()))
      .map(([key, text]) => {
        const [roadmapSlug, ...rest] = key.split(':');
        const nodeId = rest.join(':');
        const rm = catalog.roadmaps.find((r) => r.slug === roadmapSlug);
        const node = rm?.nodes.find((n) => n.id === nodeId);
        return {
          key,
          roadmapSlug,
          roadmapTitle: rm?.title || roadmapSlug,
          nodeId,
          nodeTitle: node?.title || nodeId,
          text,
        };
      })
      .filter(
        (n) =>
          !q ||
          n.nodeTitle.toLowerCase().includes(q) ||
          n.roadmapTitle.toLowerCase().includes(q) ||
          n.text.toLowerCase().includes(q)
      );
  }, [learner.notes, catalog.roadmaps, query]);

  const exportAllNotes = () => {
    const lines = [
      `# TrailMap Study Vault — ${learner.profileName} (Level ${rank.level} ${rank.titleEn})`,
      `Exported: ${new Date().toLocaleDateString()} | Total XP: ${learner.xp} | Streak: ${learner.streakDays}d`,
      '',
      '## Bookmarked Trails',
      ...favRoadmaps.map((r) => `- ${r.title} (/r/${r.slug})`),
      '',
      `## Personal Topic Notes (${noteEntries.length})`,
      ...noteEntries.flatMap((n) => [
        `### ${n.nodeTitle} (${n.roadmapTitle})`,
        n.text,
        '',
      ]),
    ];
    downloadTextFile(`trailmap-study-vault-${learner.profileHandle || 'notes'}.md`, lines.join('\n'));
    pushToast({ title: 'Downloaded complete Study Vault (.md)!', tone: 'xp' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-yellow-300">
              Personal Knowledge Base
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual flex items-center gap-2.5 mt-1">
              <BookmarkCheck className="h-8 w-8 text-blue-600 dark:text-yellow-300" /> Study Vault & Notes
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              All your saved roadmaps, personal revision notes, and bookmarked study trails in one vault.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 text-amber-900 px-3 py-2 text-xs font-extrabold">
              <Flame className="h-4 w-4 text-amber-600" /> Lvl {rank.level} · {rank.titleEn}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-3 py-2 text-xs font-extrabold">
              <Award className="h-4 w-4" /> {learner.xp} XP
            </span>
            <button
              onClick={exportAllNotes}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-xs font-extrabold"
            >
              <Download className="h-4 w-4" /> Export All (.md)
            </button>
          </div>
        </div>

        {/* Bookmarked Trails */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold font-casual flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-amber-500" /> Saved Roadmaps ({favRoadmaps.length})
          </h2>
          {favRoadmaps.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-xs text-slate-500">
              No saved roadmaps yet. Bookmark any track from the homepage or roadmap toolbar!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {favRoadmaps.map((rm) => {
                const map = learner.progress[rm.slug] ?? {};
                const done = rm.nodes.filter((n) => map[n.id] === 'done').length;
                const pct = rm.nodes.length ? Math.round((done / rm.nodes.length) * 100) : 0;
                return (
                  <div
                    key={rm.slug}
                    className="premium-card rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
                  >
                    <Link to={`/r/${rm.slug}`} className="min-w-0 flex-1">
                      <div className="font-extrabold text-sm hover:text-blue-600 dark:hover:text-yellow-300 truncate">
                        {rm.title}
                      </div>
                      <div className="text-[11px] font-mono-code text-slate-500 mt-1">
                        {done}/{rm.nodes.length} topics ({pct}%)
                      </div>
                    </Link>
                    <button
                      onClick={() => toggleFavorite(rm.slug)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                      title="Remove bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Searchable Personal Notes */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold font-casual flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-emerald-500" /> Topic Revision Notes ({noteEntries.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search inside your notes..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          {noteEntries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2 text-xs text-slate-500">
              <p>You haven’t written any topic notes yet (or none matched "{query}").</p>
              <Link to="/r/frontend" className="inline-block font-bold text-blue-600 hover:underline">
                Open a roadmap topic and save your first note →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {noteEntries.map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {item.roadmapTitle}
                      </span>
                      <h3 className="font-extrabold text-sm mt-1 truncate">{item.nodeTitle}</h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        to={`/topic/${item.roadmapSlug}/${item.nodeId}`}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800"
                        title="Open 2-page guide"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => {
                          saveNote(item.roadmapSlug, item.nodeId, '');
                          pushToast({ title: 'Note cleared', tone: 'info' });
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                        title="Delete note"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <pre className="whitespace-pre-wrap text-xs font-mono-code bg-slate-50 dark:bg-slate-950 rounded-xl p-3 border border-slate-100 dark:border-slate-800 max-h-40 overflow-y-auto">
                    {item.text}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
