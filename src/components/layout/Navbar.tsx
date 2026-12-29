import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  Search,
  Flame,
  Timer,
  Sun,
  Moon,
  Github,
  SlidersHorizontal,
  X,
  Compass,
  BookOpen,
  FolderGit2,
  HelpCircle,
  ShieldCheck,
  GitCompare,
  Users,
  Sparkles,
  Video,
  UserCircle2,
  ChevronDown,
} from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useLearner } from '../../store/useLearnerStore';

export function Navbar({
  onOpenSearch,
  onTogglePomodoro,
}: {
  onOpenSearch: () => void;
  onTogglePomodoro: () => void;
}) {
  const { catalog } = useCatalog();
  const { learner, toggleTheme } = useLearner();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const publishedVideosCount = catalog.videoSlots.filter(
    (v) => v.status === 'published' && Boolean(v.publishedUrl?.trim())
  ).length;

  const pinnedNavPages = catalog.customPages.filter((p) => p.published && p.showInNav);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onOpenSearch]);

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  return (
    <>
      {catalog.settings.showAnnouncement && catalog.settings.announcementText && (
        <div className="bg-slate-950 text-slate-300 text-[11px] font-medium px-4 py-1 text-center border-b border-slate-800/80">
          <span className="text-yellow-300 font-bold mr-1.5">TrailMap</span>
          <span>{catalog.settings.announcementText}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0b1120] text-slate-100 border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          {/* Left: Brand + Explore Dropdown + Compact Single-Line Primary Nav */}
          <div className="flex items-center gap-2 lg:gap-3 min-w-0">
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <div className="h-9 w-9 rounded-xl bg-yellow-300 text-slate-950 font-casual font-bold text-xl flex items-center justify-center border-2 border-white/10 group-hover:rotate-[-4deg] transition">
                t.
              </div>
              <span className="font-extrabold tracking-tight text-base sm:text-lg text-white whitespace-nowrap">
                {catalog.settings.brandName}
              </span>
            </Link>

            <button
              onClick={() => setDrawerOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition shrink-0 whitespace-nowrap"
              aria-label="Open Navigation Drawer"
            >
              {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="hidden sm:inline">Explore</span>
              <ChevronDown className="h-3.5 w-3.5 hidden sm:inline opacity-70" />
            </button>

            <nav className="hidden lg:flex items-center gap-0.5 text-[13px] font-medium whitespace-nowrap">
              {[
                { label: 'Roadmaps', to: '/roadmaps', extra: '' },
                { label: 'Best Practices', to: '/best-practices', extra: 'hidden xl:inline-flex' },
                { label: 'Projects', to: '/projects', extra: '' },
                { label: 'Guides', to: '/guides', extra: '' },
                { label: 'Questions', to: '/questions', extra: '' },
                { label: 'Compare', to: '/compare', extra: '' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-2.5 py-1.5 rounded-lg transition whitespace-nowrap ${item.extra} ${
                    isActive(item.to)
                      ? 'bg-slate-800 text-yellow-300 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              {publishedVideosCount > 0 && (
                <Link
                  to="/videos"
                  className={`px-2.5 py-1.5 rounded-lg transition inline-flex items-center gap-1 whitespace-nowrap ${
                    isActive('/videos')
                      ? 'bg-slate-800 text-yellow-300 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  Videos
                </Link>
              )}
              {pinnedNavPages.slice(0, 1).map((cp) => (
                <Link
                  key={cp.slug}
                  to={`/page/${cp.slug}`}
                  className={`hidden xl:inline-flex px-2.5 py-1.5 rounded-lg transition whitespace-nowrap max-w-[130px] truncate ${
                    isActive(`/page/${cp.slug}`)
                      ? 'bg-slate-800 text-yellow-300 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {cp.title}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Search, Pomodoro, Streak/XP, Theme, GitHub, Admin, Profile */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white transition whitespace-nowrap"
            >
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden xl:inline font-mono-code text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={onTogglePomodoro}
              title="Open Study Focus Timer"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-slate-800/80 hover:bg-slate-800 px-2 py-1.5 text-xs font-semibold text-slate-200 transition whitespace-nowrap"
            >
              <Timer className="h-3.5 w-3.5 text-yellow-300" />
            </button>

            <Link
              to="/profile"
              title="Your XP & Daily Streak"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-amber-400/10 border border-amber-400/30 px-2.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/20 transition whitespace-nowrap"
            >
              <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>{learner.streakDays}d</span>
              <span className="text-slate-500">·</span>
              <span>{learner.xp} XP</span>
            </Link>

            <button
              onClick={toggleTheme}
              className="rounded-xl p-1.5 sm:p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition"
              aria-label="Toggle Light/Dark theme"
            >
              {learner.theme === 'dark' ? <Sun className="h-4 w-4 text-yellow-300" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href={catalog.settings.githubRepoUrl}
              target="_blank"
              rel="noreferrer"
              title="View Public GitHub Repo"
              className="hidden md:inline-flex rounded-xl p-1.5 sm:p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition"
            >
              <Github className="h-4 w-4" />
            </a>

            <Link
              to="/admin"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                isActive('/admin')
                  ? 'bg-yellow-300 text-slate-950'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              <span>Admin</span>
            </Link>

            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-white transition whitespace-nowrap"
              title="Learner Profile"
            >
              <UserCircle2 className="h-4 w-4 text-yellow-300 shrink-0" />
              <span className="hidden 2xl:inline max-w-[80px] truncate">{learner.profileName}</span>
            </Link>
          </div>
        </div>

        {/* Slide-down Explore Navigation Drawer */}
        {drawerOpen && (
          <div className="border-t border-slate-800 bg-[#0f172a] shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  to: '/get-started',
                  title: 'Get Started',
                  desc: 'Not sure where to begin? Pick your first trail.',
                  icon: Compass,
                  color: 'text-yellow-300',
                },
                {
                  to: '/roadmaps',
                  title: 'All Roadmaps',
                  desc: 'Browse interactive role and skill maps.',
                  icon: Sparkles,
                  color: 'text-purple-400',
                },
                {
                  to: '/best-practices',
                  title: 'Best Practices',
                  desc: 'Interactive engineering & security checklists.',
                  icon: ShieldCheck,
                  color: 'text-emerald-400',
                },
                {
                  to: '/projects',
                  title: 'Project Ideas',
                  desc: 'Real portfolio builds with checkable requirements.',
                  icon: FolderGit2,
                  color: 'text-blue-400',
                },
                {
                  to: '/guides',
                  title: 'Guides & Deep Dives',
                  desc: 'Jargon-free technical explainers & cheat sheets.',
                  icon: BookOpen,
                  color: 'text-sky-400',
                },
                {
                  to: '/questions',
                  title: 'Questions & Quiz Arena',
                  desc: 'Study Q&A banks + timed mock interviews.',
                  icon: HelpCircle,
                  color: 'text-amber-400',
                },
                {
                  to: '/compare',
                  title: 'Compare Trails',
                  desc: 'Compare two roadmaps side-by-side for overlaps.',
                  icon: GitCompare,
                  color: 'text-pink-400',
                },
                {
                  to: '/teams',
                  title: 'TrailMap for Teams',
                  desc: 'Level up engineering onboarding & skill matrices.',
                  icon: Users,
                  color: 'text-indigo-400',
                },
                {
                  to: '/roadmaps?g=AI+%26+Agents',
                  title: 'AI, Codex & Agents',
                  desc: 'AI Engineer, OpenAI Codex, Claude Code & MCP.',
                  icon: Sparkles,
                  color: 'text-yellow-300',
                },
                {
                  to: '/newsletters',
                  title: 'Newsletters',
                  desc: 'Weekly digest of new roadmaps & deep dives.',
                  icon: BookOpen,
                  color: 'text-cyan-400',
                },
                {
                  to: '/about',
                  title: 'About & FAQs',
                  desc: 'How TrailMap works and how progress is stored.',
                  icon: HelpCircle,
                  color: 'text-slate-300',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.to}
                    to={card.to}
                    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 hover:border-yellow-300/60 hover:bg-slate-800/80 transition"
                  >
                    <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${card.color}`} />
                    <div>
                      <div className="text-sm font-bold text-white">{card.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{card.desc}</div>
                    </div>
                  </Link>
                );
              })}

              {pinnedNavPages.length > 0 && (
                <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-slate-800 flex flex-wrap gap-2">
                  <span className="text-xs font-semibold text-slate-400 py-1">Extra Pages:</span>
                  {pinnedNavPages.map((cp) => (
                    <Link
                      key={cp.slug}
                      to={`/page/${cp.slug}`}
                      className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-slate-200 hover:bg-yellow-300 hover:text-slate-950 transition"
                    >
                      {cp.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
