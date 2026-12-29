import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';

export function ContentCmsTab() {
  const {
    catalog,
    upsertGuide,
    deleteGuide,
    upsertProject,
    deleteProject,
    upsertQuestionBank,
    deleteQuestionBank,
    addChangelog,
    deleteChangelog,
  } = useCatalog();
  const { pushToast } = useToast();
  const [sub, setSub] = useState<'guides' | 'projects' | 'quizzes' | 'changelog'>('guides');

  const [selectedGuideSlug, setSelectedGuideSlug] = useState(catalog.guides[0]?.slug ?? '');
  const [selectedProjSlug, setSelectedProjSlug] = useState(catalog.projects[0]?.slug ?? '');
  const [selectedQuizSlug, setSelectedQuizSlug] = useState(catalog.questionBanks[0]?.slug ?? '');

  const activeGuide = catalog.guides.find((g) => g.slug === selectedGuideSlug) ?? catalog.guides[0];
  const activeProject = catalog.projects.find((p) => p.slug === selectedProjSlug) ?? catalog.projects[0];
  const activeQuiz = catalog.questionBanks.find((q) => q.slug === selectedQuizSlug) ?? catalog.questionBanks[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'guides', label: `Guides (${catalog.guides.length})` },
            { id: 'projects', label: `Projects (${catalog.projects.length})` },
            { id: 'quizzes', label: `Question Banks (${catalog.questionBanks.length})` },
            { id: 'changelog', label: `Changelog (${catalog.changelog.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setSub(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border ${
              sub === t.id
                ? 'bg-slate-900 text-yellow-300 border-slate-900'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* GUIDES CMS */}
      {sub === 'guides' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <button
              onClick={() => {
                const slug = `guide-${Date.now().toString().slice(-4)}`;
                upsertGuide({
                  slug,
                  title: 'New Engineering Guide',
                  summary: 'Short crisp overview of the guide.',
                  tag: 'Guide',
                  category: 'Engineering',
                  readTimeMinutes: 6,
                  publishedAt: new Date().toISOString().slice(0, 10),
                  sections: [{ heading: 'Overview', body: 'Write clear practical guidance here.' }],
                });
                setSelectedGuideSlug(slug);
                pushToast({ title: 'Added new guide!' });
              }}
              className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 text-yellow-300 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" /> New Guide
            </button>
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
              {catalog.guides.map((g) => (
                <button
                  key={g.slug}
                  onClick={() => setSelectedGuideSlug(g.slug)}
                  className={`w-full text-left rounded-xl border p-3 text-xs ${
                    activeGuide?.slug === g.slug
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="font-bold">{g.title}</div>
                  <div className="text-[11px] text-slate-500">{g.tag} · {g.category}</div>
                </button>
              ))}
            </div>
          </div>

          {activeGuide && (
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-extrabold">Edit Guide</h3>
                <button
                  onClick={() => {
                    deleteGuide(activeGuide.slug);
                    pushToast({ title: 'Deleted guide', tone: 'info' });
                  }}
                  className="text-rose-600 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <input
                value={activeGuide.title}
                onChange={(e) => upsertGuide({ ...activeGuide, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-sm"
              />
              <textarea
                rows={2}
                value={activeGuide.summary}
                onChange={(e) => upsertGuide({ ...activeGuide, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <div className="space-y-2">
                <div className="flex justify-between items-center font-bold">
                  <span>Sections</span>
                  <button
                    onClick={() =>
                      upsertGuide({
                        ...activeGuide,
                        sections: [...activeGuide.sections, { heading: 'New Section', body: 'Details...' }],
                      })
                    }
                    className="text-blue-600 hover:underline"
                  >
                    + Add Section
                  </button>
                </div>
                {activeGuide.sections.map((sec, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <input
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...activeGuide.sections];
                        next[i] = { ...sec, heading: e.target.value };
                        upsertGuide({ ...activeGuide, sections: next });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 font-bold"
                    />
                    <textarea
                      rows={3}
                      value={sec.body}
                      onChange={(e) => {
                        const next = [...activeGuide.sections];
                        next[i] = { ...sec, body: e.target.value };
                        upsertGuide({ ...activeGuide, sections: next });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PROJECTS CMS */}
      {sub === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <button
              onClick={() => {
                const slug = `project-${Date.now().toString().slice(-4)}`;
                upsertProject({
                  slug,
                  title: 'New Hands-On Project',
                  roadmapSlug: 'frontend',
                  difficulty: 'Beginner',
                  estimatedHours: 6,
                  summary: 'Build a real practical app to prove your skills.',
                  skills: ['React', 'TypeScript'],
                  requirements: ['Implement responsive UI', 'Persist user state locally'],
                  stretchGoals: ['Add keyboard shortcuts'],
                  architectureHint: 'Keep components small and pure.',
                });
                setSelectedProjSlug(slug);
                pushToast({ title: 'Created new project idea!' });
              }}
              className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 text-yellow-300 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" /> New Project
            </button>
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
              {catalog.projects.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => setSelectedProjSlug(p.slug)}
                  className={`w-full text-left rounded-xl border p-3 text-xs ${
                    activeProject?.slug === p.slug
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="font-bold">{p.title}</div>
                  <div className="text-[11px] text-slate-500">{p.difficulty} · {p.roadmapSlug}</div>
                </button>
              ))}
            </div>
          </div>

          {activeProject && (
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-extrabold">Edit Project</h3>
                <button
                  onClick={() => deleteProject(activeProject.slug)}
                  className="text-rose-600 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <input
                value={activeProject.title}
                onChange={(e) => upsertProject({ ...activeProject, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={activeProject.difficulty}
                  onChange={(e) =>
                    upsertProject({ ...activeProject, difficulty: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' })
                  }
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 font-bold"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <input
                  value={activeProject.roadmapSlug}
                  onChange={(e) => upsertProject({ ...activeProject, roadmapSlug: e.target.value })}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
                <input
                  type="number"
                  value={activeProject.estimatedHours}
                  onChange={(e) => upsertProject({ ...activeProject, estimatedHours: Number(e.target.value) })}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
              </div>
              <textarea
                rows={2}
                value={activeProject.summary}
                onChange={(e) => upsertProject({ ...activeProject, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
              <div>
                <label className="font-bold text-slate-500 block mb-1">Requirements (one per line)</label>
                <textarea
                  rows={5}
                  value={activeProject.requirements.join('\n')}
                  onChange={(e) =>
                    upsertProject({
                      ...activeProject,
                      requirements: e.target.value.split('\n').filter(Boolean),
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* QUIZZES CMS */}
      {sub === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <button
              onClick={() => {
                const slug = `quiz-${Date.now().toString().slice(-4)}`;
                upsertQuestionBank({
                  slug,
                  title: 'New Quiz Bank',
                  category: 'General',
                  description: 'Test core concepts.',
                  questions: [
                    {
                      id: `q-${Date.now()}`,
                      difficulty: 'Easy',
                      question: 'Sample question?',
                      options: ['Option A', 'Option B', 'Option C'],
                      correctIndex: 0,
                      explanation: 'Option A is correct because...',
                    },
                  ],
                });
                setSelectedQuizSlug(slug);
                pushToast({ title: 'Created new quiz bank!' });
              }}
              className="w-full inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 text-yellow-300 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" /> New Quiz Bank
            </button>
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
              {catalog.questionBanks.map((qb) => (
                <button
                  key={qb.slug}
                  onClick={() => setSelectedQuizSlug(qb.slug)}
                  className={`w-full text-left rounded-xl border p-3 text-xs ${
                    activeQuiz?.slug === qb.slug
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="font-bold">{qb.title}</div>
                  <div className="text-[11px] text-slate-500">{qb.questions.length} Qs</div>
                </button>
              ))}
            </div>
          </div>

          {activeQuiz && (
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-extrabold">Edit Quiz Bank</h3>
                <button
                  onClick={() => deleteQuestionBank(activeQuiz.slug)}
                  className="text-rose-600 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
              <input
                value={activeQuiz.title}
                onChange={(e) => upsertQuestionBank({ ...activeQuiz, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-sm"
              />
              <button
                onClick={() =>
                  upsertQuestionBank({
                    ...activeQuiz,
                    questions: [
                      ...activeQuiz.questions,
                      {
                        id: `q-${Date.now()}`,
                        difficulty: 'Medium',
                        question: 'New question...',
                        options: ['Choice 1', 'Choice 2', 'Choice 3'],
                        correctIndex: 0,
                        explanation: 'Why choice 1 is right.',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-1.5 font-bold text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" /> Add Question
              </button>

              <div className="space-y-3 max-h-[380px] overflow-y-auto">
                {activeQuiz.questions.map((q, qi) => (
                  <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                    <input
                      value={q.question}
                      onChange={(e) => {
                        const next = [...activeQuiz.questions];
                        next[qi] = { ...q, question: e.target.value };
                        upsertQuestionBank({ ...activeQuiz, questions: next });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 font-bold"
                    />
                    <input
                      value={q.explanation}
                      onChange={(e) => {
                        const next = [...activeQuiz.questions];
                        next[qi] = { ...q, explanation: e.target.value };
                        upsertQuestionBank({ ...activeQuiz, questions: next });
                      }}
                      placeholder="Explanation..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CHANGELOG CMS */}
      {sub === 'changelog' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <button
            onClick={() => {
              addChangelog({
                id: `chg-${Date.now()}`,
                date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                title: 'New TrailMap Update',
                summary: 'Added new trails and updated interactive diagrams.',
                tag: 'Feature',
                link: '/roadmaps',
              });
              pushToast({ title: 'Added changelog announcement!' });
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Changelog Entry
          </button>

          <div className="space-y-2">
            {catalog.changelog.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold">{c.title}</div>
                  <div className="text-slate-500">{c.date} · {c.summary}</div>
                </div>
                <button
                  onClick={() => deleteChangelog(c.id)}
                  className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
