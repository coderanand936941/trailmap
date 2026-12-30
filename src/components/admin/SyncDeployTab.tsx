import { useRef, useState } from 'react';
import { Github, Upload, Download, RotateCcw, CheckCircle2, Globe, Cloud } from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useAuth } from '../../store/useAuthStore';
import { useToast } from '../layout/ToastProvider';
import { downloadTextFile } from '../../utils/exportHelpers';
import {
  getStoredGithubPat,
  parseGithubRepoSlug,
  publishCatalogToGitHub,
  setStoredGithubPat,
} from '../../utils/githubSync';

export function SyncDeployTab() {
  const { catalog, hasLocalOverrides, firestoreSynced, updateSettings, importCatalogJson, publishCatalogToFirestore, resetToSeed } = useCatalog();
  const { user, isAdmin } = useAuth();
  const { pushToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [pat, setPat] = useState(getStoredGithubPat());
  const [branch, setBranch] = useState('main');
  const [publishing, setPublishing] = useState(false);
  const [publishingFirestore, setPublishingFirestore] = useState(false);
  const [lastCommitUrl, setLastCommitUrl] = useState('');

  const handleFirestorePublish = async () => {
    if (!user) {
      pushToast({ title: 'Sign in with your Admin Firebase account first (/login)', tone: 'info' });
      return;
    }
    setPublishingFirestore(true);
    try {
      await publishCatalogToFirestore();
      pushToast({ title: 'Published CMS catalog live to Firebase Firestore!', tone: 'xp' });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : 'Firestore write failed (check Admin permission)',
        tone: 'info',
      });
    } finally {
      setPublishingFirestore(false);
    }
  };

  const handleGitHubPublish = async () => {
    if (!pat.trim()) {
      pushToast({ title: 'Paste your GitHub Token first (saved only in your browser)', tone: 'info' });
      return;
    }
    setStoredGithubPat(pat);
    const { owner, repo } = parseGithubRepoSlug(catalog.settings.githubRepoUrl);
    setPublishing(true);
    try {
      const res = await publishCatalogToGitHub({
        owner,
        repo,
        branch,
        token: pat.trim(),
        catalog,
      });
      setLastCommitUrl(res.commitUrl);
      pushToast({ title: 'Committed CMS changes to GitHub! Pages will rebuild shortly.', tone: 'xp' });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : 'GitHub publish failed',
        tone: 'info',
      });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Brand & Access Settings */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-xs">
        <h2 className="text-base font-extrabold font-casual flex items-center gap-2">
          <Globe className="h-5 w-5 text-blue-600" /> Site Branding & Announcement
        </h2>

        <div>
          <label className="font-bold text-slate-500 block mb-1">Website Name</label>
          <input
            value={catalog.settings.brandName}
            onChange={(e) => updateSettings({ brandName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-sm"
          />
        </div>
        <div>
          <label className="font-bold text-slate-500 block mb-1">Tagline</label>
          <input
            value={catalog.settings.tagline}
            onChange={(e) => updateSettings({ tagline: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
          />
        </div>
        <div>
          <label className="font-bold text-slate-500 block mb-1">GitHub Repo URL</label>
          <input
            value={catalog.settings.githubRepoUrl}
            onChange={(e) => updateSettings({ githubRepoUrl: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
          />
        </div>
        <div>
          <label className="font-bold text-slate-500 block mb-1">Top Announcement Banner</label>
          <input
            value={catalog.settings.announcementText}
            onChange={(e) => updateSettings({ announcementText: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
          />
        </div>
        <label className="inline-flex items-center gap-2 font-bold">
          <input
            type="checkbox"
            checked={catalog.settings.showAnnouncement}
            onChange={(e) => updateSettings({ showAnnouncement: e.target.checked })}
          />
          Show Top Announcement Banner
        </label>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <label className="inline-flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={catalog.settings.requireAdminPasscode}
              onChange={(e) => updateSettings({ requireAdminPasscode: e.target.checked })}
            />
            Lock Admin Portal with Passcode
          </label>
          {catalog.settings.requireAdminPasscode && (
            <input
              value={catalog.settings.adminPasscode}
              onChange={(e) => updateSettings({ adminPasscode: e.target.value })}
              placeholder="Admin passcode"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
            />
          )}
        </div>
      </div>

      {/* GitHub Direct Auto-Publish + Firebase Live Publish + Export/Import */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-xs">
        <div className="rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold flex items-center gap-1.5">
              <Cloud className="h-4 w-4 text-amber-600" /> Instant Firebase Firestore Publish
            </h2>
            {firestoreSynced && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Cloud Synced
              </span>
            )}
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            Signed in as: <strong>{user?.email || 'Not signed in'}</strong>{' '}
            {isAdmin ? '(Admin Authorized)' : '(Sign in as Admin to push)'}
          </p>
          <button
            disabled={publishingFirestore}
            onClick={handleFirestorePublish}
            className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 py-2.5 font-extrabold transition disabled:opacity-50"
          >
            {publishingFirestore ? 'Publishing to Firestore...' : 'Publish Live to Firebase Firestore Now →'}
          </button>
        </div>

        <h2 className="text-base font-extrabold font-casual flex items-center gap-2 pt-2">
          <Github className="h-5 w-5" /> Commit CMS Updates to GitHub Repo
        </h2>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
          All edits made in Admin sync <strong>instantly</strong> in your browser (`localStorage`). To make your new
          roadmaps, extra pages, and video publishes live for <strong>all public visitors</strong>, commit{' '}
          <code className="font-mono-code">public/data/cms-seed.json</code> directly to your repo:
        </p>

        <div className="space-y-2">
          <label className="font-bold text-slate-500 block">
            GitHub Personal Access Token (stored in your browser only — never committed)
          </label>
          <input
            type="password"
            value={pat}
            onChange={(e) => setPat(e.target.value)}
            placeholder="ghp_... or github_pat_..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
          />
          <div className="flex gap-2">
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-28 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
            />
            <button
              disabled={publishing}
              onClick={handleGitHubPublish}
              className="flex-1 rounded-xl bg-slate-900 text-yellow-300 py-2.5 font-extrabold hover:opacity-90 disabled:opacity-50"
            >
              {publishing ? 'Committing to GitHub...' : 'Publish Live to GitHub Repo →'}
            </button>
          </div>
          {lastCommitUrl && (
            <a
              href={lastCommitUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
            >
              <CheckCircle2 className="h-4 w-4" /> View Commit on GitHub
            </a>
          )}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
          <button
            onClick={() => {
              downloadTextFile('cms-seed.json', JSON.stringify(catalog, null, 2), 'application/json');
              pushToast({ title: 'Downloaded cms-seed.json!' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 font-bold"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 font-bold"
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              f.text().then((txt) => {
                const res = importCatalogJson(txt);
                pushToast({ title: res.ok ? 'Imported CMS catalog!' : res.error || 'Import failed' });
              });
            }}
          />
          {hasLocalOverrides && (
            <button
              onClick={() => {
                if (window.confirm('Discard unsaved local browser overrides and revert to repo seed?')) {
                  resetToSeed();
                  pushToast({ title: 'Reverted to repo seed', tone: 'info' });
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl text-rose-600 px-3 py-2 font-bold hover:bg-rose-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Overrides
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
