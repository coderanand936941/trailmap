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
} from 'lucide-react';
import type { NodeStatus, Roadmap, RoadmapNode } from '../../types/trailmap';
import { useLearner } from '../../store/useLearnerStore';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';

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
  const [tab, setTab] = useState<'resources' | 'notes' | 'flashcards'>('resources');
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  useEffect(() => {
    setFlippedIdx(null);
  }, [node?.id]);

  if (!node) return null;

  const status = getNodeStatus(roadmap.slug, node.id);
  const noteText = learner.notes[`${roadmap.slug}:${node.id}`] ?? '';
  const idx = roadmap.nodes.findIndex((n) => n.id === node.id);
  const prevNode = idx > 0 ? roadmap.nodes[idx - 1] : null;
  const nextNode = idx >= 0 && idx < roadmap.nodes.length - 1 ? roadmap.nodes[idx + 1] : null;

  // IMPORTANT: Only show a video in the drawer if it is genuinely PUBLISHED in Admin with a real URL/file!
  // Zero empty "insert video here" placeholders on the public site.
  const publishedVideos = catalog.videoSlots.filter(
    (v) =>
      v.status === 'published' &&
      Boolean(v.publishedUrl?.trim()) &&
      (v.topicId === node.id || (!v.topicId && v.roadmapSlug === roadmap.slug && idx === 0))
  );

  const handleSetStatus = (next: NodeStatus) => {
    const xp = setNodeStatus(roadmap.slug, node.id, next);
    if (xp > 0) {
      pushToast({
        title: `"${node.title}" marked ${next === 'done' ? 'Done' : 'Learning'}! +${xp} XP`,
        tone: 'xp',
      });
    } else {
      pushToast({ title: `Status set to ${next}`, tone: 'info' });
    }
  };

  const copySnippet = () => {
    if (!node.snippet) return;
    navigator.clipboard?.writeText(node.snippet);
    pushToast({ title: 'Code snippet copied!' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        role="dialog"
        aria-label={node.title}
        className="w-full max-w-xl bg-white dark:bg-slate-900 h-full shadow-2xl border-l-2 border-slate-900 dark:border-slate-700 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar: Tabs + Status + Close */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1 text-xs font-bold">
            <button
              onClick={() => setTab('resources')}
              className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition ${
                tab === 'resources'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> Resources
            </button>
            <button
              onClick={() => setTab('notes')}
              className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition ${
                tab === 'notes'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <StickyNote className="h-3.5 w-3.5" /> Notes
            </button>
            <button
              onClick={() => setTab('flashcards')}
              className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition ${
                tab === 'flashcards'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Quick Check
            </button>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
            aria-label="Close topic drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status Selector Strip */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'pending', label: 'Pending', icon: RotateCcw, cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
                { id: 'learning', label: 'Learning', icon: Clock, cls: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
                { id: 'done', label: 'Done', icon: Check, cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
                { id: 'skipped', label: 'Skip', icon: SkipForward, cls: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const active = status === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => handleSetStatus(btn.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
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
          {node.estimatedHours && (
            <span className="text-xs font-mono-code text-slate-500">
              ~{node.estimatedHours}h study
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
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
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-casual">
              {node.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {node.description}
            </p>
          </div>

          {tab === 'resources' && (
            <div className="space-y-5">
              {/* Only render published videos if Admin attached & published a real video */}
              {publishedVideos.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <PlayCircle className="h-4 w-4 text-blue-600" /> Walkthrough Video
                  </h3>
                  {publishedVideos.map((vid) => {
                    const url = vid.publishedUrl || '';
                    const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
                    const embedUrl = isYoutube
                      ? url
                          .replace('watch?v=', 'embed/')
                          .replace('youtu.be/', 'www.youtube.com/embed/')
                      : url.startsWith('http')
                      ? url
                      : `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}`;
                    return (
                      <div key={vid.id} className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-950">
                        {isYoutube ? (
                          <iframe
                            src={embedUrl}
                            title={vid.title}
                            className="w-full aspect-video"
                            allowFullScreen
                          />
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

              {node.snippet && (
                <div className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
                    <span className="font-mono-code">Quick Snippet</span>
                    <button
                      onClick={copySnippet}
                      className="inline-flex items-center gap-1 text-yellow-300 hover:text-yellow-200 font-semibold"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>
                  <pre className="p-3.5 text-xs font-mono-code overflow-x-auto leading-relaxed">
                    <code>{node.snippet}</code>
                  </pre>
                </div>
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

          {tab === 'notes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Personal Markdown Notes (auto-saved locally)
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
                rows={11}
                value={noteText}
                onChange={(e) => saveNote(roadmap.slug, node.id, e.target.value)}
                placeholder={`Write your own mental model, gotchas, or commands for "${node.title}"...`}
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 text-sm font-mono-code text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {tab === 'flashcards' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Click a card to flip and verify your understanding before marking this topic Done!
              </p>
              {(node.flashcards ?? []).map((fc, fIdx) => {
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
