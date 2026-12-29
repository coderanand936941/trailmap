import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, HelpCircle, CheckCircle2, XCircle, Timer, Award, RotateCcw } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';

export function QuestionsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { catalog } = useCatalog();
  const { learner, recordQuizScore } = useLearner();
  const { pushToast } = useToast();

  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    setMode('study');
    setRevealedIds({});
    setQuizIndex(0);
    setSelectedAnswers({});
    setSubmitted(false);
    setSecondsElapsed(0);
  }, [slug]);

  useEffect(() => {
    if (mode !== 'quiz' || submitted) return;
    const id = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [mode, submitted]);

  if (slug) {
    const bank = catalog.questionBanks.find((q) => q.slug === slug);
    if (!bank) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Question Bank Not Found</h1>
          <Link to="/questions" className="text-sm font-bold text-blue-600 underline">
            ← Back to Questions
          </Link>
        </div>
      );
    }

    const total = bank.questions.length;
    const score = bank.questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;

    const handleFinishQuiz = () => {
      setSubmitted(true);
      const xp = recordQuizScore(bank.slug, score, total);
      pushToast({
        title: `Quiz complete: ${score}/${total}! +${xp} XP`,
        tone: 'xp',
      });
    };

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/questions"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950"
            >
              <ArrowLeft className="h-4 w-4" /> All Question Banks
            </Link>

            <div className="inline-flex rounded-xl bg-slate-200 dark:bg-slate-800 p-1 text-xs font-bold">
              <button
                onClick={() => setMode('study')}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  mode === 'study' ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                Study Q&A Mode
              </button>
              <button
                onClick={() => {
                  setMode('quiz');
                  setSubmitted(false);
                  setSelectedAnswers({});
                  setQuizIndex(0);
                  setSecondsElapsed(0);
                }}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  mode === 'quiz' ? 'bg-yellow-300 text-slate-950 shadow-xs' : 'text-slate-500'
                }`}
              >
                Timed Mock Interview
              </button>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">
            <span className="text-xs font-bold uppercase text-amber-600">{bank.category}</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual mt-1">{bank.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{bank.description}</p>
          </div>

          {mode === 'study' ? (
            <div className="space-y-3">
              {bank.questions.map((q, idx) => {
                const open = Boolean(revealedIds[q.id]);
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mr-2">
                          Q{idx + 1} · {q.difficulty}
                        </span>
                        <h2 className="font-bold text-sm sm:text-base mt-1.5">{q.question}</h2>
                      </div>
                      <button
                        onClick={() => setRevealedIds((r) => ({ ...r, [q.id]: !open }))}
                        className="shrink-0 rounded-xl bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-bold"
                      >
                        {open ? 'Hide Answer' : 'Show Answer'}
                      </button>
                    </div>

                    {open && (
                      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 space-y-1.5">
                        <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                          Correct Answer: {q.options[q.correctIndex]}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : submitted ? (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-slate-900 bg-yellow-300 text-slate-950 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase">Mock Interview Result</div>
                  <div className="text-3xl font-extrabold font-casual mt-1">
                    {score} / {total} Correct ({Math.round((score / Math.max(1, total)) * 100)}%)
                  </div>
                  <div className="text-xs font-mono-code mt-1">
                    Time: {Math.floor(secondsElapsed / 60)}m {secondsElapsed % 60}s · +{score * 15} XP earned
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setSelectedAnswers({});
                    setQuizIndex(0);
                    setSecondsElapsed(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 text-yellow-300 px-4 py-2.5 text-xs font-bold"
                >
                  <RotateCcw className="h-4 w-4" /> Retry Quiz
                </button>
              </div>

              {bank.questions.map((q) => {
                const picked = selectedAnswers[q.id];
                const ok = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-5 space-y-2 ${
                      ok
                        ? 'border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : 'border-rose-300 bg-rose-50/50 dark:bg-rose-950/20'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {ok ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                      )}
                      {q.question}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Your answer: <strong>{picked !== undefined ? q.options[picked] : 'Not answered'}</strong> ·
                      Correct: <strong>{q.options[q.correctIndex]}</strong>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            (() => {
              const q = bank.questions[quizIndex];
              if (!q) return null;
              return (
                <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5">
                  <div className="flex items-center justify-between text-xs font-mono-code text-slate-500">
                    <span>
                      Question {quizIndex + 1} of {total} · {q.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                      <Timer className="h-3.5 w-3.5 text-amber-500" />
                      {Math.floor(secondsElapsed / 60)}:{String(secondsElapsed % 60).padStart(2, '0')}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold leading-snug">{q.question}</h2>

                  <div className="space-y-2.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = selectedAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => setSelectedAnswers((s) => ({ ...s, [q.id]: optIdx }))}
                          className={`w-full text-left rounded-xl border-2 px-4 py-3 text-sm font-medium transition ${
                            picked
                              ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 font-bold'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <span className="font-mono-code text-xs mr-2.5 opacity-60">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      disabled={quizIndex === 0}
                      onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                      className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold disabled:opacity-40"
                    >
                      ← Prev
                    </button>
                    {quizIndex < total - 1 ? (
                      <button
                        onClick={() => setQuizIndex((i) => i + 1)}
                        className="rounded-xl bg-slate-900 text-yellow-300 px-5 py-2 text-xs font-bold"
                      >
                        Next Question →
                      </button>
                    ) : (
                      <button
                        onClick={handleFinishQuiz}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-5 py-2 text-xs font-bold hover:bg-emerald-500"
                      >
                        <Award className="h-4 w-4" /> Submit & Score Quiz
                      </button>
                    )}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual flex items-center gap-2.5">
            <HelpCircle className="h-8 w-8 text-amber-500" /> Questions & Timed Quiz Arena
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Review concepts in Study Mode or launch a Timed Mock Interview to earn XP.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalog.questionBanks.map((qb) => {
            const best = learner.quizScores[qb.slug];
            return (
              <Link
                key={qb.slug}
                to={`/questions/${qb.slug}`}
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {qb.category}
                    </span>
                    <span className="text-xs font-mono-code text-slate-500">{qb.questions.length} questions</span>
                  </div>
                  <h2 className="text-lg font-extrabold">{qb.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">{qb.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-600 dark:text-yellow-300">Launch Quiz →</span>
                  {best && (
                    <span className="font-mono-code text-emerald-600 font-bold">
                      Best: {best.bestScore}/{best.total}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
