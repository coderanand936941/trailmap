import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Award, Image as ImageIcon, Download, Upload, RotateCcw, Bookmark, Timer } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { downloadProgressCardPng, downloadTextFile } from '../utils/exportHelpers';

export function ProfilePage() {
  const { catalog } = useCatalog();
  const { learner, updateProfile, importLearnerJson, resetLearnerProgress } = useLearner();
  const { pushToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(learner.profileName);
  const [handle, setHandle] = useState(learner.profileHandle);
  const [targetRole, setTargetRole] = useState(learner.targetRoleSlug);

  const level = Math.floor(learner.xp / 200) + 1;
  const levelPct = Math.round(((learner.xp % 200) / 200) * 100);

  const doneCount = useMemo(
    () =>
      Object.values(learner.progress).reduce(
        (acc, map) => acc + Object.values(map).filter((s) => s === 'done').length,
        0
      ),
    [learner.progress]
  );

  // Compute SVG Skill Readiness Radar across 6 core axes
  const radarAxes = useMemo(() => {
    const domains = [
      { label: 'Frontend', slugs: ['frontend', 'react', 'html', 'css', 'javascript', 'typescript'] },
      { label: 'Backend', slugs: ['backend', 'nodejs', 'python', 'golang', 'rest-api', 'spring-boot'] },
      { label: 'AI & Agents', slugs: ['ai-engineer', 'ai-agents', 'codex', 'claude-code', 'prompt-engineering'] },
      { label: 'DevOps', slugs: ['devops', 'docker', 'kubernetes', 'linux', 'aws', 'cloudflare'] },
      { label: 'Architecture', slugs: ['system-design', 'software-architect', 'dsa', 'sql'] },
      { label: 'Security & QA', slugs: ['api-security', 'ai-red-teaming', 'cyber-security', 'qa', 'playwright-testing'] },
    ];
    return domains.map((d) => {
      const relevant = catalog.roadmaps.filter((r) => d.slugs.includes(r.slug));
      let totalNodes = 0;
      let doneNodes = 0;
      relevant.forEach((r) => {
        totalNodes += r.nodes.length;
        const map = learner.progress[r.slug] ?? {};
        doneNodes += r.nodes.filter((n) => map[n.id] === 'done').length;
      });
      const ratio = totalNodes ? Math.min(1, doneNodes / Math.max(8, totalNodes * 0.45)) : 0;
      return { label: d.label, score: Math.max(0.12, ratio), pct: totalNodes ? Math.round((doneNodes / totalNodes) * 100) : 0 };
    });
  }, [catalog.roadmaps, learner.progress]);

  const radarPolygon = useMemo(() => {
    const cx = 140;
    const cy = 140;
    const maxR = 96;
    return radarAxes
      .map((ax, i) => {
        const angle = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
        const r = ax.score * maxR;
        return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
      })
      .join(' ');
  }, [radarAxes]);

  const bookmarkedRoadmaps = catalog.roadmaps.filter((r) => learner.favorites.includes(r.slug));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Card */}
        <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-[4px_4px_0px_0px_#0f172a] dark:shadow-none flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-yellow-300 border-2 border-slate-900 text-slate-950 font-casual font-bold text-2xl flex items-center justify-center">
                {learner.profileName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-casual">{learner.profileName}</h1>
                <p className="text-xs font-mono-code text-slate-500">
                  {learner.profileHandle} · Target: {learner.targetRoleSlug}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 text-amber-900 px-3 py-1.5">
                <Flame className="h-4 w-4 text-amber-600" /> {learner.streakDays} Day Streak
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-3 py-1.5">
                <Award className="h-4 w-4" /> Level {level} ({learner.xp} XP)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 text-emerald-800 px-3 py-1.5">
                {doneCount} Topics Completed
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-100 text-blue-800 px-3 py-1.5">
                <Timer className="h-4 w-4" /> {learner.pomodoroSessions.length} Focus Sprints
              </span>
            </div>

            <div className="mt-3 max-w-sm">
              <div className="flex justify-between text-[11px] font-mono-code text-slate-500 mb-1">
                <span>Level {level} progress</span>
                <span>{levelPct}% to Lv.{level + 1}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-yellow-400" style={{ width: `${levelPct}%` }} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 min-w-[230px]">
            <button
              onClick={() => {
                downloadProgressCardPng(learner, catalog);
                pushToast({ title: 'Downloaded Shareable Progress Passport PNG!' });
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-300 border-2 border-slate-900 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-yellow-200"
            >
              <ImageIcon className="h-4 w-4" /> Export Progress Card (PNG)
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  downloadTextFile('trailmap-backup.json', JSON.stringify(learner, null, 2), 'application/json');
                  pushToast({ title: 'Exported personal backup JSON!' });
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" /> Backup
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Upload className="h-3.5 w-3.5" /> Restore
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  file.text().then((txt) => {
                    const ok = importLearnerJson(txt);
                    pushToast({ title: ok ? 'Restored learning progress!' : 'Invalid backup file' });
                  });
                }}
              />
            </div>
          </div>
        </div>

        {/* Radar Chart + Profile Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-lg font-extrabold font-casual mb-1">Skill Readiness Radar</h2>
            <p className="text-xs text-slate-500 mb-4">
              Automatically updates as you mark nodes Done across trails.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <svg viewBox="0 0 280 280" className="w-60 h-60 shrink-0">
                {[0.33, 0.66, 1].map((ring) => (
                  <circle
                    key={ring}
                    cx={140}
                    cy={140}
                    r={96 * ring}
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="4 4"
                  />
                ))}
                {radarAxes.map((ax, i) => {
                  const angle = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                  const lx = 140 + Math.cos(angle) * 116;
                  const ly = 140 + Math.sin(angle) * 116;
                  return (
                    <g key={ax.label}>
                      <line
                        x1={140}
                        y1={140}
                        x2={140 + Math.cos(angle) * 96}
                        y2={140 + Math.sin(angle) * 96}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <text
                        x={lx}
                        y={ly + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="currentColor"
                        className="text-slate-600 dark:text-slate-300"
                      >
                        {ax.label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={radarPolygon}
                  fill="rgba(250, 204, 21, 0.45)"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              </svg>

              <div className="flex-1 w-full space-y-2">
                {radarAxes.map((ax) => (
                  <div key={ax.label} className="text-xs">
                    <div className="flex justify-between font-semibold mb-0.5">
                      <span>{ax.label}</span>
                      <span className="font-mono-code text-slate-500">{ax.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-amber-400" style={{ width: `${Math.max(4, ax.pct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-lg font-extrabold font-casual">Customize Your Learning Workspace</h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Display Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Handle</label>
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Target Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                >
                  {catalog.roadmaps
                    .filter((r) => r.kind === 'role')
                    .map((r) => (
                      <option key={r.slug} value={r.slug}>
                        {r.title}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    updateProfile(name, handle, targetRole);
                    pushToast({ title: 'Passport updated!' });
                  }}
                  className="rounded-xl bg-slate-900 text-yellow-300 px-5 py-2 text-xs font-bold"
                >
                  Save Profile
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Reset all your local topic progress, notes, and XP?')) {
                      resetLearnerProgress();
                      pushToast({ title: 'Local progress reset', tone: 'info' });
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bookmarked Roadmaps */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-extrabold font-casual flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-amber-500" /> Saved Roadmaps ({bookmarkedRoadmaps.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {bookmarkedRoadmaps.map((rm) => {
              const map = learner.progress[rm.slug] ?? {};
              const done = Object.values(map).filter((s) => s === 'done').length;
              const pct = rm.nodes.length ? Math.round((done / rm.nodes.length) * 100) : 0;
              return (
                <Link
                  key={rm.slug}
                  to={`/r/${rm.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-900 dark:hover:border-yellow-300 transition"
                >
                  <div className="font-bold text-sm">{rm.title}</div>
                  <div className="text-xs text-slate-500 mt-1 font-mono-code">
                    {done}/{rm.nodes.length} nodes · {pct}%
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
