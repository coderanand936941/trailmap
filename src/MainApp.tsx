import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider } from './store/useAuthStore';
import { CatalogProvider, useCatalog } from './store/useCatalogStore';
import { LearnerProvider } from './store/useLearnerStore';
import { ToastProvider } from './components/layout/ToastProvider';
import { SidebarShell } from './components/layout/SidebarShell';
import { Footer } from './components/layout/Footer';
import { SearchModal } from './components/layout/SearchModal';
import { PomodoroWidget } from './components/layout/PomodoroWidget';

import { HomePage } from './pages/HomePage';
import { RoadmapsDirectoryPage } from './pages/RoadmapsDirectoryPage';
import { RoadmapDetailPage } from './pages/RoadmapDetailPage';
import { BestPracticesPage } from './pages/BestPracticesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { GuidesPage } from './pages/GuidesPage';
import { QuestionsPage } from './pages/QuestionsPage';
import { ComparePage } from './pages/ComparePage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { AccountPage } from './pages/AccountPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { CoursesPage } from './pages/CoursesPage';
import { VideosPage } from './pages/VideosPage';
import {
  GetStartedPage,
  TeamsPage,
  ChangelogPage,
  NewslettersPage,
  AdvertisePage,
  AboutFaqPage,
  TermsPage,
  PrivacyPage,
} from './pages/StaticPages';
import { CustomPageView } from './pages/CustomPageView';

const TopicArticlePage = lazy(() =>
  import('./pages/TopicArticlePage').then((m) => ({ default: m.TopicArticlePage }))
);
const VaultPage = lazy(() => import('./pages/VaultPage').then((m) => ({ default: m.VaultPage })));
const DailyDrillPage = lazy(() =>
  import('./pages/DailyDrillPage').then((m) => ({ default: m.DailyDrillPage }))
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage }))
);
const SkillGapPage = lazy(() =>
  import('./pages/SkillGapPage').then((m) => ({ default: m.SkillGapPage }))
);
const EbooksPage = lazy(() =>
  import('./pages/EbooksPage').then((m) => ({ default: m.EbooksPage }))
);

const SLUG_ALIASES: Record<string, string> = {
  'full-stack': 'fullstack',
  'datastructures-and-algorithms': 'dsa',
  'code-review': 'code-review-skill',
  'api-security-best-practices': 'api-security',
  'frontend-performance-best-practices': 'frontend-performance',
  'backend-performance-best-practices': 'backend-performance',
  'code-review-best-practices': 'code-review',
};

function RoadmapShortcutRoute() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { catalog } = useCatalog();
  const resolved = SLUG_ALIASES[slug] || slug;
  const match = catalog.roadmaps.find((r) => r.slug === resolved);
  if (!match) return <Navigate to="/" replace />;
  const dest = match.kind === 'best-practice' ? `/best-practices/${match.slug}` : `/r/${match.slug}`;
  return <Navigate to={dest} replace />;
}

function MainAppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [pomodoroOpen, setPomodoroOpen] = useState(false);

  return (
    <SidebarShell
      onOpenSearch={() => setSearchOpen(true)}
      onTogglePomodoro={() => setPomodoroOpen((o) => !o)}
    >
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/account/:tab" element={<AccountPage />} />
          <Route path="/u/:handle" element={<PublicProfilePage />} />

          <Route path="/roadmaps" element={<RoadmapsDirectoryPage />} />
          <Route path="/r/:slug" element={<RoadmapDetailPage />} />
          <Route
            path="/topic/:roadmapSlug/:nodeId"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading 2-Page Guide...</div>}>
                <TopicArticlePage />
              </Suspense>
            }
          />
          <Route path="/best-practices" element={<BestPracticesPage />} />
          <Route path="/best-practices/:slug" element={<BestPracticesPage />} />

          <Route path="/packs" element={<CoursesPage />} />
          <Route path="/packs/:slug" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CoursesPage />} />
          <Route path="/courses/:slug/:chapterSlug/:lessonSlug" element={<CoursesPage />} />

          <Route path="/videos" element={<VideosPage />} />
          <Route path="/videos/:slug" element={<VideosPage />} />

          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectsPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:slug" element={<GuidesPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/questions/:slug" element={<QuestionsPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route
            path="/vault"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading Study Vault...</div>}>
                <VaultPage />
              </Suspense>
            }
          />
          <Route
            path="/drill"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading Daily Drill...</div>}>
                <DailyDrillPage />
              </Suspense>
            }
          />
          <Route
            path="/playground"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading Code Playground...</div>}>
                <PlaygroundPage />
              </Suspense>
            }
          />
          <Route
            path="/skill-gap"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading Skill-Gap Analyzer...</div>}>
                <SkillGapPage />
              </Suspense>
            }
          />
          <Route
            path="/ebooks"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Loading E-Book Library...</div>}>
                <EbooksPage />
              </Suspense>
            }
          />
          <Route
            path="/ebooks/:bookId"
            element={
              <Suspense fallback={<div className="p-16 text-center text-sm font-bold">Opening E-Book Reader...</div>}>
                <EbooksPage />
              </Suspense>
            }
          />
          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/get-started" element={<GetStartedPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/newsletters" element={<NewslettersPage />} />
          <Route path="/advertise" element={<AdvertisePage />} />
          <Route path="/about" element={<AboutFaqPage />} />
          <Route path="/faqs" element={<AboutFaqPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/page/:slug" element={<CustomPageView />} />

          <Route path="/:slug" element={<RoadmapShortcutRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <PomodoroWidget open={pomodoroOpen} onClose={() => setPomodoroOpen(false)} />
    </SidebarShell>
  );
}

export function MainApp() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <LearnerProvider>
          <ToastProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <MainAppShell />
            </BrowserRouter>
          </ToastProvider>
        </LearnerProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}

export default MainApp;
