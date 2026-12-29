import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CatalogProvider } from './store/useCatalogStore';
import { LearnerProvider } from './store/useLearnerStore';
import { ToastProvider } from './components/layout/ToastProvider';
import { Navbar } from './components/layout/Navbar';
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
import { GetStartedPage, TeamsPage, ChangelogPage, PublicVideosPage } from './pages/StaticPages';
import { CustomPageView } from './pages/CustomPageView';
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [pomodoroOpen, setPomodoroOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        onTogglePomodoro={() => setPomodoroOpen((o) => !o)}
      />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/roadmaps" element={<RoadmapsDirectoryPage />} />
          <Route path="/r/:slug" element={<RoadmapDetailPage />} />
          <Route path="/best-practices" element={<BestPracticesPage />} />
          <Route path="/best-practices/:slug" element={<BestPracticesPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectsPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/:slug" element={<GuidesPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          <Route path="/questions/:slug" element={<QuestionsPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/account" element={<Navigate to="/profile" replace />} />
          <Route path="/login" element={<Navigate to="/profile" replace />} />
          <Route path="/get-started" element={<GetStartedPage />} />
          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/videos" element={<PublicVideosPage />} />
          <Route path="/page/:slug" element={<CustomPageView />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading Admin Studio...</div>}>
                <AdminPage />
              </Suspense>
            }
          />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading Admin Studio...</div>}>
                <AdminPage />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <PomodoroWidget open={pomodoroOpen} onClose={() => setPomodoroOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <CatalogProvider>
      <LearnerProvider>
        <ToastProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <AppShell />
          </BrowserRouter>
        </ToastProvider>
      </LearnerProvider>
    </CatalogProvider>
  );
}

export default App;
