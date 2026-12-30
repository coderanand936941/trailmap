import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  ArrowRight,
  GitCompare,
  Sparkles,
  Flame,
  Timer,
  Rocket,
  CheckCircle2,
  FolderGit2,
  BookOpen,
  HelpCircle,
  ShieldCheck,
  Award,
  GraduationCap,
  Video,
  LayoutDashboard,
  Zap,
  BookmarkCheck,
  Code2,
  Target,
  BookMarked,
} from 'lucide-react';
import { useAuth } from '../store/useAuthStore';
import { COURSES_AND_PACKS } from '../data/coursesData';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';

export function HomePage() {
  const { user } = useAuth();
  const { catalog } = useCatalog();
  const { learner, toggleFavorite } = useLearner();
  const { pushToast } = useToast();
  const [browseTab, setBrowseTab] = useState<
    'roadmaps' | 'courses' | 'videos' | 'best-practices' | 'projects' | 'quizzes'
  >('roadmaps');

  const roleRoadmaps = catalog.roadmaps.filter((r) => r.kind === 'role');
  const skillRoadmaps = catalog.roadmaps.filter((r) => r.kind === 'skill');
  const bestPracticeRoadmaps = catalog.roadmaps.filter((r) => r.kind === 'best-practice');

  const getCompletionPct = (slug: string, total: number) => {
    if (!total) return 0;
    const map = learner.progress[slug] ?? {};
    const done = Object.values(map).filter((s) => s === 'done').length;
    return Math.round((done / total) * 100);
  };

  const handleBookmark = (e: React.MouseEvent, slug: string, title: string) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(slug);
    pushToast({ title: added ? `Bookmarked ${title}` : `Removed ${title} from bookmarks`, tone: 'info' });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* HERO SECTION (Dark Navy with Casual Sketch Vibe) */}
      <section className="bg-hero-grid text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-12 pb-14">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/30 bg-yellow-300/10 px-3.5 py-1 text-xs font-bold text-yellow-300 font-casual">
              <Sparkles className="h-3.5 w-3.5" />
              Zero AI fluff · 100% Free Interactive Learning Trails
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              <span className="bg-gradient-to-r from-yellow-200 via-yellow-300 to-amber-300 bg-clip-text text-transparent">
                Developer Roadmaps
              </span>
              <span className="block text-2xl sm:text-3xl font-casual text-slate-200 mt-2 font-bold">
                Pick a trail, ship real projects, track every win.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {catalog.settings.brandName} gives you clear step-by-step interactive diagrams, 1–2 page{' '}
              <span className="text-yellow-300 font-bold">English + हिंदी (Bilingual)</span>{' '}
              topic guides, curated YouTube video lessons, hands-on projects, study timers, and timed quizzes.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-extrabold px-5 py-2.5 text-sm border-2 border-slate-950 shadow-[3px_3px_0px_0px_#ffffff] transition"
                >
                  <LayoutDashboard className="h-4 w-4" /> Go to Dashboard
                </Link>
              ) : (
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 font-extrabold px-5 py-2.5 text-sm border-2 border-slate-950 shadow-[3px_3px_0px_0px_#ffffff] transition"
                >
                  Sign Up Free <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                to="/compare"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 text-sm border border-slate-700 transition"
              >
                <GitCompare className="h-4 w-4 text-yellow-300" />
                Compare Two Paths
              </Link>
              <Link
                to="/questions"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold px-4 py-2.5 text-sm border border-slate-700 transition"
              >
                <HelpCircle className="h-4 w-4 text-emerald-400" />
                Quiz Arena
              </Link>
              <Link
                to="/drill"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 font-bold px-4 py-2.5 text-sm border border-indigo-500/40 transition"
              >
                <Zap className="h-4 w-4 text-indigo-300" />
                Daily 5-Card Drill
              </Link>
              <Link
                to="/vault"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold px-4 py-2.5 text-sm border border-slate-700 transition"
              >
                <BookmarkCheck className="h-4 w-4 text-amber-300" />
                Study Vault
              </Link>
              <Link
                to="/playground"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-bold px-4 py-2.5 text-sm border border-cyan-500/40 transition"
              >
                <Code2 className="h-4 w-4 text-cyan-300" />
                Code Playground
              </Link>
              <Link
                to="/skill-gap"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 font-bold px-4 py-2.5 text-sm border border-emerald-500/40 transition"
              >
                <Target className="h-4 w-4 text-emerald-300" />
                Skill-Gap Check
              </Link>
              <Link
                to="/ebooks"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 font-bold px-4 py-2.5 text-sm border border-amber-400/40 transition"
              >
                <BookMarked className="h-4 w-4 text-amber-300" />
                E-Books (300p+)
              </Link>
            </div>
          </div>

          {/* Browse Switcher Tabs (matches roadmap.sh Browse tabs) */}
          <div className="mt-10 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {(
              [
                { id: 'roadmaps', label: 'Roadmaps', count: roleRoadmaps.length + skillRoadmaps.length },
                { id: 'courses', label: 'Courses', count: COURSES_AND_PACKS.length },
                { id: 'videos', label: 'Videos', count: catalog.videoSlots.length },
                { id: 'best-practices', label: 'Best Practices', count: bestPracticeRoadmaps.length },
                { id: 'projects', label: 'Project Ideas', count: catalog.projects.length },
                { id: 'quizzes', label: 'Quizzes', count: catalog.questionBanks.length },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setBrowseTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition inline-flex items-center gap-2 ${
                  browseTab === t.id
                    ? 'bg-yellow-300 text-slate-950 shadow-sm'
                    : 'bg-slate-900/90 text-slate-300 border border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
              >
                {t.label}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono-code ${
                    browseTab === t.id ? 'bg-slate-950 text-yellow-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* Browse Content Grid */}
          {browseTab === 'roadmaps' && (
            <div className="mt-8 space-y-10">
              {/* Role-Based Roadmaps */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-8 bg-slate-700 hidden sm:block" />
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      Role-based Roadmaps
                    </h2>
                  </div>
                  <Link to="/roadmaps" className="text-xs font-semibold text-yellow-300 hover:underline">
                    Filter & Search All →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {roleRoadmaps.map((rm) => {
                    const isFav = learner.favorites.includes(rm.slug);
                    const pct = getCompletionPct(rm.slug, rm.nodes.length);
                    return (
                      <Link
                        key={rm.slug}
                        to={`/r/${rm.slug}`}
                        className="group relative flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800/95 hover:border-yellow-300/60 px-4 py-3.5 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-100 group-hover:text-yellow-300 truncate">
                              {rm.title}
                            </span>
                            {rm.isNew && (
                              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-400/30">
                                NEW
                              </span>
                            )}
                          </div>
                          {pct > 0 && (
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-[10px] font-mono-code text-emerald-400">{pct}%</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleBookmark(e, rm.slug, rm.title)}
                          aria-label={`Bookmark ${rm.title}`}
                          className={`p-1.5 rounded-lg transition shrink-0 ${
                            isFav ? 'text-yellow-300' : 'text-slate-600 hover:text-slate-300'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Skill-Based Roadmaps */}
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="h-px w-8 bg-slate-700 hidden sm:block" />
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Skill-based Roadmaps
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {skillRoadmaps.map((rm) => {
                    const isFav = learner.favorites.includes(rm.slug);
                    const pct = getCompletionPct(rm.slug, rm.nodes.length);
                    return (
                      <Link
                        key={rm.slug}
                        to={`/r/${rm.slug}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800/95 hover:border-yellow-300/60 px-4 py-3.5 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-100 group-hover:text-yellow-300 truncate">
                              {rm.title}
                            </span>
                            {rm.isNew && (
                              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-400/30">
                                NEW
                              </span>
                            )}
                          </div>
                          {pct > 0 && (
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-[10px] font-mono-code text-emerald-400">{pct}%</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={(e) => handleBookmark(e, rm.slug, rm.title)}
                          aria-label={`Bookmark ${rm.title}`}
                          className={`p-1.5 rounded-lg transition shrink-0 ${
                            isFav ? 'text-yellow-300' : 'text-slate-600 hover:text-slate-300'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {browseTab === 'courses' && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {COURSES_AND_PACKS.map((c) => (
                <Link
                  key={c.slug}
                  to={c.type === 'video-course' ? `/courses/${c.slug}` : `/packs/${c.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-yellow-300/60 transition group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                      {c.type === 'video-course' ? 'Video Course' : 'Lesson Pack'}
                    </span>
                    <span className="text-xs font-mono-code text-slate-400">{c.durationLabel}</span>
                  </div>
                  <h3 className="font-bold text-white group-hover:text-yellow-300 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-yellow-300 shrink-0" />
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{c.description}</p>
                </Link>
              ))}
            </div>
          )}

          {browseTab === 'videos' && (
            <div className="mt-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {catalog.videoSlots.slice(0, 9).map((v) => (
                  <Link
                    key={v.id}
                    to={`/videos/${v.id}`}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-purple-400/60 transition group"
                  >
                    <div className="flex items-center justify-between mb-2 text-xs font-mono-code text-slate-400">
                      <span className="uppercase text-purple-300 font-bold">{v.roadmapSlug}</span>
                      <span>{v.durationTarget}</span>
                    </div>
                    <h3 className="font-bold text-white group-hover:text-yellow-300 flex items-center gap-2">
                      <Video className="h-4 w-4 text-purple-400 shrink-0" />
                      {v.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{v.conceptBrief}</p>
                  </Link>
                ))}
              </div>
              <div className="text-center">
                <Link to="/videos" className="text-xs font-bold text-yellow-300 hover:underline">
                  View All {catalog.videoSlots.length} Walkthrough Videos →
                </Link>
              </div>
            </div>
          )}

          {browseTab === 'best-practices' && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bestPracticeRoadmaps.map((bp) => (
                <Link
                  key={bp.slug}
                  to={`/best-practices/${bp.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-emerald-400/60 transition group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    <span className="text-[11px] font-mono-code text-slate-400">
                      {bp.nodes.length} checks
                    </span>
                  </div>
                  <h3 className="font-bold text-white group-hover:text-yellow-300">{bp.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{bp.tagline}</p>
                </Link>
              ))}
            </div>
          )}

          {browseTab === 'projects' && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catalog.projects.map((p) => (
                <Link
                  key={p.slug}
                  to={`/projects/${p.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-blue-400/60 transition group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-yellow-300 text-slate-950">
                      {p.difficulty}
                    </span>
                    <span className="text-xs font-mono-code text-slate-400">~{p.estimatedHours}h</span>
                  </div>
                  <h3 className="font-bold text-white group-hover:text-yellow-300 flex items-center gap-2">
                    <FolderGit2 className="h-4 w-4 text-blue-400 shrink-0" />
                    {p.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{p.summary}</p>
                </Link>
              ))}
            </div>
          )}

          {browseTab === 'quizzes' && (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catalog.questionBanks.map((qb) => (
                <Link
                  key={qb.slug}
                  to={`/questions/${qb.slug}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-amber-400/60 transition group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                      {qb.category}
                    </span>
                    <span className="text-xs font-mono-code text-slate-400">{qb.questions.length} Qs</span>
                  </div>
                  <h3 className="font-bold text-white group-hover:text-yellow-300">{qb.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5">{qb.description}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* EXTRA COMPETITIVE FEATURES SPOTLIGHT (White Surface) */}
      <section className="max-w-7xl mx-auto px-4 py-14 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-yellow-300">
              Built to beat passive checklists
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1 font-casual">
              Everything extra you get out of the box
            </h2>
          </div>
          <Link to="/profile" className="text-sm font-bold text-blue-600 dark:text-yellow-300 hover:underline">
            Open Your Learning Passport →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Flame,
              title: 'XP, Streaks & Skill Radar',
              desc: 'Earn XP on every node, sprint, project, and quiz. Visualize your coverage on a live SVG radar chart.',
              to: '/profile',
              color: 'text-amber-500',
            },
            {
              icon: GitCompare,
              title: 'Roadmap Comparator',
              desc: 'Compare any two tracks side-by-side (e.g., Frontend vs Full Stack) to see shared & missing skills.',
              to: '/compare',
              color: 'text-purple-500',
            },
            {
              icon: Timer,
              title: 'Focus Pomodoro + Notes',
              desc: 'Run 25/5 focus sprints from the top bar and save personal Markdown notes inside every topic drawer.',
              to: '/r/frontend',
              color: 'text-blue-500',
            },
            {
              icon: Award,
              title: 'Timed Quizzes & PNG Card',
              desc: 'Test yourself in Timed Mock Interview mode and export a shareable Progress Passport PNG.',
              to: '/questions',
              color: 'text-emerald-500',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.title}
                to={feat.to}
                className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-1 transition shadow-[4px_4px_0px_0px_#0f172a] dark:shadow-none"
              >
                <Icon className={`h-6 w-6 mb-3 ${feat.color}`} />
                <h3 className="font-extrabold text-base">{feat.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{feat.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* GUIDES & QUESTIONS FEED (White Section, matching roadmap.sh) */}
      <section className="max-w-7xl mx-auto px-4 py-14 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold font-casual flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-blue-600" />
            Guides & Interview Prep
          </h2>
          <Link to="/guides" className="text-sm font-bold text-blue-600 dark:text-yellow-300 hover:underline">
            View All Guides →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {catalog.guides.slice(0, 8).map((g) => (
            <Link
              key={g.slug}
              to={`/guides/${g.slug}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3.5 hover:border-slate-900 dark:hover:border-yellow-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition"
            >
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{g.title}</div>
                <div className="text-xs text-slate-500 mt-0.5 truncate">{g.summary}</div>
              </div>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                  g.tag === 'Interview'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                    : g.tag === 'Deep Dive'
                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                }`}
              >
                {g.tag}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ACTIVELY MAINTAINED / CHANGELOG + METRICS */}
      <section className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-slate-50/70 dark:bg-slate-900/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-extrabold font-casual flex items-center gap-2">
              <Rocket className="h-5 w-5 text-blue-600" />
              Actively Maintained
            </h2>
            <Link to="/changelog" className="text-xs font-bold text-blue-600 dark:text-yellow-300 hover:underline">
              View Full Changelog →
            </Link>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {catalog.changelog.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                to={item.link || '/changelog'}
                className="py-3 flex items-center justify-between gap-4 hover:text-blue-600 dark:hover:text-yellow-300 transition"
              >
                <div className="min-w-0">
                  <span className="text-xs font-mono-code text-slate-400 mr-3">{item.date}</span>
                  <span className="text-sm font-semibold">{item.title}</span>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                  {item.tag}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-yellow-300 text-slate-950 p-6 flex flex-col justify-between shadow-[5px_5px_0px_0px_#0f172a]">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950 text-yellow-300">
              Practice & Career Ready
            </span>
            <h3 className="text-2xl font-extrabold font-casual mt-3">
              Run Code & Check Your Job Readiness
            </h3>
            <p className="text-sm text-slate-800 mt-2 leading-relaxed">
              Test HTML/CSS/JS widgets live in the browser sandbox or paste any job description to map missing skills directly to 2-page bilingual study guides.
            </p>
          </div>
          <div className="space-y-2 mt-6">
            <div className="flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" /> {catalog.roadmaps.length} Interactive Trails Active
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" /> {catalog.projects.length} Hands-On Portfolio Builds
            </div>
            <Link
              to="/skill-gap"
              className="mt-3 block w-full text-center rounded-xl bg-slate-950 text-yellow-300 py-2.5 text-sm font-bold hover:bg-slate-800 transition"
            >
              Open Skill-Gap Check →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
