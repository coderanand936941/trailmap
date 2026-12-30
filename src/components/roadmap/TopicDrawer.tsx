import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Check,
  Clock,
  SkipForward,
  RotateCcw,
  ExternalLink,
  BookOpen,
  StickyNote,
  Sparkles,
  Copy,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  Maximize2,
  Download,
  AlertTriangle,
  Rocket,
  Table2,
  HelpCircle,
  CheckCircle2,
  Play,
} from 'lucide-react';
import type { NodeStatus, Roadmap, RoadmapNode } from '../../types/trailmap';
import { useLearner } from '../../store/useLearnerStore';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import { useTopicDeepDive } from '../../utils/useKnowledgePack';
import { BilingualBlock, exportTopicStudyMarkdown, renderFormattedText, showEn, showHi } from '../../utils/topicMarkdown';
import { LangSwitcher } from '../common/LangSwitcher';
import { YouTubeEmbedCard } from '../common/YouTubeEmbedCard';
import { AudioReaderControl } from '../common/AudioReaderControl';
import { inferPlaygroundMode, savePlaygroundDraft } from '../../utils/playgroundLabs';

export function TopicDrawer({
  roadmap,
  node,
  onClose,
  onNavigateNode,
}: {
  roadmap: Roadmap;
  node: RoadmapNode | null;
  onClose: () => void;
  onNavigateNode: (nextNode: RoadmapNode) => void;
}) {
  const { catalog } = useCatalog();
  const { learner, getNodeStatus, setNodeStatus, saveNote } = useLearner();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<'guide' | 'resources' | 'notes' | 'flashcards'>('guide');
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);
  const { article, loading } = useTopicDeepDive(roadmap.slug, node?.id);

  useEffect(() => {
    setFlippedIdx(null);
  }, [node?.id]);

  if (!node) return null;

  const lang = learner.preferredLang || 'both';
  const status = getNodeStatus(roadmap.slug, node.id);
  const noteText = learner.notes[`${roadmap.slug}:${node.id}`] ?? '';
  const idx = roadmap.nodes.findIndex((n) => n.id === node.id);
  const prevNode = idx > 0 ? roadmap.nodes[idx - 1] : null;
  const nextNode = idx >= 0 && idx < roadmap.nodes.length - 1 ? roadmap.nodes[idx + 1] : null;

  const publishedVideos = catalog.videoSlots.filter(
    (v) =>
      v.status === 'published' &&
      Boolean(v.publishedUrl?.trim()) &&
      (v.topicId === node.id || (!v.topicId && v.roadmapSlug === roadmap.slug && idx === 0))
  );

  const handleSetStatus = (next: NodeStatus) => {
    const xp = setNodeStatus(roadmap.slug, node.id, next, node.title);
    if (xp > 0) {
      pushToast({
        title: `"${node.title}" marked ${next === 'done' ? 'Done' : 'Learning'}! +${xp} XP`,
        tone: 'xp',
      });
    } else {
      pushToast({ title: `Status set to ${next}`, tone: 'info' });
    }
  };

  const activeSnippet = article?.codeExample?.code || node.snippet;

  const copySnippet = () => {
    if (!activeSnippet) return;
    navigator.clipboard?.writeText(activeSnippet);
    pushToast({ title: 'Code snippet copied!' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        role="dialog"
        aria-label={node.title}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full shadow-2xl border-l-2 border-slate-900 dark:border-slate-700 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Tabs + Expand Full Page + Close */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1 text-xs font-bold overflow-x-auto">
            {(
              [
                { id: 'guide', label: lang === 'hi' ? 'गाइड (1-2 पेज)' : '2-Page Guide', icon: BookOpen },
                { id: 'resources', label: lang === 'hi' ? 'वीडियो व लिंक्स' : 'Videos & Links', icon: PlayCircle },
                { id: 'flashcards', label: lang === 'hi' ? 'इंटरव्यू / Q&A' : 'Quick Check', icon: Sparkles },
                { id: 'notes', label: lang === 'hi' ? 'मेरे नोट्स' : 'Notes', icon: StickyNote },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition ${
                    tab === item.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" /> {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {article && (
              <button
                onClick={() => {
                  exportTopicStudyMarkdown(article);
                  pushToast({ title: 'Downloaded bilingual .md study sheet!' });
                }}
                className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                title="Download 2-Page Study Sheet (.md)"
              >
                <Download className="h-4 w-4" />
              </button>
            )}
            <Link
              to={`/topic/${roadmap.slug}/${node.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-yellow-300 text-yellow-300 dark:text-slate-950 px-2.5 py-1.5 text-[11px] font-extrabold hover:opacity-90"
              title="Open Full 2-Page Deep-Dive Reader"
            >
              <Maximize2 className="h-3 w-3" /> Full Page
            </Link>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              aria-label="Close topic drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Status Selector + Bilingual Language Switcher */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'pending', label: 'Pending', icon: RotateCcw, cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
                { id: 'learning', label: 'Learning', icon: Clock, cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
                { id: 'done', label: 'Done (+25 XP)', icon: Check, cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
                { id: 'skipped', label: 'Skip', icon: SkipForward, cls: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = status === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => handleSetStatus(btn.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                    active
                      ? `${btn.cls} border-slate-900 dark:border-yellow-300 ring-2 ring-slate-900/10`
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {btn.label}
                </button>
              );
            })}
          </div>
          <LangSwitcher />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Header Title & Badges */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  node.recommendation === 'alternative'
                    ? 'bg-emerald-100 text-emerald-800'
                    : node.recommendation === 'optional'
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-violet-100 text-violet-800'
                }`}
              >
                {node.recommendation === 'alternative'
                  ? 'Alternative Option'
                  : node.recommendation === 'optional'
                  ? 'Order Flexible'
                  : 'Recommended'}
              </span>
              {node.beginnerFriendly && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-yellow-200 text-slate-900">
                  Beginner Friendly
                </span>
              )}
              {article && (
                <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {article.difficulty} · ~{article.readTimeMinutes}m read
                </span>
              )}
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-casual">
              {showEn(lang) ? node.title : article?.title.hi || node.title}
            </h2>
            {lang === 'both' && article?.title.hi && article.title.hi !== node.title && (
              <p className="text-sm font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                {article.title.hi}
              </p>
            )}
            {article && (
              <div className="mt-3">
                <AudioReaderControl
                  textEn={`${article.title.en}. ${article.introduction.en} ${article.howItWorks.en}`}
                  textHi={`${article.title.hi}. ${article.introduction.hi} ${article.howItWorks.hi}`}
                />
              </div>
            )}
          </div>

          {tab === 'guide' && (
            <div className="space-y-6">
              {loading && !article && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500">
                  Loading 1–2 page bilingual deep-dive guide...
                </div>
              )}

              {article ? (
                <>
                  {/* 1. Detailed Introduction */}
                  <section className="space-y-2.5">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-blue-600 dark:text-yellow-300">
                      1. Detailed Introduction / विस्तृत परिचय
                    </h3>
                    <BilingualBlock text={article.introduction} lang={lang} />
                  </section>

                  {/* 2. Verified YouTube Video Tutorials right inside the guide */}
                  {article.youtubeVideos.length > 0 && (
                    <section className="space-y-2.5">
                      <YouTubeEmbedCard videos={article.youtubeVideos} preferredLang={lang} />
                    </section>
                  )}

                  {/* 3. How It Works Under the Hood */}
                  <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      2. How It Works / यह अंदर से कैसे काम करता है
                    </h3>
                    <BilingualBlock text={article.howItWorks} lang={lang} />
                  </section>

                  {/* 4. Step-by-Step How to Use It */}
                  <section className="space-y-3">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                      3. How to Use It Step-by-Step / उपयोग करने के चरण
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      {showEn(lang) && (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                          {lang === 'both' && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                              🇬🇧 Practical Steps (EN)
                            </span>
                          )}
                          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            {article.howToUseSteps.en.map((step, i) => (
                              <li key={i} className="leading-relaxed">
                                <span className="inline">{renderFormattedText(step)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                      {showHi(lang) && (
                        <div className="rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10 p-4 space-y-2">
                          {lang === 'both' && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-950">
                              🇮🇳 प्रैक्टिकल स्टेप्स (हिंदी)
                            </span>
                          )}
                          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                            {article.howToUseSteps.hi.map((step, i) => (
                              <li key={i} className="leading-relaxed">
                                <span className="inline">{renderFormattedText(step)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 5. Practical Code / CLI Example */}
                  {activeSnippet && (
                    <section className="space-y-2">
                      <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
                        <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-300">
                          <span className="font-mono-code font-bold">
                            {showEn(lang) ? article.codeExample.title.en : article.codeExample.title.hi}
                          </span>
                          <div className="flex items-center gap-3 shrink-0">
                            <Link
                              to="/playground"
                              onClick={() => {
                                savePlaygroundDraft({
                                  title: `${node.title} — ${article.codeExample.title.en}`,
                                  roadmapSlug: roadmap.slug,
                                  mode: inferPlaygroundMode(article.codeExample.lang, activeSnippet),
                                  code: activeSnippet,
                                });
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-bold"
                            >
                              <Play className="h-3 w-3" /> Run in Playground
                            </Link>
                            <button
                              onClick={copySnippet}
                              className="inline-flex items-center gap-1 text-yellow-300 hover:text-yellow-200 font-semibold"
                            >
                              <Copy className="h-3.5 w-3.5" /> Copy
                            </button>
                          </div>
                        </div>
                        <pre className="p-3.5 text-xs font-mono-code overflow-x-auto leading-relaxed">
                          <code>{activeSnippet}</code>
                        </pre>
                      </div>
                      <BilingualBlock text={article.codeExample.explanation} lang={lang} className="text-xs" />
                    </section>
                  )}

                  {/* 6. Real-World Use Cases & Common Pitfalls */}
                  <section className="grid grid-cols-1 gap-3">
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/10 p-4 space-y-2">
                      <h4 className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Real-World Use Cases / असली उपयोग
                      </h4>
                      {showEn(lang) && (
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc list-inside">
                          {article.useCases.en.map((u, i) => <li key={i}>{u}</li>)}
                        </ul>
                      )}
                      {showHi(lang) && (
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 list-disc list-inside pt-1.5 border-t border-emerald-200/60 dark:border-emerald-900/30">
                          {article.useCases.hi.map((u, i) => <li key={i}>{u}</li>)}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/10 p-4 space-y-2">
                      <h4 className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4" /> Common Pitfalls / ध्यान रखने योग्य गलतियाँ
                      </h4>
                      {showEn(lang) && (
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc list-inside">
                          {article.pitfalls.en.map((p, i) => <li key={i}>{p}</li>)}
                        </ul>
                      )}
                      {showHi(lang) && (
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 list-disc list-inside pt-1.5 border-t border-rose-200/60 dark:border-rose-900/30">
                          {article.pitfalls.hi.map((p, i) => <li key={i}>{p}</li>)}
                        </ul>
                      )}
                    </div>
                  </section>

                  {/* 7. Quick Cheatsheet Table */}
                  {article.cheatsheet.length > 0 && (
                    <section className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-extrabold flex items-center gap-1.5">
                        <Table2 className="h-4 w-4 text-blue-600" /> Quick Cheatsheet / त्वरित संदर्भ
                      </div>
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                        {article.cheatsheet.map((row, i) => (
                          <div key={i} className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <div className="sm:col-span-4 font-mono-code font-bold text-slate-900 dark:text-yellow-300">
                              {row.commandOrConcept}
                            </div>
                            <div className="sm:col-span-8 space-y-1 text-slate-600 dark:text-slate-300">
                              {showEn(lang) && <div>{row.meaning.en}</div>}
                              {showHi(lang) && <div className="text-amber-700 dark:text-amber-300">{row.meaning.hi}</div>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* 8. Extras: Mini Challenge & Open Full 2-Page View */}
                  <section className="rounded-2xl border-2 border-slate-900 dark:border-yellow-300/60 bg-yellow-50 dark:bg-slate-950 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-slate-900 dark:text-yellow-300">
                        <Rocket className="h-4 w-4 text-blue-600" /> Hands-On Mini Challenge / प्रैक्टिकल टास्क
                      </h4>
                      <Link
                        to={`/topic/${roadmap.slug}/${node.id}`}
                        onClick={onClose}
                        className="text-[11px] font-extrabold text-blue-600 dark:text-yellow-300 hover:underline"
                      >
                        Open Full Page Mode →
                      </Link>
                    </div>
                    <BilingualBlock text={article.miniChallenge} lang={lang} />
                  </section>
                </>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {node.description}
                </p>
              )}
            </div>
          )}

          {tab === 'resources' && (
            <div className="space-y-5">
              {/* Published Creator Studio Video (when added in Admin) */}
              {publishedVideos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <PlayCircle className="h-4 w-4 text-blue-600" /> Creator Walkthrough Video
                  </h3>
                  {publishedVideos.map((vid) => {
                    const url = vid.publishedUrl || '';
                    const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
                    const embedUrl = isYoutube
                      ? url.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
                      : url.startsWith('http')
                      ? url
                      : `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}`;
                    return (
                      <div key={vid.id} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-950">
                        {isYoutube ? (
                          <iframe src={embedUrl} title={vid.title} className="w-full aspect-video" allowFullScreen />
                        ) : (
                          <video src={embedUrl} controls className="w-full aspect-video" />
                        )}
                        <div className="px-3 py-2 text-xs font-semibold text-white bg-slate-900">
                          {vid.title}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Verified YouTube Video Playlist for this Topic */}
              {article && article.youtubeVideos.length > 0 && (
                <YouTubeEmbedCard videos={article.youtubeVideos} preferredLang={lang} />
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Free Curated Resources ({node.resources.length})
                </h3>
                <div className="space-y-2">
                  {node.resources.map((res, rIdx) => {
                    const isInternal = res.url.startsWith('/');
                    const content = (
                      <>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-900 text-yellow-300 shrink-0">
                            {res.type}
                          </span>
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-yellow-300">
                            {res.title}
                          </span>
                        </div>
                        <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" />
                      </>
                    );
                    return isInternal ? (
                      <Link
                        key={rIdx}
                        to={res.url}
                        onClick={onClose}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-slate-800/80 transition group"
                      >
                        {content}
                      </Link>
                    ) : (
                      <a
                        key={rIdx}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-slate-800/80 transition group"
                      >
                        {content}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'flashcards' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Click cards to verify mastery & review bilingual interview questions before marking Done!
              </p>
              {(article?.interviewQa || []).map((qa, qIdx) => {
                const isFlipped = flippedIdx === qIdx;
                return (
                  <button
                    key={qIdx}
                    onClick={() => setFlippedIdx(isFlipped ? null : qIdx)}
                    className={`w-full text-left rounded-xl border-2 p-4 transition space-y-2 ${
                      isFlipped
                        ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-900 dark:border-slate-700 bg-yellow-50/60 dark:bg-slate-800'
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5" />
                      {isFlipped ? 'Model Answer (Click to collapse)' : `Interview Card #${qIdx + 1} (Click to reveal answer)`}
                    </div>
                    {!isFlipped ? (
                      <div className="space-y-1 text-sm font-bold text-slate-900 dark:text-white">
                        {showEn(lang) && <div>{qa.q.en}</div>}
                        {showHi(lang) && <div className="text-amber-700 dark:text-amber-300 text-xs">{qa.q.hi}</div>}
                      </div>
                    ) : (
                      <div className="space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                        {showEn(lang) && <div className="font-semibold">{qa.a.en}</div>}
                        {showHi(lang) && <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{qa.a.hi}</div>}
                      </div>
                    )}
                  </button>
                );
              })}

              {!article && (node.flashcards ?? []).map((fc, fIdx) => {
                const isFlipped = flippedIdx === fIdx;
                return (
                  <button
                    key={fIdx}
                    onClick={() => setFlippedIdx(isFlipped ? null : fIdx)}
                    className={`w-full text-left rounded-xl border-2 p-4 transition ${
                      isFlipped
                        ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-900 dark:border-slate-700 bg-yellow-50/60 dark:bg-slate-800'
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isFlipped ? 'Answer (Click to flip back)' : `Flashcard #${fIdx + 1} (Click to reveal)`}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {isFlipped ? fc.answer : fc.question}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Personal Markdown Notes (auto-synced to Cloud when signed in)
                </span>
                <button
                  onClick={() => {
                    saveNote(
                      roadmap.slug,
                      node.id,
                      `${noteText}${noteText ? '\n\n' : ''}### Summary (${new Date().toLocaleDateString()})\n- Key takeaway: `
                    );
                    pushToast({ title: 'Template inserted into notes' });
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  + Insert template
                </button>
              </div>
              <textarea
                rows={12}
                value={noteText}
                onChange={(e) => saveNote(roadmap.slug, node.id, e.target.value)}
                placeholder={`Write your own mental model, Hindi/English summary, or CLI commands for "${node.title}"...`}
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm font-mono-code text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Footer: Prev / Next topic */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-2">
          <button
            disabled={!prevNode}
            onClick={() => prevNode && onNavigateNode(prevNode)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:bg-white dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="truncate max-w-[140px]">{prevNode?.title || 'Start'}</span>
          </button>
          <button
            disabled={!nextNode}
            onClick={() => nextNode && onNavigateNode(nextNode)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 text-yellow-300 dark:bg-yellow-300 dark:text-slate-950 disabled:opacity-40 hover:opacity-90"
          >
            <span className="truncate max-w-[140px]">{nextNode?.title || 'End'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </div>
  );
}
