import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, CheckCircle2, RotateCcw, ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';

interface DrillCard {
  id: string;
  roadmapSlug: string;
  roadmapTitle: string;
  nodeId: string;
  nodeTitle: string;
  question: string;
  answer: string;
}

export function DailyDrillPage() {
  const { catalog } = useCatalog();
  const { learner, setNodeStatus, logPomodoro } = useLearner();
  const { pushToast } = useToast();

  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [mastered, setMastered] = useState<Record<number, boolean>>({});
  const [seedOffset, setSeedOffset] = useState(0);

  const deck = useMemo<DrillCard[]>(() => {
    const activeSlugs = learner.favorites.length ? learner.favorites : ['frontend', 'ai-engineer', 'codex'];
    const pool: DrillCard[] = [];
    const candidateRoadmaps = [
      ...catalog.roadmaps.filter((r) => activeSlugs.includes(r.slug)),
      ...catalog.roadmaps.slice(0, 12),
    ];

    for (const rm of candidateRoadmaps) {
      for (const n of rm.nodes) {
        if (n.flashcards && n.flashcards.length > 0) {
          const fc = n.flashcards[0];
          pool.push({
            id: `${rm.slug}:${n.id}`,
            roadmapSlug: rm.slug,
            roadmapTitle: rm.title,
            nodeId: n.id,
            nodeTitle: n.title,
            question: fc.question,
            answer: fc.answer,
          });
        }
        if (pool.length >= 60) break;
      }
      if (pool.length >= 60) break;
    }

    const dayNum = Math.floor(Date.now() / 86_400_000) + seedOffset;
    const start = pool.length ? (dayNum * 5) % pool.length : 0;
    const selected: DrillCard[] = [];
    for (let i = 0; i < Math.min(5, pool.length); i++) {
      selected.push(pool[(start + i * 3) % pool.length]);
    }
    return selected;
  }, [catalog.roadmaps, learner.favorites, seedOffset]);

  const completedCount = Object.values(mastered).filter(Boolean).length;

  const claimBonus = () => {
    const xp = logPomodoro(10, 'Daily 5-Card Drill Sprint');
    pushToast({ title: `Daily 5-Card Drill Complete! +${xp} XP`, tone: 'xp' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-2xl border-2 border-slate-900 dark:border-yellow-300/50 bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-yellow-300">
              <Zap className="h-4 w-4" /> Daily 5-Card Recall Arena · दैनिक अभ्यास
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual">
              Sharpen Your Memory in 5 Minutes
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Personalized active-recall flashcards pulled directly from your bookmarked & core trails.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span className="text-xs font-mono-code bg-white/10 px-3 py-1 rounded-full">
              {completedCount} / {deck.length} Mastered Today
            </span>
            <button
              onClick={() => {
                setSeedOffset((s) => s + 1);
                setRevealed({});
                setMastered({});
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Shuffle Fresh 5
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {deck.map((card, idx) => {
            const isShown = Boolean(revealed[idx]);
            const isDone = Boolean(mastered[idx]);
            return (
              <div
                key={card.id}
                className={`premium-card rounded-2xl border-2 p-5 space-y-3 bg-white dark:bg-slate-900 ${
                  isDone
                    ? 'border-emerald-500'
                    : 'border-slate-900 dark:border-slate-700'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-yellow-300 font-extrabold">
                      Card #{idx + 1}
                    </span>
                    <span className="font-bold text-slate-500">
                      {card.roadmapTitle} → {card.nodeTitle}
                    </span>
                  </div>
                  <Link
                    to={`/topic/${card.roadmapSlug}/${card.nodeId}`}
                    className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-yellow-300 hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Read 2-Page Guide <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="text-base font-extrabold">{card.question}</div>

                {isShown ? (
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-4 space-y-3">
                    <div className="text-sm font-medium text-emerald-950 dark:text-emerald-200">
                      {card.answer}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200/70 dark:border-emerald-900/40">
                      <button
                        onClick={() => setRevealed((p) => ({ ...p, [idx]: false }))}
                        className="text-xs font-bold text-slate-500 hover:underline"
                      >
                        Hide Answer
                      </button>
                      <button
                        disabled={isDone}
                        onClick={() => {
                          setMastered((p) => ({ ...p, [idx]: true }));
                          const xp = setNodeStatus(card.roadmapSlug, card.nodeId, 'learning', card.nodeTitle);
                          pushToast({
                            title: `Recalled cleanly! +${xp || 10} XP`,
                            tone: 'xp',
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold ${
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-900 text-yellow-300 hover:opacity-90'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> {isDone ? 'Mastered' : 'Got It! (+XP)'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setRevealed((p) => ({ ...p, [idx]: true }))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-4 py-2 text-xs font-extrabold border-2 border-slate-900"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Reveal Model Answer
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {deck.length > 0 && completedCount === deck.length && (
          <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 p-6 text-center space-y-3">
            <h2 className="text-xl font-extrabold font-casual text-emerald-800 dark:text-emerald-300">
              All 5 Cards Cleared Today! 🎉
            </h2>
            <button
              onClick={claimBonus}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 text-xs font-extrabold"
            >
              Claim +10 Focus XP & Log Streak
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
