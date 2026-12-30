import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  ExternalLink,
  LogIn,
  LogOut,
  Cloud,
  CheckCircle2,
} from 'lucide-react';
import { AuthProvider, useAuth } from './store/useAuthStore';
import { CatalogProvider, useCatalog } from './store/useCatalogStore';
import { LearnerProvider } from './store/useLearnerStore';
import { ToastProvider, useToast } from './components/layout/ToastProvider';
import { AdminPage } from './pages/AdminPage';
import { MAIN_SITE_URL } from './config/siteUrls';

function AdminPortalFrame() {
  const { user, isAdmin, signInEmail, signInGoogle, logout } = useAuth();
  const { firestoreSynced } = useCatalog();
  const { pushToast } = useToast();

  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setAuthBusy(true);
    try {
      await signInEmail(email, password);
      setLoginOpen(false);
      setPassword('');
      pushToast({ title: 'Signed into TrailMap Studio Firebase account!', tone: 'xp' });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : 'Firebase login failed',
        tone: 'info',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Standalone Portal Connection Banner */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 py-2.5 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-yellow-300 font-mono-code">
              <ShieldCheck className="h-4 w-4" />
              Isolated Admin Control Plane
            </span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Cloud className="h-3.5 w-3.5 text-emerald-400" />
              {firestoreSynced ? 'Connected live to Firebase Firestore (anand-59a5f)' : 'Firebase Bridge Ready (anand-59a5f)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1 font-mono-code text-[11px]">
                  <CheckCircle2 className={`h-3.5 w-3.5 ${isAdmin ? 'text-emerald-400' : 'text-amber-400'}`} />
                  {user.email}
                  {isAdmin ? ' · Admin' : ''}
                </span>
                <button
                  onClick={() => logout()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 hover:bg-slate-800 px-2.5 py-1 font-bold text-slate-300"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 font-bold"
              >
                <LogIn className="h-3.5 w-3.5" /> Firebase Admin Sign-In
              </button>
            )}

            <a
              href={MAIN_SITE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-3 py-1 font-extrabold"
            >
              Open Main Website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {loginOpen && !user && (
          <form
            onSubmit={handleEmailSignIn}
            className="max-w-7xl mx-auto mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin email (e.g. coderanand936941@gmail.com)"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs w-64"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Firebase password"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs w-44"
              required
            />
            <button
              type="submit"
              disabled={authBusy}
              className="rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3.5 py-1.5 font-extrabold disabled:opacity-50"
            >
              {authBusy ? 'Signing In...' : 'Sign In with Email'}
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  await signInGoogle();
                  setLoginOpen(false);
                  pushToast({ title: 'Signed in via Google!', tone: 'xp' });
                } catch (err) {
                  pushToast({
                    title: err instanceof Error ? err.message : 'Google sign-in blocked for this domain; use Email/Password or add domain in Firebase Auth.',
                    tone: 'info',
                  });
                }
              }}
              className="rounded-lg border border-slate-700 hover:bg-slate-800 px-3 py-1.5 font-bold text-slate-200"
            >
              Google Sign-In
            </button>
          </form>
        )}
      </div>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<AdminPage externalMainUrl={MAIN_SITE_URL} />} />
          <Route path="/admin" element={<AdminPage externalMainUrl={MAIN_SITE_URL} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export function AdminApp() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <LearnerProvider>
          <ToastProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <AdminPortalFrame />
            </BrowserRouter>
          </ToastProvider>
        </LearnerProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}

export default AdminApp;
