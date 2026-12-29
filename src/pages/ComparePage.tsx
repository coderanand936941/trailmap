import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GitCompare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';

export function ComparePage() {
  const { catalog } = useCatalog();
  const { learner } = useLearner();
  const [params] = useSearchParams();

  const [slugA, setSlugA] = useState(params.get('a') || 'frontend');
  const [slugB, setSlugB] = useState(params.get('b') || 'fullstack');

  const rmA = catalog.roadmaps.find((r) => r.slug === slugA) ?? catalog.roadmaps[0];
  const rmB = catalog.roadmaps.find((r) => r.slug === slugB) ?? catalog.roadmaps[1] ?? catalog.roadmaps[0];

  const comparison = useMemo(() => {
    const titlesB = new Set(rmB.nodes.map((n) => n.title.toLowerCase()));
    const titlesA = new Set(rmA.nodes.map((n) => n.title.toLowerCase()));

    // Also match keyword similarity across common tech names
    const shared = rmA.nodes.filter((n) => {
      const lower = n.title.toLowerCase();
      if (titlesB.has(lower)) return true;
      return rmB.nodes.some((nb) => {
        const w = lower.split(/\s+/)[0];
        return w.length > 3 && nb.title.toLowerCase().includes(w);
      });
    });

    const sharedSet = new Set(shared.map((s) => s.title.toLowerCase()));
    const onlyA = rmA.nodes.filter((n) => !sharedSet.has(n.title.toLowerCase()));
    const onlyB = rmB.nodes.filter(
      (n) =>
        !titlesA.has(n.title.toLowerCase()) &&
        !shared.some((s) => {
          const w = s.title.toLowerCase().split(/\s+/)[0];
          return w.length > 3 && n.title.toLowerCase().includes(w);
        })
    );
    return { shared, onlyA, onlyB };
  }, [rmA, rmB]);

  const pct = (slug: string, len: number) => {
    const done = Object.values(learner.progress[slug] ?? {}).filter((s) => s === 'done').length;
    return len ? Math.round((done / len) * 100) : 0;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-yellow-300">
            TrailMap Exclusive Feature
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual mt-1 flex items-center gap-2.5">
            <GitCompare className="h-8 w-8 text-purple-600" /> Side-by-Side Roadmap Comparator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Compare any two developer paths to spot overlapping foundations and see the exact extra topics needed to pivot!
          </p>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Trail A</label>
            <select
              value={rmA.slug}
              onChange={(e) => setSlugA(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {catalog.roadmaps.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.title} ({r.kind})
                </option>
              ))}
            </select>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>{rmA.nodes.length} topics · ~{rmA.estimatedWeeks ?? 6} weeks</span>
              <span className="font-mono-code font-bold text-emerald-600">{pct(rmA.slug, rmA.nodes.length)}% your progress</span>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Trail B</label>
            <select
              value={rmB.slug}
              onChange={(e) => setSlugB(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {catalog.roadmaps.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.title} ({r.kind})
                </option>
              ))}
            </select>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>{rmB.nodes.length} topics · ~{rmB.estimatedWeeks ?? 6} weeks</span>
              <span className="font-mono-code font-bold text-emerald-600">{pct(rmB.slug, rmB.nodes.length)}% your progress</span>
            </div>
          </div>
        </div>

        {/* Comparison Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">Unique to {rmA.title}</h2>
              <span className="text-xs font-mono-code font-bold px-2 py-0.5 rounded bg-yellow-200 text-slate-900">
                {comparison.onlyA.length}
              </span>
            </div>
            <ul className="space-y-1.5 max-h-96 overflow-y-auto text-xs">
              {comparison.onlyA.map((n) => (
                <li key={n.id} className="rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-2 font-semibold">
                  {n.title}
                </li>
              ))}
            </ul>
            <Link to={`/r/${rmA.slug}`} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
              Open {rmA.title} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-emerald-800 dark:text-emerald-300">
                Shared Core Overlap
              </h2>
              <span className="text-xs font-mono-code font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                {comparison.shared.length}
              </span>
            </div>
            <ul className="space-y-1.5 max-h-96 overflow-y-auto text-xs">
              {comparison.shared.length === 0 ? (
                <li className="text-slate-500">These two tracks specialize in mostly distinct domains!</li>
              ) : (
                comparison.shared.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-3 py-2 font-semibold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    {n.title}
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base">Unique to {rmB.title}</h2>
              <span className="text-xs font-mono-code font-bold px-2 py-0.5 rounded bg-purple-200 text-slate-900">
                {comparison.onlyB.length}
              </span>
            </div>
            <ul className="space-y-1.5 max-h-96 overflow-y-auto text-xs">
              {comparison.onlyB.map((n) => (
                <li key={n.id} className="rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-2 font-semibold">
                  {n.title}
                </li>
              ))}
            </ul>
            <Link to={`/r/${rmB.slug}`} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
              Open {rmB.title} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
