import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  FolderGit2,
  Sparkles,
  Lightbulb,
  ExternalLink,
  Award,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { useBilingualProjects } from '../utils/useKnowledgePack';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { YouTubeEmbedCard } from '../components/common/YouTubeEmbedCard';
import { renderFormattedText, showHi } from '../utils/topicMarkdown';

export function ProjectsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { catalog } = useCatalog();
  const { learner, toggleProjectStep, saveProjectRepo, toggleProjectDone } = useLearner();
  const { pushToast } = useToast();
  const bilingualProjects = useBilingualProjects();
  const [difficulty, setDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [trackFilter, setTrackFilter] = useState<string>('All');
  const [repoInput, setRepoInput] = useState('');
  const lang = learner.preferredLang || 'both';

  const tracks = useMemo(
    () => ['All', ...Array.from(new Set(catalog.projects.map((p) => p.roadmapSlug)))],
    [catalog.projects]
  );

  if (slug) {
    const proj = catalog.projects.find((p) => p.slug === slug);
    if (!proj) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Project Not Found</h1>
          <Link to="/projects" className="text-sm font-bold text-blue-600 underline">
            ← Back to Projects
          </Link>
        </div>
      );
    }

    const state = learner.projectProgress[proj.slug] ?? { checkedSteps: [] };
    const checkedCount = state.checkedSteps.length;
    const pct = proj.requirements.length
      ? Math.round((checkedCount / proj.requirements.length) * 100)
      : 0;

    const pBi = bilingualProjects?.[proj.slug];

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950"
            >
              <ArrowLeft className="h-4 w-4" /> All Project Ideas
            </Link>
            <LangSwitcher />
          </div>

          <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-[4px_4px_0px_0px_#0f172a] dark:shadow-none space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950">
                  {proj.difficulty}
                </span>
                <Link
                  to={`/r/${proj.roadmapSlug}`}
                  className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:underline"
                >
                  Track: {proj.roadmapSlug}
                </Link>
                <span className="text-xs font-mono-code text-slate-500">~{proj.estimatedHours}h</span>
              </div>

              <button
                onClick={() => {
                  const done = toggleProjectDone(proj.slug);
                  pushToast({
                    title: done ? 'Project completed! +100 XP' : 'Project marked active',
                    tone: done ? 'xp' : 'info',
                  });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border-2 transition ${
                  state.completed
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-slate-900 text-yellow-300 border-slate-900 hover:opacity-90'
                }`}
              >
                <Award className="h-4 w-4" />
                {state.completed ? 'Completed (+100 XP)' : 'Mark Project Completed (+100 XP)'}
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual">{proj.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{proj.summary}</p>
            {showHi(lang) && pBi && (
              <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/70 dark:border-amber-900/40 p-4 text-xs sm:text-sm space-y-1.5">
                <div className="font-bold text-amber-800 dark:text-amber-300">🇮🇳 {pBi.titleHi}</div>
                <div>{renderFormattedText(pBi.summaryHi)}</div>
                <div className="text-slate-600 dark:text-slate-300 pt-1">{renderFormattedText(pBi.architectureHintHi)}</div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {proj.skills.map((s) => (
                <span key={s} className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Requirements Checklist */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold font-casual">Requirements Checklist</h2>
              <span className="text-xs font-mono-code font-bold text-emerald-600">{pct}% done</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
            </div>

            <div className="space-y-2.5">
              {proj.requirements.map((req, idx) => {
                const checked = state.checkedSteps.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      toggleProjectStep(proj.slug, idx);
                      if (!checked) pushToast({ title: 'Requirement checked! +10 XP', tone: 'xp' });
                    }}
                    className={`w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span className={`text-sm ${checked ? 'line-through text-slate-500' : 'font-medium'}`}>
                      {req}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-purple-500" /> Bonus Stretch Goals
              </h3>
              <ul className="list-disc pl-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1">
                {proj.stretchGoals.map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-yellow-50/70 dark:bg-slate-900 p-5 space-y-2">
              <h3 className="font-bold text-sm flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Architecture Hint
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {proj.architectureHint}
              </p>
            </div>
          </div>

          {pBi && pBi.youtubeVideos.length > 0 && (
            <YouTubeEmbedCard videos={pBi.youtubeVideos} preferredLang={lang} heading="Related Project Video Tutorials (EN & HI)" />
          )}

          {/* Solution Link Tracker */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="font-bold text-sm">Save Your Solution GitHub Repo / Live Demo Link</h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={repoInput || state.repoUrl || ''}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="https://github.com/your-handle/project-solution"
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800"
              />
              <button
                onClick={() => {
                  saveProjectRepo(proj.slug, repoInput || state.repoUrl || '');
                  pushToast({ title: 'Saved your solution URL to your Passport!' });
                }}
                className="rounded-xl bg-slate-900 text-yellow-300 px-5 py-2 text-xs font-bold hover:opacity-90"
              >
                Save Link
              </button>
              {state.repoUrl && (
                <a
                  href={state.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold"
                >
                  Open <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filtered = catalog.projects.filter((p) => {
    const dOk = difficulty === 'All' || p.difficulty === difficulty;
    const tOk = trackFilter === 'All' || p.roadmapSlug === trackFilter;
    return dOk && tOk;
  });

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">Hands-On Project Ideas</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Build real portfolio projects with requirement checklists and track your GitHub submissions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  difficulty === d
                    ? 'bg-slate-900 text-yellow-300 border-slate-900 dark:bg-yellow-300 dark:text-slate-950'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tracks.map((tr) => (
            <button
              key={tr}
              onClick={() => setTrackFilter(tr)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                trackFilter === tr
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tr === 'All' ? 'All Tracks' : tr}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const st = learner.projectProgress[p.slug];
            return (
              <Link
                key={p.slug}
                to={`/projects/${p.slug}`}
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950">
                      {p.difficulty}
                    </span>
                    <span className="text-xs font-mono-code text-slate-500">
                      {p.roadmapSlug} · ~{p.estimatedHours}h
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold flex items-center gap-2">
                    <FolderGit2 className="h-4 w-4 text-blue-600 shrink-0" />
                    {p.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{p.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{p.requirements.length} milestones</span>
                  {st?.completed ? (
                    <span className="text-emerald-600 font-bold">✓ Completed</span>
                  ) : st?.checkedSteps?.length ? (
                    <span className="text-amber-600 font-bold">
                      {st.checkedSteps.length}/{p.requirements.length} started
                    </span>
                  ) : (
                    <span className="text-blue-600 font-bold">Start Project →</span>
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
