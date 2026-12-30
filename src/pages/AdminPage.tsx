import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Video,
  Map,
  BookOpen,
  FilePlus2,
  Settings2,
  ExternalLink,
  Lock,
  LayoutDashboard,
  Languages,
  BarChart3,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { StudioOverviewTab } from '../components/admin/StudioOverviewTab';
import { VideoStudioTab } from '../components/admin/VideoStudioTab';
import { RoadmapsCmsTab } from '../components/admin/RoadmapsCmsTab';
import { TopicArticlesCmsTab } from '../components/admin/TopicArticlesCmsTab';
import { ContentCmsTab } from '../components/admin/ContentCmsTab';
import { PagesCmsTab } from '../components/admin/PagesCmsTab';
import { SyncDeployTab } from '../components/admin/SyncDeployTab';

export function AdminPage({ externalMainUrl }: { externalMainUrl?: string }) {
  const { catalog } = useCatalog();
  const [tab, setTab] = useState<'overview' | 'videos' | 'topics' | 'roadmaps' | 'content' | 'pages' | 'sync'>('overview');
  const [unlocked, setUnlocked] = useState(() => !catalog.settings.requireAdminPasscode);
  const [pinInput, setPinInput] = useState('');
  const [pinErr, setPinErr] = useState('');

  if (catalog.settings.requireAdminPasscode && !unlocked) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 bg-slate-50 dark:bg-slate-950">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pinInput === catalog.settings.adminPasscode) {
              setUnlocked(true);
              setPinErr('');
            } else {
              setPinErr('Incorrect passcode.');
            }
          }}
          className="w-full max-w-sm rounded-2xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 p-6 space-y-4 shadow-[5px_5px_0px_0px_#0f172a]"
        >
          <div className="flex items-center gap-2 font-extrabold text-lg font-casual">
            <Lock className="h-5 w-5 text-blue-600" /> Admin Studio Lock
          </div>
          <p className="text-xs text-slate-500">
            Enter your Admin passcode to manage roadmaps, extra pages, and video scripts.
          </p>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Passcode"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800"
          />
          {pinErr && <p className="text-xs font-bold text-rose-600">{pinErr}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 text-yellow-300 py-2.5 text-sm font-bold"
          >
            Unlock Admin Studio
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {/* Admin Top Header */}
      <div className="bg-[#0b1120] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-code text-yellow-300 mb-1">
              <LayoutDashboard className="h-4 w-4" /> TrailMap Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual">
              Admin Studio & Video Script Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Manage all roadmaps, guides, projects, quizzes, unlimited extra pages, and 7–8 minute recording scripts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {externalMainUrl ? (
              <a
                href={externalMainUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 text-slate-950 px-4 py-2 text-xs font-extrabold hover:bg-yellow-200"
              >
                View Main Website <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 text-slate-950 px-4 py-2 text-xs font-extrabold hover:bg-yellow-200"
              >
                View Main Website <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap gap-1.5 pb-3">
          {[
            { id: 'overview' as const, label: 'Command Analytics & Audit', icon: BarChart3 },
            { id: 'videos' as const, label: `Video Studio & Scripts (${catalog.videoSlots.length})`, icon: Video },
            { id: 'topics' as const, label: 'Topic Guides & YouTube (EN/HI)', icon: Languages },
            { id: 'roadmaps' as const, label: `Roadmaps & Nodes (${catalog.roadmaps.length})`, icon: Map },
            { id: 'pages' as const, label: `Extra Pages (${catalog.customPages.length})`, icon: FilePlus2 },
            { id: 'content' as const, label: 'Guides, Projects & Quizzes', icon: BookOpen },
            { id: 'sync' as const, label: 'Publish & GitHub Sync', icon: Settings2 },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  tab === item.id
                    ? 'bg-white text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6">
        {tab === 'overview' && <StudioOverviewTab onJumpTab={setTab} externalMainUrl={externalMainUrl} />}
        {tab === 'videos' && <VideoStudioTab />}
        {tab === 'topics' && <TopicArticlesCmsTab />}
        {tab === 'roadmaps' && <RoadmapsCmsTab />}
        {tab === 'pages' && <PagesCmsTab />}
        {tab === 'content' && <ContentCmsTab />}
        {tab === 'sync' && <SyncDeployTab />}
      </div>
    </div>
  );
}
