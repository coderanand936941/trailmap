import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Bell,
  Download,
  Share2,
  GitCompare,
  ChevronDown,
  Map,
  FolderGit2,
  FileCode2,
  Sparkles,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { RoadmapCanvas } from '../components/roadmap/RoadmapCanvas';
import { TopicDrawer } from '../components/roadmap/TopicDrawer';
import { ShareModal } from '../components/roadmap/ShareModal';
import { RoadmapCheatSheetTab, RoadmapFlashcardsTab, RoadmapProjectsTab } from '../components/roadmap/RoadmapSubViews';
import { downloadRoadmapSvg } from '../utils/exportHelpers';
import type { RoadmapNode } from '../types/trailmap';

export function RoadmapDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { catalog } = useCatalog();
  const { learner, toggleFavorite, toggleSubscribe } = useLearner();
  const { pushToast } = useToast();

  const roadmap = catalog.roadmaps.find((r) => r.slug === slug);
  const [activeTab, setActiveTab] = useState<'roadmap' | 'projects' | 'cheatsheet' | 'flashcards'>('roadmap');
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setSelectedNode(null);
    setActiveTab('roadmap');
    window.scrollTo({ top: 0 });
  }, [slug]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 210);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!roadmap) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-extrabold font-casual">Roadmap Not Found</h1>
        <p className="text-sm text-slate-500">This roadmap slug doesn’t exist yet—or you can create it in the Admin Studio!</p>
        <Link to="/roadmaps" className="inline-block rounded-xl bg-slate-900 text-yellow-300 px-5 py-2.5 text-sm font-bold">
          ← Browse All Roadmaps
        </Link>
      </div>
    );
  }

  const statuses = learner.progress[roadmap.slug] ?? {};
  const doneCount = roadmap.nodes.filter((n) => statuses[n.id] === 'done').length;
  const learningCount = roadmap.nodes.filter((n) => statuses[n.id] === 'learning').length;
  const pct = roadmap.nodes.length ? Math.round((doneCount / roadmap.nodes.length) * 100) : 0;
  const isFav = learner.favorites.includes(roadmap.slug);
  const isSub = learner.subscribedRoadmaps.includes(roadmap.slug);

  const related = catalog.roadmaps.filter((r) => roadmap.relatedSlugs.includes(r.slug));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {/* Sticky Scrolled Progress Header (like roadmap.sh!) */}
      {scrolled && (
        <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-sm sm:text-base">{roadmap.title}</span>
              <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-bold">
                {(['roadmap', 'projects', 'cheatsheet', 'flashcards'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`px-2.5 py-1 rounded-md capitalize ${
                      activeTab === t ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    {t === 'cheatsheet' ? 'Cheat Sheet' : t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-mono-code">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {doneCount}/{roadmap.nodes.length} ({pct}%)
                </span>
                <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Roadmap Page Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-6 pb-5 space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/roadmaps"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-yellow-300"
            >
              <ArrowLeft className="h-4 w-4" /> All Roadmaps
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const added = toggleFavorite(roadmap.slug);
                  pushToast({ title: added ? 'Added to favorites!' : 'Removed from favorites' });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isFav
                    ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                    : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                {isFav ? 'Saved' : 'Bookmark'}
              </button>

              <button
                onClick={() => {
                  const added = toggleSubscribe(roadmap.slug);
                  pushToast({ title: added ? 'Goal active for this trail!' : 'Goal paused' });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isSub
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                    : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                {isSub ? 'Tracking' : 'Track Goal'}
              </button>

              <Link
                to={`/compare?a=${roadmap.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <GitCompare className="h-3.5 w-3.5" /> Compare
              </Link>

              <button
                onClick={() => {
                  downloadRoadmapSvg(roadmap, statuses);
                  pushToast({ title: 'Downloaded SVG diagram!' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-yellow-200"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>

              <button
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-yellow-200"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>
            </div>
          </div>

          {/* Title & Progress Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900 text-yellow-300">
                  {roadmap.category}
                </span>
                <span className="text-xs text-slate-500 font-mono-code">
                  {roadmap.nodes.length} interactive topics · ~{roadmap.estimatedWeeks ?? 8} weeks
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">{roadmap.title}</h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
                {roadmap.description}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 min-w-[240px]">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span>Trail Progress</span>
                <span className="font-mono-code text-emerald-600 dark:text-emerald-400">{pct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 font-mono-code">
                <span>{doneCount} Done</span>
                <span>{learningCount} Learning</span>
                <span>{roadmap.nodes.length - doneCount} Left</span>
              </div>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {[
              { id: 'roadmap' as const, label: 'Roadmap Diagram', icon: Map },
              { id: 'projects' as const, label: 'Projects', icon: FolderGit2 },
              { id: 'cheatsheet' as const, label: 'Cheat Sheet', icon: FileCode2 },
              { id: 'flashcards' as const, label: 'Flashcards', icon: Sparkles },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-yellow-300 border-slate-900 dark:bg-yellow-300 dark:text-slate-950'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-10">
        {activeTab === 'roadmap' && (
          <RoadmapCanvas
            roadmap={roadmap}
            beginnerOnly={beginnerOnly}
            onToggleBeginner={() => setBeginnerOnly((b) => !b)}
            onSelectNode={(n) => setSelectedNode(n)}
            selectedNodeId={selectedNode?.id}
          />
        )}
        {activeTab === 'projects' && <RoadmapProjectsTab roadmap={roadmap} />}
        {activeTab === 'cheatsheet' && <RoadmapCheatSheetTab roadmap={roadmap} />}
        {activeTab === 'flashcards' && <RoadmapFlashcardsTab roadmap={roadmap} />}

        {/* Related Roadmaps & FAQs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-xl font-extrabold font-casual mb-4">Frequently Asked Questions</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {roadmap.faqs.map((f, i) => (
                <div key={i} className="py-3">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between text-left font-bold text-sm py-1"
                  >
                    <span>{f.question}</span>
                    <ChevronDown className={`h-4 w-4 transition ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {f.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-xl font-extrabold font-casual mb-3">Related Trails</h2>
            <div className="space-y-2.5">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={rel.kind === 'best-practice' ? `/best-practices/${rel.slug}` : `/r/${rel.slug}`}
                  className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-slate-900 dark:hover:border-yellow-300 transition"
                >
                  <div className="font-bold text-sm">{rel.title}</div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{rel.tagline}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Topic Drawer & Share Modal */}
      <TopicDrawer
        roadmap={roadmap}
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onNavigateNode={(n) => setSelectedNode(n)}
      />
      <ShareModal open={shareOpen} roadmap={roadmap} onClose={() => setShareOpen(false)} />
    </div>
  );
}
