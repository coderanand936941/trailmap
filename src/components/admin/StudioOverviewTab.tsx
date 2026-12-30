import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Video,
  Map,
  BookOpen,
  Sparkles,
  Plus,
  Search,
  CheckCircle2,
  Megaphone,
  Lock,
  Unlock,
  Code2,
  Target,
  Zap,
  BookmarkCheck,
  ExternalLink,
  BookMarked,
} from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import { getTopicOverrides } from '../../utils/useKnowledgePack';
import { MAIN_SITE_URL } from '../../config/siteUrls';
import type { Roadmap, VideoSlot } from '../../types/trailmap';

export function StudioOverviewTab({
  onJumpTab,
  externalMainUrl,
}: {
  onJumpTab: (tab: 'overview' | 'videos' | 'topics' | 'roadmaps' | 'content' | 'pages' | 'sync') => void;
  externalMainUrl?: string;
}) {
  const mainOrigin = externalMainUrl || MAIN_SITE_URL;
  const { catalog, hasLocalOverrides, firestoreSynced, upsertVideoSlot, updateSettings } = useCatalog();
  const { pushToast } = useToast();
  const [auditQuery, setAuditQuery] = useState('');

  const topicOverrides = useMemo(() => getTopicOverrides(), []);

  const stats = useMemo(() => {
    const totalNodes = catalog.roadmaps.reduce((acc, r) => acc + r.nodes.length, 0);
    const scriptReady = catalog.videoSlots.filter((v) => v.status === 'script-ready').length;
    const recording = catalog.videoSlots.filter((v) => v.status === 'recording').length;
    const published = catalog.videoSlots.filter((v) => v.status === 'published').length;
    const overrideCount = Object.keys(topicOverrides).length;

    return {
      roadmaps: catalog.roadmaps.length,
      totalNodes,
      videosTotal: catalog.videoSlots.length,
      scriptReady,
      recording,
      published,
      guides: catalog.guides.length,
      projects: catalog.projects.length,
      quizzes: catalog.questionBanks.length,
      customPages: catalog.customPages.length,
      changelog: catalog.changelog.length,
      overrideCount,
    };
  }, [catalog, topicOverrides]);

  const auditRows = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    return catalog.roadmaps
      .filter((r) => !q || r.title.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q))
      .map((rm) => {
        const videoSlots = catalog.videoSlots.filter((v) => v.roadmapSlug === rm.slug);
        const overrides = Object.keys(topicOverrides).filter((k) => k.startsWith(`${rm.slug}:`)).length;
        return { rm, videoSlots, overrides };
      });
  }, [catalog.roadmaps, catalog.videoSlots, auditQuery, topicOverrides]);

  const generateScriptForRoadmap = (rm: Roadmap) => {
    const topNodes = rm.nodes.filter((n) => n.tier !== 'button').slice(0, 4);
    const id = `vid-auto-${rm.slug}-${Date.now().toString().slice(-4)}`;
    const cat: VideoSlot['category'] =
      rm.kind === 'best-practice'
        ? 'best-practices'
        : rm.kind === 'role'
        ? 'role-tracks'
        : 'skill-tracks';

    const newSlot: VideoSlot = {
      id,
      title: `${rm.title}: Complete Visual Roadmap Walkthrough`,
      folderPath: `videos/${cat}/${rm.slug}`,
      fileName: `${rm.slug}-walkthrough.mp4`,
      category: cat,
      roadmapSlug: rm.slug,
      durationTarget: '7:45',
      conceptBrief: `End-to-end 7-8 min practical walkthrough of ${rm.title} covering ${topNodes.map((n) => n.title).join(', ')}.`,
      status: 'script-ready',
      publishedUrl: '',
      scriptSections: [
        {
          timestamp: '0:00 – 0:55',
          heading: `Why ${rm.title} Matters in Production`,
          cue: `[TRAILMAP OVERVIEW] Pan across ${rm.title} flowchart highlighting core pillars.`,
          spokenText: `Welcome back! Today we are breaking down the entire ${rm.title} learning trail in under 8 minutes so you know exactly what to learn first, what to skip for later, and how everything connects in real projects.`,
        },
        {
          timestamp: '0:55 – 3:10',
          heading: `Foundation Core: ${topNodes[0]?.title || 'Fundamentals'} & ${topNodes[1]?.title || 'Workflows'}`,
          cue: `[WHITEBOARD + DIAGRAM] Contrast common beginner confusion vs production mental model.`,
          spokenText: `Start with ${topNodes[0]?.title || 'the core fundamentals'}. Most learners rush into frameworks before solidifying how ${topNodes[1]?.title || 'core data flow'} works under the hood.`,
        },
        {
          timestamp: '3:10 – 5:45',
          heading: `Practical Application: ${topNodes[2]?.title || 'Hands-On Build'}`,
          cue: `[CODE PLAYGROUND] Demo live example inside TrailMap Playground.`,
          spokenText: `Let us jump into TrailMap Playground and trace a realistic ${topNodes[2]?.title || rm.title} pattern line by line, paying special attention to edge cases and performance.`,
        },
        {
          timestamp: '5:45 – 7:00',
          heading: 'Interview Traps & Real Pitfalls',
          cue: `[CALLOUT LIST] Show 3 pitfalls from TrailMap 2-Page Guide.`,
          spokenText: `In technical interviews for ${rm.title}, watch out for these three classic pitfalls: skipped error boundaries, missing observability, and over-engineering early prototypes.`,
        },
        {
          timestamp: '7:00 – 7:45',
          heading: 'Your Next 15-Minute Action Plan',
          cue: `[END CARD] Point viewers to TrailMap EN/HI 2-Page Guide + Daily Drill.`,
          spokenText: `Open this trail on TrailMap, read the bilingual 2-page guide, test the snippet in Playground, and run a 5-card Daily Drill to lock in XP. Happy building!`,
        },
      ],
    };

    upsertVideoSlot(newSlot);
    pushToast({ title: `Generated 7–8m video script for "${rm.title}"!`, tone: 'xp' });
    onJumpTab('videos');
  };

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: 'Roadmaps & Topics',
            value: `${stats.roadmaps}`,
            sub: `${stats.totalNodes} visual topic nodes`,
            icon: Map,
            accent: 'text-blue-600',
            onClick: () => onJumpTab('roadmaps'),
          },
          {
            label: 'Video Script Pipeline',
            value: `${stats.videosTotal}`,
            sub: `${stats.published} published · ${stats.recording} recording`,
            icon: Video,
            accent: 'text-purple-600',
            onClick: () => onJumpTab('videos'),
          },
          {
            label: 'Curriculum Assets',
            value: `${stats.guides + stats.projects + stats.quizzes}`,
            sub: `${stats.guides} guides · ${stats.projects} projects · ${stats.quizzes} quizzes`,
            icon: BookOpen,
            accent: 'text-emerald-600',
            onClick: () => onJumpTab('content'),
          },
          {
            label: 'CMS Overrides & Pages',
            value: `${stats.customPages}`,
            sub: `${stats.overrideCount} custom topic edits · ${stats.changelog} changelog`,
            icon: Sparkles,
            accent: 'text-amber-600',
            onClick: () => onJumpTab('topics'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={card.onClick}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-900 dark:hover:border-yellow-300 transition shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono-code mt-2">{card.value}</div>
              <div className="text-[11px] text-slate-500 mt-1">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Pipeline Bar + Quick Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-600" /> Video Production Pipeline
            </h2>
            <button
              onClick={() => onJumpTab('videos')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Open Teleprompter Studio →
            </button>
          </div>

          <div className="h-3.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="bg-emerald-500"
              style={{ width: `${stats.videosTotal ? (stats.published / stats.videosTotal) * 100 : 0}%` }}
              title={`Published: ${stats.published}`}
            />
            <div
              className="bg-amber-400"
              style={{ width: `${stats.videosTotal ? (stats.recording / stats.videosTotal) * 100 : 0}%` }}
              title={`Recording: ${stats.recording}`}
            />
            <div
              className="bg-indigo-500"
              style={{ width: `${stats.videosTotal ? (stats.scriptReady / stats.videosTotal) * 100 : 0}%` }}
              title={`Script Ready: ${stats.scriptReady}`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 p-3">
              <div className="font-bold text-emerald-700 dark:text-emerald-300">Published</div>
              <div className="text-xl font-extrabold font-mono-code mt-0.5">{stats.published}</div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 p-3">
              <div className="font-bold text-amber-700 dark:text-amber-300">Recording</div>
              <div className="text-xl font-extrabold font-mono-code mt-0.5">{stats.recording}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40 p-3">
              <div className="font-bold text-indigo-700 dark:text-indigo-300">Script Ready</div>
              <div className="text-xl font-extrabold font-mono-code mt-0.5">{stats.scriptReady}</div>
            </div>
          </div>
        </div>

        {/* Live Studio Controls & New Feature Links */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <h2 className="font-extrabold text-sm flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> System Controls & New Features
          </h2>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateSettings({ showAnnouncement: !catalog.settings.showAnnouncement })}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-bold border ${
                catalog.settings.showAnnouncement
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              Banner: {catalog.settings.showAnnouncement ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => updateSettings({ requireAdminPasscode: !catalog.settings.requireAdminPasscode })}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-bold border ${
                catalog.settings.requireAdminPasscode
                  ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              {catalog.settings.requireAdminPasscode ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              PIN Lock: {catalog.settings.requireAdminPasscode ? 'ON' : 'OFF'}
            </button>

            <span className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 font-mono-code text-[11px]">
              {firestoreSynced ? 'Firestore Live' : hasLocalOverrides ? 'Local Draft' : 'Static Seed'}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="font-bold text-slate-500 mb-2">Launch Main Website Tools (New Tab)</div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`${mainOrigin}/playground`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 font-bold hover:border-blue-500"
              >
                <span className="inline-flex items-center gap-1.5"><Code2 className="h-3.5 w-3.5 text-cyan-500" /> Playground</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={`${mainOrigin}/skill-gap`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 font-bold hover:border-blue-500"
              >
                <span className="inline-flex items-center gap-1.5"><Target className="h-3.5 w-3.5 text-emerald-500" /> Skill-Gap Check</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={`${mainOrigin}/drill`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 font-bold hover:border-blue-500"
              >
                <span className="inline-flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-indigo-500" /> Daily Drill</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={`${mainOrigin}/vault`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 font-bold hover:border-blue-500"
              >
                <span className="inline-flex items-center gap-1.5"><BookmarkCheck className="h-3.5 w-3.5 text-amber-500" /> Study Vault</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <a
                href={`${mainOrigin}/ebooks`}
                target="_blank"
                rel="noreferrer"
                className="col-span-2 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 font-bold hover:border-blue-500"
              >
                <span className="inline-flex items-center gap-1.5"><BookMarked className="h-3.5 w-3.5 text-amber-600" /> E-Book Library (300–400p Compendiums)</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Track Coverage & 1-Click Script Generator Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-sm">Roadmap Coverage & 1-Click Script Generator</h2>
            <p className="text-[11px] text-slate-500">
              Audit any of the {catalog.roadmaps.length} roadmaps and auto-generate an 8-minute recording script slot.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={auditQuery}
              onChange={(e) => setAuditQuery(e.target.value)}
              placeholder="Filter roadmaps..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] uppercase font-bold text-slate-500 sticky top-0">
              <tr>
                <th className="px-4 py-2.5">Roadmap</th>
                <th className="px-4 py-2.5">Kind</th>
                <th className="px-4 py-2.5">Nodes</th>
                <th className="px-4 py-2.5">Video Slots</th>
                <th className="px-4 py-2.5">Custom Overrides</th>
                <th className="px-4 py-2.5 text-right">Quick Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditRows.slice(0, 40).map(({ rm, videoSlots, overrides }) => (
                <tr key={rm.slug} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-bold">
                    <a
                      href={`${mainOrigin}/r/${rm.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-blue-600 inline-flex items-center gap-1"
                    >
                      {rm.title} <ExternalLink className="h-3 w-3 opacity-50" />
                    </a>
                    <div className="text-[10px] font-mono-code text-slate-400">/{rm.slug}</div>
                  </td>
                  <td className="px-4 py-2.5 uppercase font-mono-code text-[10px] text-slate-500">{rm.kind}</td>
                  <td className="px-4 py-2.5 font-mono-code font-bold">{rm.nodes.length}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        videoSlots.length > 0
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                      }`}
                    >
                      {videoSlots.length} slots
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono-code text-slate-500">{overrides} edited</td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => generateScriptForRoadmap(rm)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-yellow-300 px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      <Plus className="h-3 w-3" /> Generate 8m Script
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
