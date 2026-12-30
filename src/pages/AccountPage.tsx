import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  UserCircle2,
  Users,
  Map,
  CreditCard,
  Award,
  Settings,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  Image as ImageIcon,
  ExternalLink,
  Flame,
} from 'lucide-react';
import { useAuth } from '../store/useAuthStore';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { downloadProgressCardPng } from '../utils/exportHelpers';
import { ActivityHeatmap } from '../components/common/ActivityHeatmap';
import type { CustomPersonalRoadmap } from '../types/trailmap';

type AccountTab =
  | 'activity'
  | 'update-profile'
  | 'friends'
  | 'roadmaps'
  | 'road-card'
  | 'certificates'
  | 'settings';

export function AccountPage() {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const activeTab: AccountTab =
    tab === 'update-profile' ||
    tab === 'friends' ||
    tab === 'roadmaps' ||
    tab === 'road-card' ||
    tab === 'certificates' ||
    tab === 'settings'
      ? tab
      : 'activity';

  const { user, changeDisplayName, changePassword } = useAuth();
  const { catalog } = useCatalog();
  const {
    learner,
    personalRoadmaps,
    updateProfile,
    saveSkillProfile,
    setNewsletterTopics,
    upsertPersonalRoadmap,
    deletePersonalRoadmap,
  } = useLearner();
  const { pushToast } = useToast();

  // Profile Editor states
  const [pName, setPName] = useState(learner.profileName);
  const [pHandle, setPHandle] = useState(learner.profileHandle);
  const [pRole, setPRole] = useState(learner.targetRoleSlug);
  const [headline, setHeadline] = useState(learner.skillProfile?.headline || '');
  const [publicProfile, setPublicProfile] = useState(Boolean(learner.skillProfile?.publicProfile));
  const [github, setGithub] = useState(learner.skillProfile?.github || '');
  const [twitter, setTwitter] = useState(learner.skillProfile?.twitter || '');
  const [linkedin, setLinkedin] = useState(learner.skillProfile?.linkedin || '');
  const [website, setWebsite] = useState(learner.skillProfile?.website || '');
  const [hireable, setHireable] = useState(Boolean(learner.skillProfile?.availableForHire));

  // Password update
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Custom Personal Roadmap editor
  const [editingCustomId, setEditingCustomId] = useState<string>(personalRoadmaps[0]?.id || '');

  // Road Card Configurator
  const [cardTheme, setCardTheme] = useState<'dark' | 'light'>('dark');
  const [cardTracks, setCardTracks] = useState<string[]>(learner.favorites.slice(0, 4));

  const totals = useMemo(() => {
    let done = 0;
    let learning = 0;
    Object.values(learner.progress).forEach((m) => {
      Object.values(m).forEach((s) => {
        if (s === 'done') done++;
        else if (s === 'learning') learning++;
      });
    });
    return { done, learning };
  }, [learner.progress]);

  const navItems: { id: AccountTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'update-profile', label: 'Profile', icon: UserCircle2 },
    { id: 'friends', label: 'Friends', icon: Users },
    { id: 'roadmaps', label: 'Custom Roadmaps', icon: Map },
    { id: 'road-card', label: 'Road Card', icon: CreditCard },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeCustom =
    personalRoadmaps.find((p) => p.id === editingCustomId) || personalRoadmaps[0];

  const createPersonalRoadmap = async () => {
    const id = `custom-${Date.now()}`;
    const item: CustomPersonalRoadmap = {
      id,
      ownerUid: user?.uid || 'local-user',
      title: 'My Custom Learning Trail',
      description: 'Personal goals, topics, and study checklist.',
      visibility: 'private',
      nodes: [
        { id: 't1', title: 'Core Fundamentals', done: false },
        { id: 't2', title: 'Build First Mini Project', done: false },
      ],
      updatedAt: new Date().toISOString(),
    };
    await upsertPersonalRoadmap(item);
    setEditingCustomId(id);
    pushToast({ title: 'Created personal roadmap!' });
  };

  const completedCertTracks = catalog.roadmaps.filter((r) => {
    const map = learner.progress[r.slug] ?? {};
    const done = r.nodes.filter((n) => map[n.id] === 'done').length;
    return r.nodes.length > 0 && done >= Math.ceil(r.nodes.length * 0.8);
  });

  const inviteUrl = `${window.location.origin}${import.meta.env.BASE_URL}signup?ref=${encodeURIComponent(
    learner.profileHandle || 'friend'
  )}`;

  const readmeUrl = `${window.location.origin}${import.meta.env.BASE_URL}u/${encodeURIComponent(
    learner.profileHandle || 'dev'
  )}`;

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Inner Account Sub-Sidebar (matches roadmap.sh/account!) */}
        <aside className="md:col-span-3 space-y-2">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1">
            <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
              <div className="text-xs font-extrabold truncate">{user?.displayName || learner.profileName}</div>
              <div className="text-[11px] font-mono-code text-slate-500 truncate">
                @{learner.profileHandle}
              </div>
            </div>
            {navItems.map((it) => {
              const Icon = it.icon;
              const active = activeTab === it.id;
              return (
                <button
                  key={it.id}
                  onClick={() => navigate(it.id === 'activity' ? '/account' : `/account/${it.id}`)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-slate-900 text-yellow-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {it.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-yellow-100/90 dark:bg-slate-900 p-4 text-xs space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-yellow-300 flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-amber-500" /> {learner.xp} Total XP
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              {user ? 'Synced live to Firebase Firestore.' : 'Sign in to sync across devices.'}
            </p>
            {!user && (
              <Link to="/login" className="inline-block font-bold text-blue-700 underline pt-1">
                Sign In Now →
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content Pane */}
        <div className="md:col-span-9 space-y-6">
          {activeTab === 'activity' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Topics Completed', value: totals.done },
                  { label: 'Currently Learning', value: totals.learning },
                  { label: 'Visit Streak', value: `${learner.streakDays} Days` },
                ].map((st) => (
                  <div
                    key={st.label}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                  >
                    <div className="text-xs font-bold text-slate-500">{st.label}</div>
                    <div className="text-2xl font-extrabold mt-1 font-mono-code">{st.value}</div>
                  </div>
                ))}
              </div>

              <ActivityHeatmap
                activities={learner.activities}
                pomodoroSessions={learner.pomodoroSessions}
                dailyXpGoal={50}
              />

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="font-extrabold text-sm">Continue Following</h2>
                <div className="flex flex-wrap gap-2">
                  {catalog.roadmaps
                    .filter((r) => learner.favorites.includes(r.slug))
                    .map((r) => {
                      const map = learner.progress[r.slug] ?? {};
                      const d = r.nodes.filter((n) => map[n.id] === 'done').length;
                      const pct = r.nodes.length ? Math.round((d / r.nodes.length) * 100) : 0;
                      return (
                        <Link
                          key={r.slug}
                          to={`/r/${r.slug}`}
                          className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold hover:border-slate-900 flex items-center gap-2"
                        >
                          <span>{r.title}</span>
                          <span className="font-mono-code text-emerald-600">{pct}%</span>
                        </Link>
                      );
                    })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="font-extrabold text-sm">Learning Activity Feed</h2>
                {learner.activities?.length ? (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {learner.activities.slice(0, 12).map((act) => (
                      <div key={act.id} className="py-2.5 flex items-center justify-between gap-2">
                        <span className="font-semibold">{act.title}</span>
                        <span className="font-mono-code text-slate-400 shrink-0">
                          {new Date(act.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Mark topics Done, finish quizzes, or complete Pomodoro sprints to populate your feed.
                  </p>
                )}
              </div>
            </>
          )}

          {activeTab === 'update-profile' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-xl font-extrabold font-casual">Skill Profile</h1>
                {publicProfile && (
                  <Link
                    to={`/u/${pHandle}`}
                    className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
                  >
                    View Public Profile <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Name</label>
                  <input
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Public Handle (/u/:handle)</label>
                  <input
                    value={pHandle}
                    onChange={(e) => setPHandle(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-500 block mb-1">Headline</label>
                  <input
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="Full-Stack Developer & AI Builder"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Target Role</label>
                  <select
                    value={pRole}
                    onChange={(e) => setPRole(e.target.value)}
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
                <div>
                  <label className="font-bold text-slate-500 block mb-1">GitHub URL</label>
                  <input
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 block mb-1">LinkedIn URL</label>
                  <input
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Twitter / X</label>
                  <input
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-500 block mb-1">Personal Website</label>
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    checked={publicProfile}
                    onChange={(e) => setPublicProfile(e.target.checked)}
                  />
                  Make Skill Profile Public (syncs to Firestore)
                </label>
                <label className="inline-flex items-center gap-2 font-bold">
                  <input type="checkbox" checked={hireable} onChange={(e) => setHireable(e.target.checked)} />
                  Available for Hire
                </label>
              </div>

              <button
                onClick={async () => {
                  updateProfile(pName, pHandle, pRole);
                  if (user) await changeDisplayName(pName).catch(() => {});
                  await saveSkillProfile({
                    publicProfile,
                    headline,
                    github,
                    twitter,
                    linkedin,
                    website,
                    availableForHire: hireable,
                  });
                  pushToast({ title: 'Skill profile saved!' });
                }}
                className="rounded-xl bg-slate-900 text-yellow-300 px-5 py-2.5 font-extrabold"
              >
                Save Profile
              </button>
            </div>
          )}

          {activeTab === 'friends' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h1 className="text-xl font-extrabold font-casual">Invite Your Friends</h1>
              <p className="text-xs text-slate-500">
                Share your invite link so friends can join TrailMap, track streaks together, and share public profiles.
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={inviteUrl}
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono-code"
                />
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteUrl);
                    pushToast({ title: 'Invite link copied!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
              </div>
            </div>
          )}

          {activeTab === 'roadmaps' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-extrabold font-casual">Custom Personal Roadmaps</h1>
                  <p className="text-xs text-slate-500">
                    Create your own tailored learning paths stored in your Firestore account.
                  </p>
                </div>
                <button
                  onClick={createPersonalRoadmap}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" /> Create Roadmap
                </button>
              </div>

              {personalRoadmaps.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
                  No custom personal roadmaps yet—click <strong>Create Roadmap</strong> to build one!
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-4 space-y-2">
                    {personalRoadmaps.map((pm) => (
                      <button
                        key={pm.id}
                        onClick={() => setEditingCustomId(pm.id)}
                        className={`w-full text-left rounded-xl border p-3 text-xs ${
                          activeCustom?.id === pm.id
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="font-bold">{pm.title}</div>
                        <div className="text-[11px] text-slate-500">
                          {(pm.nodes || []).length} topics · {pm.visibility}
                        </div>
                      </button>
                    ))}
                  </div>

                  {activeCustom && (
                    <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs">
                      <div className="flex justify-between items-center gap-2">
                        <input
                          value={activeCustom.title}
                          onChange={(e) => upsertPersonalRoadmap({ ...activeCustom, title: e.target.value })}
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 font-bold text-sm"
                        />
                        <select
                          value={activeCustom.visibility}
                          onChange={(e) =>
                            upsertPersonalRoadmap({
                              ...activeCustom,
                              visibility: e.target.value as CustomPersonalRoadmap['visibility'],
                            })
                          }
                          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 font-bold"
                        >
                          <option value="private">Private</option>
                          <option value="shared">Shared Link</option>
                          <option value="public">Public</option>
                        </select>
                        <button
                          onClick={() => deletePersonalRoadmap(activeCustom.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        {(activeCustom.nodes || []).map((tp, idx) => (
                          <div key={tp.id} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={Boolean(tp.done)}
                              onChange={(e) => {
                                const next = [...(activeCustom.nodes || [])];
                                next[idx] = { ...tp, done: e.target.checked };
                                upsertPersonalRoadmap({ ...activeCustom, nodes: next });
                              }}
                            />
                            <input
                              value={tp.title}
                              onChange={(e) => {
                                const next = [...(activeCustom.nodes || [])];
                                next[idx] = { ...tp, title: e.target.value };
                                upsertPersonalRoadmap({ ...activeCustom, nodes: next });
                              }}
                              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5"
                            />
                          </div>
                        ))}
                        <button
                          onClick={() =>
                            upsertPersonalRoadmap({
                              ...activeCustom,
                              nodes: [
                                ...(activeCustom.nodes || []),
                                { id: `t-${Date.now()}`, title: 'New Milestone', done: false },
                              ],
                            })
                          }
                          className="text-blue-600 font-bold hover:underline"
                        >
                          + Add Topic
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'road-card' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 text-xs">
              <div>
                <h1 className="text-xl font-extrabold font-casual">GitHub README Road Card</h1>
                <p className="text-slate-500 mt-1">
                  Showcase up to 4 trails on your GitHub profile README or LinkedIn!
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {catalog.roadmaps.slice(0, 12).map((rm) => {
                  const picked = cardTracks.includes(rm.slug);
                  return (
                    <button
                      key={rm.slug}
                      onClick={() =>
                        setCardTracks((prev) =>
                          picked
                            ? prev.filter((s) => s !== rm.slug)
                            : prev.length < 4
                            ? [...prev, rm.slug]
                            : prev
                        )
                      }
                      className={`px-3 py-1.5 rounded-full border font-bold ${
                        picked
                          ? 'bg-slate-900 text-yellow-300 border-slate-900'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {rm.title}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setCardTheme('dark')}
                  className={`px-3 py-1.5 rounded-lg border font-bold ${cardTheme === 'dark' ? 'bg-slate-900 text-white' : ''}`}
                >
                  Dark Mode
                </button>
                <button
                  onClick={() => setCardTheme('light')}
                  className={`px-3 py-1.5 rounded-lg border font-bold ${cardTheme === 'light' ? 'bg-yellow-300 text-slate-950' : ''}`}
                >
                  Light Mode
                </button>
              </div>

              {/* Card Preview */}
              <div
                className={`rounded-2xl border-2 p-5 space-y-3 ${
                  cardTheme === 'dark'
                    ? 'bg-[#0b1120] border-yellow-300 text-white'
                    : 'bg-white border-slate-900 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm">{learner.profileName} · TrailMap</span>
                  <span className="font-mono-code text-amber-400 font-bold">
                    {learner.xp} XP · {learner.streakDays}d Streak
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cardTracks.map((slug) => {
                    const rm = catalog.roadmaps.find((r) => r.slug === slug);
                    if (!rm) return null;
                    const d = rm.nodes.filter((n) => learner.progress[slug]?.[n.id] === 'done').length;
                    const pct = rm.nodes.length ? Math.round((d / rm.nodes.length) * 100) : 0;
                    return (
                      <div key={slug} className="rounded-xl border border-slate-700/40 p-3">
                        <div className="flex justify-between font-bold">
                          <span>{rm.title}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-700/40 mt-2 overflow-hidden">
                          <div className="h-full bg-yellow-300" style={{ width: `${Math.max(4, pct)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    downloadProgressCardPng(learner, catalog);
                    pushToast({ title: 'Downloaded Road Card PNG!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 border-2 border-slate-900 px-4 py-2 font-extrabold text-slate-950"
                >
                  <ImageIcon className="h-4 w-4" /> Download PNG Card
                </button>
                <button
                  onClick={() => {
                    const md = `[![TrailMap Progress](${readmeUrl})](${readmeUrl})`;
                    navigator.clipboard?.writeText(md);
                    pushToast({ title: 'Copied Markdown badge link!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 font-bold"
                >
                  <Copy className="h-4 w-4" /> Copy Markdown Link
                </button>
              </div>
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h1 className="text-xl font-extrabold font-casual">Certificates of Completion</h1>
              <p className="text-xs text-slate-500">
                Complete at least 80% of topics on any roadmap to unlock its shareable certificate.
              </p>
              {completedCertTracks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
                  No certificates unlocked yet—keep marking nodes Done on any trail!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {completedCertTracks.map((rm) => (
                    <div
                      key={rm.slug}
                      className="rounded-2xl border-2 border-slate-900 bg-yellow-50 dark:bg-slate-800 p-5 space-y-2"
                    >
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                      <div className="font-extrabold text-base">{rm.title} Certificate</div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Awarded to {learner.profileName}
                      </p>
                      <button
                        onClick={() => {
                          downloadProgressCardPng(learner, catalog);
                          pushToast({ title: 'Exported certificate summary PNG!' });
                        }}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Download Verification PNG →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6 text-xs">
              <div>
                <h1 className="text-xl font-extrabold font-casual">Account & Newsletter Settings</h1>
                <p className="text-slate-500 mt-1">
                  Signed in email: <strong>{user?.email || 'Guest Mode'}</strong>
                </p>
              </div>

              {user && (
                <div className="space-y-2.5 max-w-md pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="font-extrabold text-sm">Update Password</h2>
                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="New password (min 6 chars)"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                  <input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                  />
                  <button
                    onClick={async () => {
                      if (newPwd.length < 6 || newPwd !== confirmPwd) {
                        pushToast({ title: 'Passwords must match and be at least 6 characters', tone: 'info' });
                        return;
                      }
                      try {
                        await changePassword(newPwd);
                        setNewPwd('');
                        setConfirmPwd('');
                        pushToast({ title: 'Password updated!' });
                      } catch (err) {
                        pushToast({ title: err instanceof Error ? err.message : 'Re-login required to change password', tone: 'info' });
                      }
                    }}
                    className="rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 font-bold"
                  >
                    Update Password
                  </button>
                </div>
              )}

              <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h2 className="font-extrabold text-sm">Weekly Newsletter Topics</h2>
                <div className="flex flex-wrap gap-2">
                  {['frontend', 'backend', 'ai-engineer', 'codex', 'devops', 'system-design'].map((slug) => {
                    const on = learner.newsletterTopics?.includes(slug);
                    return (
                      <label
                        key={slug}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(on)}
                          onChange={(e) => {
                            const cur = learner.newsletterTopics || [];
                            setNewsletterTopics(
                              e.target.checked ? [...cur, slug] : cur.filter((x) => x !== slug)
                            );
                          }}
                        />
                        {slug}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
