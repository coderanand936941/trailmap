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
  Sliders,
  X,
  CalendarDays,
  ArrowRight,
  Check,
  BookOpen,
  BookMarked,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { RoadmapCanvas } from '../components/roadmap/RoadmapCanvas';
import { TopicDrawer } from '../components/roadmap/TopicDrawer';
import { ShareModal } from '../components/roadmap/ShareModal';
import { RoadmapCheatSheetTab, RoadmapFlashcardsTab, RoadmapProjectsTab } from '../components/roadmap/RoadmapSubViews';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { downloadRoadmapSvg, downloadTextFile } from '../utils/exportHelpers';
import { fetchTopicPack } from '../utils/useKnowledgePack';
import type { RoadmapNode } from '../types/trailmap';

export function RoadmapDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { catalog } = useCatalog();
  const { learner, toggleFavorite, toggleSubscribe, setNodeStatus, setRoadmapPersonalization } = useLearner();
  const { pushToast } = useToast();

  const roadmap = catalog.roadmaps.find((r) => r.slug === slug);
  const [activeTab, setActiveTab] = useState<'roadmap' | 'projects' | 'cheatsheet' | 'flashcards'>('roadmap');
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [selectedNode, setSelectedNode] = useState<RoadmapNode | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [introOpen, setIntroOpen] = useState(false);
  const [goalInput, setGoalInput] = useState('');
  const [levelInput, setLevelInput] = useState('Beginner');

  useEffect(() => {
    setSelectedNode(null);
    setActiveTab('roadmap');
    if (slug) void fetchTopicPack(slug);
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
        <p className="text-sm text-slate-500">This roadmap slug doesn’t exist yet—browse our active trails below!</p>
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
  const remainingNodes = roadmap.nodes.filter(
    (n) => !n.crossLinkSlug && statuses[n.id] !== 'done' && statuses[n.id] !== 'skipped'
  );
  const nextRecommended =
    remainingNodes.find((n) => n.recommendation === 'recommended') || remainingNodes[0] || null;
  const remainingHours = remainingNodes.reduce((s, n) => s + (n.estimatedHours || 2), 0);
  const weeksToFinish = Math.max(1, Math.ceil(remainingHours / Math.max(2, hoursPerWeek)));

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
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

      {/* Roadmap Page Header (Crisp roadmap.sh White Surface + Underlined Tabs) */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-6 space-y-5">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/roadmaps"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-950 dark:text-slate-300 dark:hover:text-yellow-300"
            >
              <ArrowLeft className="h-4 w-4" /> All Roadmaps
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const added = toggleFavorite(roadmap.slug);
                  pushToast({ title: added ? 'Added to favorites!' : 'Removed from favorites' });
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  isFav
                    ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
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
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  isSub
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                {isSub ? 'Tracking' : 'Subscribe'}
              </button>

              <Link
                to={`/compare?a=${roadmap.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <GitCompare className="h-3.5 w-3.5" /> Compare
              </Link>

              <Link
                to={`/ebooks/track-${roadmap.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-yellow-300 dark:text-white px-2.5 py-1.5 text-xs font-bold hover:opacity-90"
              >
                <BookMarked className="h-3.5 w-3.5" /> E-Book
              </Link>

              <button
                onClick={() => {
                  downloadRoadmapSvg(roadmap, statuses);
                  pushToast({ title: 'Downloaded SVG diagram!' });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#facc15] hover:bg-yellow-300 px-3 py-1.5 text-xs font-bold text-slate-950"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </button>

              <button
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#facc15] hover:bg-yellow-300 px-3 py-1.5 text-xs font-bold text-slate-950"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>

              <LangSwitcher />
            </div>
          </div>

          {/* Title & Compact Progress Pill */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {roadmap.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5">
                {roadmap.tagline}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono-code bg-slate-100 dark:bg-slate-800/80 px-3.5 py-2 rounded-lg shrink-0">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {doneCount} / {roadmap.nodes.length} Done
              </span>
              <div className="w-24 h-2 rounded-full bg-slate-300 dark:bg-slate-700 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{pct}%</span>
            </div>
          </div>

          {/* Underlined Tabs + Personalize Button (matching roadmap.sh) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-transparent">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar whitespace-nowrap max-w-full">
              {[
                { id: 'roadmap' as const, label: 'Roadmap', icon: Map },
                { id: 'projects' as const, label: 'Projects', icon: FolderGit2 },
                { id: 'cheatsheet' as const, label: 'Cheat Sheet', icon: FileCode2 },
                { id: 'flashcards' as const, label: 'Flashcards', icon: Sparkles },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 pb-3 text-sm font-semibold border-b-2 transition -mb-px ${
                      activeTab === tab.id
                        ? 'border-slate-950 text-slate-950 dark:border-yellow-300 dark:text-yellow-300'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-2">
              <button
                onClick={() => setPlannerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/40 text-blue-700 dark:text-yellow-300 px-3 py-1.5 text-xs font-bold hover:bg-blue-100"
              >
                <CalendarDays className="h-3.5 w-3.5" /> Study Plan ({weeksToFinish}w)
              </button>
              <button
                onClick={() => {
                  const existing = learner.personalizedTracks?.[roadmap.slug];
                  if (existing) {
                    setLevelInput(existing.level);
                    setGoalInput(existing.goal);
                  }
                  setPersonalizeOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Sliders className="h-3.5 w-3.5 text-purple-600" /> Personalize
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pt-5 space-y-5">
        {/* Milestone Progress Bar (Getting Started -> Halfway -> Almost There -> Complete) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 font-bold">
            <span className="px-2 py-0.5 rounded bg-yellow-300 text-slate-950">
              {pct === 0
                ? 'Getting Started'
                : pct < 50
                ? 'Building Momentum'
                : pct < 85
                ? 'Halfway There'
                : pct < 100
                ? 'Almost Complete'
                : 'Trail Mastered!'}
            </span>
            <span className="font-mono-code text-slate-600 dark:text-slate-300">
              {doneCount} / {roadmap.nodes.length} ({pct}%) · {learningCount} Active · ~{remainingHours}h left
            </span>
          </div>
          <button
            onClick={() => setIntroOpen((o) => !o)}
            className="font-bold text-slate-600 dark:text-slate-300 hover:underline inline-flex items-center gap-1"
          >
            What is {roadmap.title}? <ChevronDown className={`h-3.5 w-3.5 transition ${introOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Up Next Spotlight Card */}
        {nextRecommended && activeTab === 'roadmap' && (
          <div className="rounded-2xl border-2 border-slate-900 dark:border-yellow-300/40 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
            <div className="space-y-1 min-w-0">
              <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-yellow-300">
                <Sparkles className="h-3.5 w-3.5" /> Up Next Recommended · अगला टॉपिक
                <span className="text-slate-300 font-mono-code lowercase">
                  (~{nextRecommended.estimatedHours || 2}h)
                </span>
              </div>
              <div className="text-base sm:text-lg font-extrabold font-casual truncate">
                {nextRecommended.title}
              </div>
              <p className="text-xs text-slate-300 line-clamp-1">{nextRecommended.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                to={`/topic/${roadmap.slug}/${nextRecommended.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-3.5 py-2 text-xs font-extrabold transition"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read 2-Page Guide + Video <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                onClick={() => setSelectedNode(nextRecommended)}
                className="rounded-xl border border-slate-600 hover:bg-slate-800 px-3 py-2 text-xs font-bold"
              >
                Open Drawer
              </button>
              <button
                onClick={() => {
                  const xp = setNodeStatus(roadmap.slug, nextRecommended.id, 'done', nextRecommended.title);
                  pushToast({ title: `"${nextRecommended.title}" Done! +${xp || 25} XP`, tone: 'xp' });
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-2 text-xs font-extrabold"
              >
                <Check className="h-3.5 w-3.5" /> Done (+25 XP)
              </button>
            </div>
          </div>
        )}

        {introOpen && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {roadmap.description}
            {learner.personalizedTracks?.[roadmap.slug]?.goal && (
              <div className="mt-2 text-xs font-bold text-purple-600">
                Your Personal Goal ({learner.personalizedTracks[roadmap.slug].level}):{' '}
                {learner.personalizedTracks[roadmap.slug].goal}
              </div>
            )}
          </div>
        )}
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

      {/* Personalize Modal */}
      {personalizeOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPersonalizeOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Personalize Roadmap"
            className="w-full max-w-md rounded-2xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold font-casual">Personalize {roadmap.title}</h3>
              <button onClick={() => setPersonalizeOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-500 block mb-1">Experience Level</label>
                <div className="flex gap-2">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelInput(lvl)}
                      className={`flex-1 py-2 rounded-xl border font-bold ${
                        levelInput === lvl ? 'bg-slate-900 text-yellow-300 border-slate-900' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-500 block mb-1">Your Focus / Target Goal</label>
                <textarea
                  rows={3}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="e.g., Preparing for Frontend interviews in 6 weeks..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setBeginnerOnly(false);
                  setRoadmapPersonalization(roadmap.slug, 'Beginner', '');
                  setPersonalizeOpen(false);
                  pushToast({ title: 'Reset personalization' });
                }}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold"
              >
                Reset
              </button>
              <button
                onClick={() => {
                  setRoadmapPersonalization(roadmap.slug, levelInput, goalInput);
                  setBeginnerOnly(levelInput === 'Beginner');
                  setPersonalizeOpen(false);
                  pushToast({ title: `Personalized for ${levelInput} focus!`, tone: 'xp' });
                }}
                className="rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
              >
                Apply Personalization
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Study Planner Modal */}
      {plannerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPlannerOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Weekly Study Planner"
            className="w-full max-w-lg rounded-2xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold font-casual flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-blue-600" /> {roadmap.title} Weekly Study Plan
              </h3>
              <button onClick={() => setPlannerOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="text-slate-500 font-bold">Remaining Scope</div>
                <div className="text-base font-extrabold mt-0.5">
                  {remainingNodes.length} topics · ~{remainingHours} hours
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-500 font-bold">Estimated Finish</div>
                <div className="text-base font-extrabold text-emerald-600 mt-0.5">
                  ~{weeksToFinish} week{weeksToFinish > 1 ? 's' : ''}
                </div>
              </div>
            </div>

            <div className="text-xs space-y-1.5">
              <label className="font-bold text-slate-600 dark:text-slate-300">
                Study Pace ({hoursPerWeek} hrs / week):
              </label>
              <div className="flex gap-2">
                {[5, 8, 12, 20].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setHoursPerWeek(hrs)}
                    className={`flex-1 py-2 rounded-xl border font-bold ${
                      hoursPerWeek === hrs
                        ? 'bg-slate-900 text-yellow-300 border-slate-900'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {hrs}h/wk
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-52 overflow-y-auto space-y-2 text-xs">
              {Array.from({ length: Math.min(weeksToFinish, 6) }, (_, wk) => {
                const perWeek = Math.max(1, Math.ceil(remainingNodes.length / weeksToFinish));
                const slice = remainingNodes.slice(wk * perWeek, (wk + 1) * perWeek);
                if (!slice.length) return null;
                return (
                  <div key={wk} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                    <div className="font-extrabold text-blue-600 dark:text-yellow-300">
                      Week {wk + 1} ({slice.length} topics)
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {slice.map((n) => n.title).join(' · ')}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  const md = [
                    `# ${roadmap.title} — ${weeksToFinish}-Week Study Plan (${hoursPerWeek}h/wk)`,
                    `Remaining topics: ${remainingNodes.length} (~${remainingHours}h)`,
                    '',
                    ...remainingNodes.map((n, i) => `- [ ] Step ${i + 1}: ${n.title} (~${n.estimatedHours || 2}h)`),
                  ].join('\n');
                  downloadTextFile(`${roadmap.slug}-study-plan.md`, md);
                  pushToast({ title: 'Downloaded Markdown study plan!' });
                }}
                className="rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
              >
                Download Plan (.md)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
