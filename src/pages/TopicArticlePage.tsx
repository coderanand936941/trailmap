import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  SkipForward,
  RotateCcw,
  Download,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Rocket,
  HelpCircle,
  Table2,
  BookOpen,
  Play,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { useTopicDeepDive } from '../utils/useKnowledgePack';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { YouTubeEmbedCard } from '../components/common/YouTubeEmbedCard';
import { AudioReaderControl } from '../components/common/AudioReaderControl';
import { inferPlaygroundMode, savePlaygroundDraft } from '../utils/playgroundLabs';
import { BilingualBlock, exportTopicStudyMarkdown, renderFormattedText, showEn, showHi } from '../utils/topicMarkdown';
import type { NodeStatus } from '../types/trailmap';

export function TopicArticlePage() {
  const { roadmapSlug = '', nodeId = '' } = useParams<{ roadmapSlug: string; nodeId: string }>();
  const { catalog } = useCatalog();
  const { learner, getNodeStatus, setNodeStatus, saveNote } = useLearner();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const roadmap = catalog.roadmaps.find((r) => r.slug === roadmapSlug);
  const node = roadmap?.nodes.find((n) => n.id === nodeId);
  const { article, loading } = useTopicDeepDive(roadmapSlug, nodeId);
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [roadmapSlug, nodeId]);

  if (!roadmap || !node) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="text-2xl font-extrabold font-casual">Topic Not Found</h1>
        <Link to="/roadmaps" className="text-sm font-bold text-blue-600 underline">
          ← Browse All Roadmaps
        </Link>
      </div>
    );
  }

  const lang = learner.preferredLang || 'both';
  const status = getNodeStatus(roadmap.slug, node.id);
  const noteText = learner.notes[`${roadmap.slug}:${node.id}`] ?? '';
  const idx = roadmap.nodes.findIndex((n) => n.id === node.id);
  const prevNode = idx > 0 ? roadmap.nodes[idx - 1] : null;
  const nextNode = idx >= 0 && idx < roadmap.nodes.length - 1 ? roadmap.nodes[idx + 1] : null;

  const handleSetStatus = (next: NodeStatus) => {
    const xp = setNodeStatus(roadmap.slug, node.id, next, node.title);
    if (xp > 0) pushToast({ title: `Marked ${next}! +${xp} XP`, tone: 'xp' });
    else pushToast({ title: `Status set to ${next}`, tone: 'info' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {/* Top Hero Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-7 px-4">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/r/${roadmap.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-yellow-300"
            >
              <ArrowLeft className="h-4 w-4" /> Back to {roadmap.title} Diagram ({idx + 1}/{roadmap.nodes.length})
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {article && (
                <AudioReaderControl
                  textEn={`${article.title.en}. ${article.introduction.en} ${article.howItWorks.en}`}
                  textHi={`${article.title.hi}. ${article.introduction.hi} ${article.howItWorks.hi}`}
                />
              )}
              <LangSwitcher />
              {article && (
                <button
                  onClick={() => {
                    exportTopicStudyMarkdown(article);
                    pushToast({ title: 'Downloaded 2-page Markdown study sheet!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-yellow-300 text-yellow-300 dark:text-slate-950 px-3.5 py-1.5 text-xs font-extrabold"
                >
                  <Download className="h-3.5 w-3.5" /> Study Sheet (.md)
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-800 uppercase text-[11px]">
                  {node.groupTitle || node.phaseLabel || roadmap.category}
                </span>
                {article && (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono-code">
                    {article.difficulty} · ~{article.readTimeMinutes} min read
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">{node.title}</h1>
              {lang !== 'en' && article?.title.hi && (
                <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{article.title.hi}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'pending', label: 'Pending', icon: RotateCcw },
                  { id: 'learning', label: 'Learning (+10 XP)', icon: Clock },
                  { id: 'done', label: 'Done (+25 XP)', icon: Check },
                  { id: 'skipped', label: 'Skip', icon: SkipForward },
                ] as const
              ).map((b) => {
                const Icon = b.icon;
                const active = status === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => handleSetStatus(b.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition ${
                      active
                        ? 'border-slate-900 bg-yellow-300 text-slate-950'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {b.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Reader Body */}
      <div className="max-w-6xl mx-auto px-4 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <article className="lg:col-span-8 space-y-8">
          {loading && !article ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-10 text-center text-sm font-bold">
              Loading full bilingual study material...
            </div>
          ) : article ? (
            <>
              <section id="sec-intro" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
                <h2 className="text-xl font-extrabold font-casual flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" /> 1. Detailed Introduction & Context / विस्तृत परिचय
                </h2>
                <BilingualBlock text={article.introduction} lang={lang} />
              </section>

              {article.youtubeVideos.length > 0 && (
                <section id="sec-videos">
                  <YouTubeEmbedCard videos={article.youtubeVideos} preferredLang={lang} />
                </section>
              )}

              <section id="sec-how" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
                <h2 className="text-xl font-extrabold font-casual">
                  2. How It Works Under the Hood / यह कैसे काम करता है
                </h2>
                <BilingualBlock text={article.howItWorks} lang={lang} />
              </section>

              <section id="sec-steps" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <h2 className="text-xl font-extrabold font-casual">
                  3. Step-by-Step How to Use It / स्टेप-बाय-स्टेप उपयोग गाइड
                </h2>
                {showEn(lang) && (
                  <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    {article.howToUseSteps.en.map((s, i) => (
                      <li key={i} className="leading-relaxed">
                        <span className="inline">{renderFormattedText(s)}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {showHi(lang) && (
                  <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/80 dark:border-amber-900/40 p-4">
                    <div className="text-xs font-extrabold uppercase text-amber-800 dark:text-amber-300 mb-2">
                      🇮🇳 हिंदी स्टेप्स (Step-by-Step Guide)
                    </div>
                    <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-800 dark:text-slate-200">
                      {article.howToUseSteps.hi.map((s, i) => (
                        <li key={i} className="leading-relaxed">
                          <span className="inline">{renderFormattedText(s)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>

              <section id="sec-code" className="space-y-3">
                <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-slate-950 text-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs">
                    <span className="font-mono-code font-bold text-yellow-300">
                      4. {showEn(lang) ? article.codeExample.title.en : article.codeExample.title.hi}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <Link
                        to="/playground"
                        onClick={() =>
                          savePlaygroundDraft({
                            title: `${node?.title || 'Topic'} — ${article.codeExample.title.en}`,
                            roadmapSlug,
                            mode: inferPlaygroundMode(article.codeExample.lang, article.codeExample.code),
                            code: article.codeExample.code,
                          })
                        }
                        className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-bold"
                      >
                        <Play className="h-3.5 w-3.5" /> Run in Playground
                      </Link>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(article.codeExample.code);
                          pushToast({ title: 'Code copied!' });
                        }}
                        className="inline-flex items-center gap-1 text-yellow-300 font-bold"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono-code overflow-x-auto leading-relaxed">
                    <code>{article.codeExample.code}</code>
                  </pre>
                </div>
                <BilingualBlock text={article.codeExample.explanation} lang={lang} />
              </section>

              <section id="sec-cases" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <h3 className="font-extrabold text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> Real-World Use Cases / उपयोग
                  </h3>
                  {showEn(lang) && (
                    <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside text-slate-700 dark:text-slate-300">
                      {article.useCases.en.map((u, i) => <li key={i}>{u}</li>)}
                    </ul>
                  )}
                  {showHi(lang) && (
                    <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200">
                      {article.useCases.hi.map((u, i) => <li key={i}>{u}</li>)}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <h3 className="font-extrabold text-sm text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" /> Pitfalls to Avoid / सामान्य गलतियाँ
                  </h3>
                  {showEn(lang) && (
                    <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside text-slate-700 dark:text-slate-300">
                      {article.pitfalls.en.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  )}
                  {showHi(lang) && (
                    <ul className="space-y-1.5 text-xs sm:text-sm list-disc list-inside pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200">
                      {article.pitfalls.hi.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  )}
                </div>
              </section>

              {article.cheatsheet.length > 0 && (
                <section id="sec-cheat" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <div className="px-5 py-3 bg-slate-100 dark:bg-slate-800 font-extrabold text-sm flex items-center gap-2">
                    <Table2 className="h-4 w-4 text-blue-600" /> Quick Cheatsheet / शॉर्ट-रेफरेंस टेबल
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs sm:text-sm">
                    {article.cheatsheet.map((row, i) => (
                      <div key={i} className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <div className="sm:col-span-4 font-mono-code font-bold text-slate-900 dark:text-yellow-300">
                          {row.commandOrConcept}
                        </div>
                        <div className="sm:col-span-8 space-y-1">
                          {showEn(lang) && <div>{row.meaning.en}</div>}
                          {showHi(lang) && <div className="text-amber-700 dark:text-amber-300">{row.meaning.hi}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section id="sec-challenge" className="rounded-2xl border-2 border-slate-900 dark:border-yellow-300/60 bg-yellow-50 dark:bg-slate-900 p-6 space-y-3">
                <h2 className="text-lg font-extrabold font-casual flex items-center gap-2">
                  <Rocket className="h-5 w-5 text-blue-600" /> Hands-On Mini Challenge / प्रैक्टिकल टास्क
                </h2>
                <BilingualBlock text={article.miniChallenge} lang={lang} />
              </section>

              <section id="sec-qa" className="space-y-3">
                <h2 className="text-xl font-extrabold font-casual flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-purple-600" /> Interview Questions & Model Answers
                </h2>
                {article.interviewQa.map((qa, i) => {
                  const open = openQaIdx === i;
                  return (
                    <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                      <button
                        onClick={() => setOpenQaIdx(open ? null : i)}
                        className="w-full p-4 text-left font-bold text-sm space-y-1"
                      >
                        {showEn(lang) && <div>Q{i + 1}: {qa.q.en}</div>}
                        {showHi(lang) && <div className="text-xs text-amber-700 dark:text-amber-300">{qa.q.hi}</div>}
                      </button>
                      {open && (
                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm space-y-1.5">
                          {showEn(lang) && <div>{qa.a.en}</div>}
                          {showHi(lang) && <div className="text-emerald-700 dark:text-emerald-300 font-medium">{qa.a.hi}</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            </>
          ) : null}
        </article>

        {/* Sticky Sidebar TOC + Official Docs + Personal Notes */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 sticky top-20">
            <h3 className="font-extrabold text-sm">Topic Sections</h3>
            <nav className="space-y-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <a href="#sec-intro" className="block hover:text-blue-600">1. Detailed Introduction (EN/HI)</a>
              <a href="#sec-videos" className="block hover:text-blue-600">2. Curated YouTube Videos</a>
              <a href="#sec-how" className="block hover:text-blue-600">3. How It Works Internally</a>
              <a href="#sec-steps" className="block hover:text-blue-600">4. Step-by-Step How to Use</a>
              <a href="#sec-code" className="block hover:text-blue-600">5. Production Code Example</a>
              <a href="#sec-cases" className="block hover:text-blue-600">6. Use Cases & Common Pitfalls</a>
              <a href="#sec-cheat" className="block hover:text-blue-600">7. Quick Cheatsheet Table</a>
              <a href="#sec-challenge" className="block hover:text-blue-600">8. Mini Challenge & Interview Q&A</a>
            </nav>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-extrabold text-xs uppercase text-slate-500">Official Reference Docs</h4>
              {node.resources.map((res, rIdx) =>
                res.url.startsWith('/') ? (
                  <Link
                    key={rIdx}
                    to={res.url}
                    className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-600 dark:text-yellow-300 hover:underline"
                  >
                    <span className="truncate">{res.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                ) : (
                  <a
                    key={rIdx}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-600 dark:text-yellow-300 hover:underline"
                  >
                    <span className="truncate">{res.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                )
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-extrabold text-xs uppercase text-slate-500">Personal Notes</h4>
              <textarea
                rows={5}
                value={noteText}
                onChange={(e) => saveNote(roadmap.slug, node.id, e.target.value)}
                placeholder="Write your Hindi/English revision notes..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs font-mono-code"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                disabled={!prevNode}
                onClick={() => prevNode && navigate(`/topic/${roadmap.slug}/${prevNode.id}`)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-bold disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                disabled={!nextNode}
                onClick={() => nextNode && navigate(`/topic/${roadmap.slug}/${nextNode.id}`)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900 text-yellow-300 text-xs font-bold disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
