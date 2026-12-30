import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Home,
  LayoutDashboard,
  Map,
  GraduationCap,
  Video,
  FolderGit2,
  BookOpen,
  HelpCircle,
  GitCompare,
  Mail,
  Timer,
  Sun,
  Moon,
  UserCircle2,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Users,
  Award,
  CreditCard,
  Settings,
  Github,
  Flame,
  Sparkles,
  BookmarkCheck,
  Zap,
  Code2,
  Target,
  BookMarked,
} from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useLearner } from '../../store/useLearnerStore';
import { useAuth } from '../../store/useAuthStore';
import { useToast } from './ToastProvider';
import { LangSwitcher } from '../common/LangSwitcher';
import { getLearnerRank } from '../../utils/xpLevels';

export function SidebarShell({
  onOpenSearch,
  onTogglePomodoro,
  children,
}: {
  onOpenSearch: () => void;
  onTogglePomodoro: () => void;
  children: React.ReactNode;
}) {
  const { catalog } = useCatalog();
  const { learner, toggleTheme } = useLearner();
  const { user, logout } = useAuth();
  const { pushToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const rank = getLearnerRank(learner.xp);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const pinnedNavPages = catalog.customPages.filter((p) => p.published && p.showInNav);

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountDropdownOpen(false);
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
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const mainLinks = [
    { label: 'Home', to: '/', icon: Home },
    ...(user ? [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }] : []),
    { label: 'Roadmaps', to: '/roadmaps', icon: Map },
    { label: 'Courses', to: '/packs', icon: GraduationCap },
    { label: 'E-Books', to: '/ebooks', icon: BookMarked },
    { label: 'Videos', to: '/videos', icon: Video },
    { label: 'Projects', to: '/projects', icon: FolderGit2 },
    { label: 'Guides', to: '/guides', icon: BookOpen },
    { label: 'Questions', to: '/questions', icon: HelpCircle },
    { label: 'Daily Drill', to: '/drill', icon: Zap },
    { label: 'Playground', to: '/playground', icon: Code2 },
    { label: 'Skill Gap', to: '/skill-gap', icon: Target },
    { label: 'Study Vault', to: '/vault', icon: BookmarkCheck },
    { label: 'Compare', to: '/compare', icon: GitCompare },
    { label: 'Newsletters', to: '/newsletters', icon: Mail },
  ];

  const handleLogout = async () => {
    await logout();
    pushToast({ title: 'Signed out cleanly', tone: 'info' });
    navigate('/');
  };

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-[#0f172a] text-slate-200 select-none">
      {/* Top Brand + Search */}
      <div className="p-3.5 border-b border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-yellow-300 text-slate-950 font-casual font-bold text-lg flex items-center justify-center group-hover:rotate-[-4deg] transition">
              t.
            </div>
            <span className="font-extrabold tracking-tight text-base text-white">
              {catalog.settings.brandName}
            </span>
          </Link>

          <button
            onClick={toggleTheme}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-yellow-300 transition"
            aria-label="Toggle theme"
            title="Toggle Light / Dark theme"
          >
            {learner.theme === 'dark' ? <Sun className="h-4 w-4 text-yellow-300" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <button
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-400 hover:border-slate-600 hover:text-slate-200 transition"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" /> Search...
          </span>
          <kbd className="font-mono-code text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
            ⌘K
          </kbd>
        </button>

        <LangSwitcher compact />
      </div>

      {/* Main Nav Links */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        <div>
          <div className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Main
          </div>
          <nav className="space-y-0.5">
            {mainLinks.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition ${
                    active
                      ? 'bg-slate-800 text-yellow-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
            {pinnedNavPages.map((cp) => (
              <Link
                key={cp.slug}
                to={`/page/${cp.slug}`}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition ${
                  isActive(`/page/${cp.slug}`)
                    ? 'bg-slate-800 text-yellow-300 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0 text-purple-400" />
                <span className="truncate">{cp.title}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Tools & Shortcuts */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <button
            onClick={onTogglePomodoro}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-800/60 hover:text-white transition"
          >
            <span className="inline-flex items-center gap-2">
              <Timer className="h-4 w-4 text-yellow-300" /> Focus Timer
            </span>
            <span className="font-mono-code text-[10px] text-slate-400">
              {learner.pomodoroSessions.length} sprints
            </span>
          </button>

          <Link
            to="/dashboard"
            className="block px-2.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-br from-amber-400/15 to-yellow-300/5 border border-amber-400/25 text-amber-300 hover:border-amber-300/50 transition space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5" /> {learner.streakDays}d · Lvl {rank.level}
              </span>
              <span className="font-mono-code font-bold">{learner.xp} XP</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${rank.progressPct}%` }}
              />
            </div>
            <div className="text-[10px] text-amber-200/80 font-medium truncate">
              {rank.titleEn} · {rank.titleHi}
            </div>
          </Link>
        </div>

        {/* More / Footer Links inside sidebar (matches roadmap.sh sidebar!) */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            More
          </div>
          <div className="grid grid-cols-2 gap-1 px-1 text-[11px] text-slate-400">
            <Link to="/get-started" className="px-1.5 py-1 hover:text-yellow-300">Get started</Link>
            <Link to="/teams" className="px-1.5 py-1 hover:text-yellow-300">Teams</Link>
            <Link to="/about" className="px-1.5 py-1 hover:text-yellow-300">FAQs</Link>
            <Link to="/advertise" className="px-1.5 py-1 hover:text-yellow-300">Advertise</Link>
            <Link to="/terms" className="px-1.5 py-1 hover:text-yellow-300">Terms</Link>
            <Link to="/privacy" className="px-1.5 py-1 hover:text-yellow-300">Privacy</Link>
          </div>
          <a
            href={catalog.settings.githubRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 mx-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] text-slate-400 hover:text-white hover:bg-slate-800/70"
          >
            <Github className="h-3.5 w-3.5" /> GitHub Source
          </a>
        </div>
      </div>

      {/* Bottom Auth / Account Block */}
      <div className="p-3 border-t border-slate-800/90 relative">
        {user ? (
          <div>
            {accountDropdownOpen && (
              <div className="absolute bottom-full left-3 right-3 mb-2 rounded-xl border border-slate-700 bg-slate-900 shadow-2xl py-1.5 text-xs z-50">
                <div className="px-3 py-1.5 border-b border-slate-800">
                  <div className="font-bold text-white truncate">{user.displayName || learner.profileName}</div>
                  <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                </div>
                <Link to="/account" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <LayoutDashboard className="h-3.5 w-3.5 text-yellow-300" /> Activity & Account
                </Link>
                <Link to="/account/update-profile" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <UserCircle2 className="h-3.5 w-3.5 text-blue-400" /> Skill Profile
                </Link>
                <Link to="/account/friends" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <Users className="h-3.5 w-3.5 text-emerald-400" /> Friends
                </Link>
                <Link to="/account/roadmaps" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <Map className="h-3.5 w-3.5 text-purple-400" /> Custom Roadmaps
                </Link>
                <Link to="/account/road-card" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <CreditCard className="h-3.5 w-3.5 text-amber-400" /> Road Card
                </Link>
                <Link to="/account/certificates" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <Award className="h-3.5 w-3.5 text-yellow-300" /> Certificates
                </Link>
                <Link to="/account/settings" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-800">
                  <Settings className="h-3.5 w-3.5 text-slate-400" /> Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-400 hover:bg-slate-800 border-t border-slate-800 mt-1"
                >
                  <LogOut className="h-3.5 w-3.5" /> Logout
                </button>
              </div>
            )}

            <button
              onClick={() => setAccountDropdownOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-3 py-2.5 text-xs font-bold transition"
            >
              <span className="flex items-center gap-2 min-w-0">
                <UserCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{user.displayName || user.email?.split('@')[0] || 'Account'}</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <Link
              to="/signup"
              className="block w-full text-center rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-2 text-xs font-bold transition"
            >
              Sign Up Free
            </Link>
            <Link
              to="/login"
              className="block w-full text-center rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-200 py-2 text-xs font-semibold transition"
            >
              Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0f172a]">
      {/* Fixed Left Sidebar (Desktop lg+) */}
      <aside className="no-print hidden lg:block w-56 shrink-0 sticky top-0 h-screen border-r border-slate-800 z-40">
        <SidebarBody />
      </aside>

      {/* Mobile Top Bar (< lg) */}
      <header className="no-print lg:hidden sticky top-0 z-40 bg-[#0f172a] text-white border-b border-slate-800 px-3 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2 font-extrabold">
            <span className="h-7 w-7 rounded-lg bg-yellow-300 text-slate-950 font-casual font-bold flex items-center justify-center">
              t.
            </span>
            <span>{catalog.settings.brandName}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-lg bg-slate-800 text-slate-300"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
          {user ? (
            <Link to="/dashboard" className="px-2.5 py-1.5 rounded-lg bg-purple-600 text-xs font-bold text-white">
              Dashboard
            </Link>
          ) : (
            <Link to="/login" className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs font-bold text-yellow-300">
              Login
            </Link>
          )}
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex bg-slate-950/70" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-64 h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarBody />
          </div>
        </div>
      )}

      {/* Main Content Area (Crisp White/Dark Surface wrapped cleanly like roadmap.sh) */}
      <div className="flex-1 min-w-0 flex flex-col bg-white dark:bg-slate-950 lg:rounded-tl-2xl overflow-x-hidden pb-16 lg:pb-0">
        {children}
      </div>

      {/* Thumb-Friendly Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0f172a]/95 backdrop-blur border-t border-slate-800 text-slate-300 grid grid-cols-5 h-15 px-1"
      >
        {[
          { label: 'Home', to: '/', icon: Home },
          { label: 'Trails', to: '/roadmaps', icon: Map },
          { label: 'E-Books', to: '/ebooks', icon: BookMarked },
          { label: 'Code', to: '/playground', icon: Code2 },
          { label: 'Skill Gap', to: '/skill-gap', icon: Target },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                active ? 'text-yellow-300' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
