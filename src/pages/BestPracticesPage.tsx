import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { RoadmapCanvas } from '../components/roadmap/RoadmapCanvas';
import { TopicDrawer } from '../components/roadmap/TopicDrawer';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { fetchTopicPack } from '../utils/useKnowledgePack';
import type { RoadmapNode } from '../types/trailmap';

export function BestPracticesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { catalog } = useCatalog();
  const { learner } = useLearner();
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [beginnerOnly, setBeginnerOnly] = useState(false);

  useEffect(() => {
    if (slug) void fetchTopicPack(slug);
  }, [slug]);

  const list = catalog.roadmaps.filter((r) => r.kind === 'best-practice');

  if (slug) {
    const bp = list.find((r) => r.slug === slug);
    if (!bp) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Best Practice Not Found</h1>
          <Link to="/best-practices" className="text-sm font-bold text-blue-600 underline">
            ← Back to Best Practices
          </Link>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link
                to="/best-practices"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950"
              >
                <ArrowLeft className="h-4 w-4" /> All Best Practices
              </Link>
              <h1 className="text-3xl font-extrabold font-casual mt-2">{bp.title}</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{bp.description}</p>
            </div>
            <LangSwitcher />
          </div>

          <RoadmapCanvas
            roadmap={bp}
            beginnerOnly={beginnerOnly}
            onToggleBeginner={() => setBeginnerOnly((b) => !b)}
            onSelectNode={(n) => setSelectedNode(n)}
            selectedNodeId={selectedNode?.id}
          />
        </div>

        <TopicDrawer
          roadmap={bp}
          node={selectedNode}
          onClose={() => setSelectedNode(null)}
          onNavigateNode={(n) => setSelectedNode(n)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Production Standards
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual mt-1">Best Practices</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Visual, checkable best-practice diagrams for security, performance, cloud hygiene, and code reviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((bp) => {
            const done = bp.nodes.filter((n) => learner.progress[bp.slug]?.[n.id] === 'done').length;
            return (
              <Link
                key={bp.slug}
                to={`/best-practices/${bp.slug}`}
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-0.5 transition shadow-[4px_4px_0px_0px_#0f172a] dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <ShieldCheck className="h-6 w-6 text-emerald-500" />
                    <span className="text-xs font-mono-code text-slate-500">
                      {done}/{bp.nodes.length} checked
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold">{bp.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{bp.tagline}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Open Interactive Checklist →
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
