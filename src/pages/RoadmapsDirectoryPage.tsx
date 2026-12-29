import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Bookmark, Sparkles, Clock } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';

export function RoadmapsDirectoryPage() {
  const { catalog } = useCatalog();
  const { learner, toggleFavorite } = useLearner();
  const { pushToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const selectedCategory = searchParams.get('g') || 'All';

  const categories = useMemo(() => {
    const cats = Array.from(new Set(catalog.roadmaps.map((r) => r.category)));
    return ['All', 'New', 'Bookmarked', 'Absolute Beginners', 'AI & Agents', 'Role-based', 'Skill-based', ...cats.filter((c) => c !== 'Absolute Beginners' && c !== 'AI & Agents')];
  }, [catalog.roadmaps]);

  const filtered = useMemo(() => {
    return catalog.roadmaps.filter((rm) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        rm.title.toLowerCase().includes(q) ||
        rm.tagline.toLowerCase().includes(q) ||
        rm.category.toLowerCase().includes(q);
      if (!matchesQ) return false;
      if (selectedCategory === 'All') return true;
      if (selectedCategory === 'New') return Boolean(rm.isNew);
      if (selectedCategory === 'Bookmarked') return learner.favorites.includes(rm.slug);
      if (selectedCategory === 'Role-based') return rm.kind === 'role';
      if (selectedCategory === 'Skill-based') return rm.kind === 'skill';
      return rm.category === selectedCategory;
    });
  }, [catalog.roadmaps, query, selectedCategory, learner.favorites]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">Developer Roadmaps</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Pick a role or skill path—click any node inside to read resources, save notes, and earn XP.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roadmaps (e.g., react, devops)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900 dark:focus:border-yellow-300"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSearchParams(cat === 'All' ? {} : { g: cat })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-yellow-300 border-slate-900 dark:bg-yellow-300 dark:text-slate-950'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((rm) => {
            const isFav = learner.favorites.includes(rm.slug);
            const map = learner.progress[rm.slug] ?? {};
            const done = Object.values(map).filter((s) => s === 'done').length;
            const pct = rm.nodes.length ? Math.round((done / rm.nodes.length) * 100) : 0;
            const to = rm.kind === 'best-practice' ? `/best-practices/${rm.slug}` : `/r/${rm.slug}`;

            return (
              <Link
                key={rm.slug}
                to={to}
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {rm.kind === 'best-practice' ? 'Best Practice' : rm.kind}
                      </span>
                      <span className="text-[11px] font-semibold text-blue-600 dark:text-yellow-300">
                        {rm.category}
                      </span>
                      {rm.isNew && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 inline-flex items-center gap-0.5">
                          <Sparkles className="h-2.5 w-2.5" /> NEW
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const added = toggleFavorite(rm.slug);
                        pushToast({ title: added ? `Bookmarked ${rm.title}` : `Unbookmarked ${rm.title}` });
                      }}
                      className={isFav ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700'}
                      aria-label={`Bookmark ${rm.title}`}
                    >
                      <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="text-lg font-extrabold mt-2.5">{rm.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {rm.tagline}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 inline-flex items-center gap-1 font-mono-code">
                    <Clock className="h-3.5 w-3.5" /> {rm.nodes.length} topics · ~{rm.estimatedWeeks ?? 6}w
                  </span>
                  <span className={`font-mono-code font-bold ${pct > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {pct}% done
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
            No roadmaps found for your filter.{' '}
            <button onClick={() => { setQuery(''); setSearchParams({}); }} className="underline text-blue-600 font-bold">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
