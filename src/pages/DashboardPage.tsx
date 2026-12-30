import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Plus,
  CheckCircle2,
  Circle,
  ArrowRight,
  GraduationCap,
  Video,
  Sparkles,
  Cloud,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../store/useAuthStore';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { COURSES_AND_PACKS } from '../data/coursesData';
import { useToast } from '../components/layout/ToastProvider';
import { ActivityHeatmap } from '../components/common/ActivityHeatmap';

export function DashboardPage() {
  const { user } = useAuth();
  const { catalog } = useCatalog();
  const { learner, syncingCloud, setNodeStatus, toggleOnboardingStep } = useLearner();
  const { pushToast } = useToast();

  const followedSlugs = Array.from(new Set([...learner.subscribedRoadmaps, ...learner.favorites]));
  const followedRoadmaps = catalog.roadmaps.filter((r) => followedSlugs.includes(r.slug));
  const [selectedSlug, setSelectedSlug] = useState(followedRoadmaps[0]?.slug || 'ai-engineer');
  const [showOnboarding, setShowOnboarding] = useState(true);

  const activeRoadmap =
    followedRoadmaps.find((r) => r.slug === selectedSlug) ||
    catalog.roadmaps.find((r) => r.slug === 'ai-engineer') ||
    catalog.roadmaps[0];

  const activeMap = learner.progress[activeRoadmap.slug] ?? {};
  const activeDoneCount = activeRoadmap.nodes.filter((n) => activeMap[n.id] === 'done').length;
  const activePct = activeRoadmap.nodes.length
    ? Math.round((activeDoneCount / activeRoadmap.nodes.length) * 100)
    : 0;

  const upNextNodes = activeRoadmap.nodes
    .filter((n) => activeMap[n.id] !== 'done' && n.tier !== 'button')
    .slice(0, 4);

  const onboardingSteps = [
    { id: 'pick-roadmap', label: 'Pick & bookmark a roadmap', to: '/roadmaps' },
    { id: 'mark-3-topics', label: 'Mark 3 topics you know Done', to: `/r/${activeRoadmap.slug}` },
    { id: 'take-quiz', label: 'Take a timed interview quiz', to: '/questions' },
    { id: 'run-pomodoro', label: 'Finish one Pomodoro focus sprint', to: `/r/${activeRoadmap.slug}` },
    { id: 'start-project', label: 'Check off a project milestone', to: '/projects' },
    { id: 'road-card', label: 'Customize your GitHub Road Card', to: '/account/road-card' },
  ];
  const onboardingCount = onboardingSteps.filter((s) => learner.onboardingDone?.includes(s.id)).length;

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Dashboard Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.displayName || learner.profileName}
            </h1>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <Cloud className="h-3.5 w-3.5 text-emerald-500" />
              {user
                ? syncingCloud
                  ? 'Syncing progress with Firebase...'
                  : `Synced to Firebase (${user.email})`
                : 'Guest mode (Sign in to sync across devices)'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/account/roadmaps"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Custom Roadmap
            </Link>
            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
            >
              Account & Road Card →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* MAIN CENTER COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            {/* Your Roadmaps Split Card (matches roadmap.sh/dashboard) */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="font-extrabold text-sm">Your roadmaps</h2>
                <Link to="/roadmaps" className="text-xs font-bold text-blue-600 hover:underline">
                  + Add a roadmap
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left List */}
                <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                  {followedRoadmaps.map((rm) => {
                    const rmMap = learner.progress[rm.slug] ?? {};
                    const done = rm.nodes.filter((n) => rmMap[n.id] === 'done').length;
                    const pct = rm.nodes.length ? Math.round((done / rm.nodes.length) * 100) : 0;
                    const active = activeRoadmap.slug === rm.slug;
                    return (
                      <button
                        key={rm.slug}
                        onClick={() => setSelectedSlug(rm.slug)}
                        className={`w-full px-4 py-3 text-left flex items-center justify-between gap-2 transition ${
                          active ? 'bg-slate-100 dark:bg-slate-800 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs truncate">{rm.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {done > 0 ? 'In progress' : 'Bookmarked'}
                          </div>
                        </div>
                        <span className="text-xs font-mono-code font-bold text-emerald-600 shrink-0">
                          {pct}%
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right Detail + Up Next */}
                <div className="md:col-span-7 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-lg">{activeRoadmap.title}</h3>
                      <p className="text-xs text-slate-500 font-mono-code">
                        {activeDoneCount} of {activeRoadmap.nodes.length} topics done
                      </p>
                    </div>
                    <Link
                      to={`/r/${activeRoadmap.slug}`}
                      className="rounded-lg bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-bold shrink-0"
                    >
                      Open roadmap
                    </Link>
                  </div>

                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${activePct}%` }} />
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      {activeDoneCount > 0 ? 'Up next' : 'Start here'}
                    </div>
                    <div className="space-y-2">
                      {upNextNodes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                        >
                          <button
                            onClick={() => {
                              const xp = setNodeStatus(activeRoadmap.slug, n.id, 'done', n.title);
                              pushToast({ title: `"${n.title}" marked Done! +${xp} XP`, tone: 'xp' });
                            }}
                            className="flex items-center gap-2 text-left font-semibold hover:text-emerald-600 min-w-0"
                            title="Click to mark Done"
                          >
                            <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                            <span className="truncate">{n.title}</span>
                          </button>
                          <Link
                            to={`/r/${activeRoadmap.slug}`}
                            className="text-[11px] font-bold text-blue-600 shrink-0 hover:underline"
                          >
                            Learn →
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 12-Week Learning Activity Heatmap & Daily XP Goal */}
            <ActivityHeatmap
              activities={learner.activities}
              pomodoroSessions={learner.pomodoroSessions}
              dailyXpGoal={50}
            />

            {/* Courses Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-blue-600" /> Courses & Lesson Packs
                </h2>
                <Link to="/packs" className="text-xs font-bold text-blue-600 hover:underline">
                  All courses →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {COURSES_AND_PACKS.slice(0, 6).map((c) => {
                  const totalLessons = c.chapters.reduce((a, ch) => a + ch.lessons.length, 0);
                  const doneLessons = learner.courseProgress?.[c.slug]?.length ?? 0;
                  return (
                    <Link
                      key={c.slug}
                      to={c.type === 'video-course' ? `/courses/${c.slug}` : `/packs/${c.slug}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-slate-900 dark:hover:border-yellow-300 transition flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-yellow-200 text-slate-900">
                          {c.type === 'video-course' ? 'Course' : 'Pack'}
                        </span>
                        <h3 className="font-bold text-sm mt-2">{c.title}</h3>
                      </div>
                      <div className="mt-3 text-[11px] font-mono-code text-slate-500">
                        {doneLessons} of {totalLessons} done
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Latest Videos Strip */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base flex items-center gap-2">
                  <Video className="h-5 w-5 text-purple-600" /> Latest Walkthrough Videos
                </h2>
                <Link to="/videos" className="text-xs font-bold text-blue-600 hover:underline">
                  View all videos →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {catalog.videoSlots.slice(0, 3).map((v) => (
                  <Link
                    key={v.id}
                    to={`/videos/${v.id}`}
                    className="rounded-xl border border-slate-800 bg-slate-900 text-white p-4 hover:border-yellow-300 transition flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono-code mb-2">
                      <span>{v.roadmapSlug}</span>
                      <span>{v.durationTarget}</span>
                    </div>
                    <div className="font-bold text-xs line-clamp-2">{v.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR COLUMN */}
          <div className="lg:col-span-4 space-y-5">
            {/* Get Started 6-Step Checklist */}
            {showOnboarding && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-extrabold text-sm">Get started</h2>
                    <span className="text-xs font-mono-code text-slate-500">
                      {onboardingCount} of {onboardingSteps.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowOnboarding(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    Hide
                  </button>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all"
                    style={{ width: `${Math.round((onboardingCount / onboardingSteps.length) * 100)}%` }}
                  />
                </div>
                <div className="space-y-1.5">
                  {onboardingSteps.map((st) => {
                    const done = learner.onboardingDone?.includes(st.id);
                    return (
                      <div key={st.id} className="flex items-center justify-between gap-2 text-xs py-1">
                        <button
                          onClick={() => toggleOnboardingStep(st.id)}
                          className="flex items-center gap-2 text-left"
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                          <span className={done ? 'line-through text-slate-400' : 'font-medium'}>{st.label}</span>
                        </button>
                        <Link to={st.to} className="text-slate-400 hover:text-blue-600">
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 8-Day Streak Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-500">Current Streak</div>
                  <div className="text-2xl font-extrabold flex items-center gap-1.5 mt-0.5">
                    <Flame className="h-6 w-6 text-amber-500" /> {learner.streakDays} Days
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-500">Longest</div>
                  <div className="text-lg font-extrabold font-mono-code">
                    {learner.longestStreak || learner.streakDays}d
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-8 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((day) => {
                  const lit = day <= Math.min(8, learner.streakDays);
                  return (
                    <div
                      key={day}
                      className={`h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                        lit
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500">Visit every day to keep your streak going!</p>
            </div>

            {/* What's New */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="font-extrabold text-sm flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-purple-500" /> What's New
              </h2>
              <div className="space-y-2 text-xs">
                {catalog.roadmaps
                  .filter((r) => r.isNew)
                  .slice(0, 4)
                  .map((r) => (
                    <Link
                      key={r.slug}
                      to={`/r/${r.slug}`}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <span className="font-semibold">{r.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
