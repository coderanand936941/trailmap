import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderGit2, ArrowRight, Sparkles, Copy, CheckCircle2, BookOpen } from 'lucide-react';
import type { Roadmap } from '../../types/trailmap';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';

export function RoadmapProjectsTab({ roadmap }: { roadmap: Roadmap }) {
  const { catalog } = useCatalog();
  const projects = catalog.projects.filter((p) => p.roadmapSlug === roadmap.slug);

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">
          No roadmap-specific projects tagged for {roadmap.title} yet—explore all hands-on projects!
        </p>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
        >
          Browse All Projects <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {projects.map((p) => (
        <Link
          key={p.slug}
          to={`/projects/${p.slug}`}
          className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-yellow-200 text-slate-900">
              {p.difficulty}
            </span>
            <span className="text-xs text-slate-500 font-mono-code">~{p.estimatedHours}h</span>
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-blue-600" />
            {p.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{p.summary}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {p.skills.map((sk) => (
              <span
                key={sk}
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {sk}
              </span>
            ))}
          </div>
        </Link>
      ))}
    </div>
  );
}

export function RoadmapCheatSheetTab({ roadmap }: { roadmap: Roadmap }) {
  const { pushToast } = useToast();
  const snippets = roadmap.nodes.filter((n) => Boolean(n.snippet));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-sm text-slate-600 dark:text-slate-300">
        Quick-reference mental models & snippets extracted from every node on the <strong>{roadmap.title}</strong> trail.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roadmap.nodes.map((node) => (
          <div
            key={node.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{node.title}</h4>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {node.tier}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{node.description}</p>
            <div className="pt-1 flex items-center justify-between text-xs font-bold">
              <Link
                to={`/topic/${roadmap.slug}/${node.id}`}
                className="inline-flex items-center gap-1 text-blue-600 dark:text-yellow-300 hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read 2-Page Guide (EN / हिंदी) →
              </Link>
            </div>
            {node.snippet && (
              <div className="relative rounded-xl bg-slate-950 text-slate-100 p-3 text-[11px] font-mono-code overflow-x-auto">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(node.snippet || '');
                    pushToast({ title: 'Copied snippet!' });
                  }}
                  className="absolute top-2 right-2 text-yellow-300 hover:text-yellow-200"
                  aria-label="Copy snippet"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <pre>{node.snippet}</pre>
              </div>
            )}
          </div>
        ))}
      </div>
      {snippets.length === 0 && (
        <p className="text-xs text-slate-400">Open any topic node or launch the Code Playground to experiment with interactive snippets.</p>
      )}
    </div>
  );
}

export function RoadmapFlashcardsTab({ roadmap }: { roadmap: Roadmap }) {
  const cards = roadmap.nodes.flatMap((n) =>
    (n.flashcards ?? []).map((fc, idx) => ({
      id: `${n.id}-${idx}`,
      topic: n.title,
      question: fc.question,
      answer: fc.answer,
    }))
  );
  const [cur, setCur] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) return null;
  const card = cards[cur % cards.length];

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-amber-500" /> Active Recall Flashcards
        </span>
        <span>
          Card {(cur % cards.length) + 1} / {cards.length}
        </span>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className={`w-full min-h-[220px] rounded-2xl border-2 p-8 text-left flex flex-col justify-between transition shadow-[4px_4px_0px_0px_#0f172a] ${
          flipped
            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30'
            : 'border-slate-900 bg-yellow-100/80 dark:bg-slate-800 dark:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-900 text-slate-800 dark:text-yellow-300">
            {card.topic}
          </span>
          <span className="text-xs text-slate-500">
            {flipped ? 'Answer' : 'Click card to flip'}
          </span>
        </div>
        <p className="text-lg font-extrabold text-slate-900 dark:text-white my-4 leading-snug">
          {flipped ? card.answer : card.question}
        </p>
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Self-test retention faster than re-reading
        </div>
      </button>

      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            setFlipped(false);
            setCur((c) => (c - 1 + cards.length) % cards.length);
          }}
          className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          ← Previous Card
        </button>
        <button
          onClick={() => {
            setFlipped(false);
            setCur((c) => (c + 1) % cards.length);
          }}
          className="rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold hover:opacity-90"
        >
          Next Card →
        </button>
      </div>
    </div>
  );
}
