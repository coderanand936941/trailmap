import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Target,
  CheckCircle2,
  Circle,
  Bookmark,
  Download,
  Sparkles,
  BookOpen,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { downloadTextFile } from '../utils/exportHelpers';

interface RolePreset {
  id: string;
  label: string;
  jdSample: string;
}

const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'frontend',
    label: 'Frontend React Engineer',
    jdSample:
      'Looking for a Frontend Developer skilled in HTML, CSS, JavaScript, TypeScript, React, State Management, Tailwind CSS, Accessibility, Testing, Vite, Web Performance, REST APIs, and Git.',
  },
  {
    id: 'backend',
    label: 'Backend & API Engineer',
    jdSample:
      'Seeking a Backend Engineer experienced with Node.js, TypeScript, PostgreSQL, Redis Caching, REST API Design, GraphQL, Authentication JWT/OAuth, Docker, Rate Limiting, and System Design.',
  },
  {
    id: 'ai-engineer',
    label: 'AI & LLM Systems Engineer',
    jdSample:
      'Build production LLM applications using Python, Prompt Engineering, Embeddings, Vector Databases, RAG Pipelines, Agents, Tool Calling, Evaluation, Fine-Tuning, and FastAPI.',
  },
  {
    id: 'devops',
    label: 'DevOps & Cloud SRE',
    jdSample:
      'DevOps Engineer working on Linux, Docker, Kubernetes, Terraform Infrastructure as Code, CI/CD Pipelines, Prometheus & Grafana Monitoring, AWS Cloud, Networking, and Security.',
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Developer',
    jdSample:
      'End-to-end Full-Stack Developer with React, TypeScript, Node.js, Express, PostgreSQL, Authentication, Docker, Automated Testing, CI/CD, and Cloud Deployment.',
  },
];

interface MatchedSkillNode {
  roadmapSlug: string;
  roadmapTitle: string;
  nodeId: string;
  nodeTitle: string;
  estimatedHours: number;
  status: 'done' | 'learning' | 'pending' | 'skipped';
}

export function SkillGapPage() {
  const { catalog } = useCatalog();
  const { learner, toggleFavorite, setNodeStatus } = useLearner();
  const { pushToast } = useToast();

  const [selectedPreset, setSelectedPreset] = useState<string>(ROLE_PRESETS[0].id);
  const [jdText, setJdText] = useState<string>(ROLE_PRESETS[0].jdSample);

  const analysis = useMemo(() => {
    const normalizedText = jdText.toLowerCase();
    const tokens = new Set(
      normalizedText
        .split(/[^a-z0-9.+#/-]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
    );

    const matchedNodes: MatchedSkillNode[] = [];
    const roadmapScores = new Map<string, { slug: string; title: string; hits: number; done: number }>();

    for (const rm of catalog.roadmaps) {
      const rmProgress = learner.progress[rm.slug] ?? {};
      for (const node of rm.nodes) {
        if (node.tier === 'button') continue;
        const cleanTitle = node.title.toLowerCase().trim();
        if (cleanTitle.length < 2) continue;

        const titleWords = cleanTitle
          .split(/[^a-z0-9.+#/-]+/)
          .filter((w) => w.length >= 3 && !['and', 'the', 'for', 'with', 'into'].includes(w));

        const exactPhrase = normalizedText.includes(cleanTitle);
        const wordHit =
          titleWords.length > 0 &&
          titleWords.every((w) => tokens.has(w) || normalizedText.includes(w));

        if (exactPhrase || wordHit) {
          const status = rmProgress[node.id] ?? 'pending';
          matchedNodes.push({
            roadmapSlug: rm.slug,
            roadmapTitle: rm.title,
            nodeId: node.id,
            nodeTitle: node.title,
            estimatedHours: node.estimatedHours ?? 2,
            status,
          });
          const cur = roadmapScores.get(rm.slug) ?? {
            slug: rm.slug,
            title: rm.title,
            hits: 0,
            done: 0,
          };
          cur.hits += 1;
          if (status === 'done') cur.done += 1;
          roadmapScores.set(rm.slug, cur);
        }
      }
    }

    // Deduplicate identical nodeTitle across different roadmaps cleanly, keeping highest-relevance roadmaps first
    const rankedRoadmaps = [...roadmapScores.values()].sort((a, b) => b.hits - a.hits);
    const preferredOrder = new Map(rankedRoadmaps.map((r, i) => [r.slug, i]));

    const deduped = new Map<string, MatchedSkillNode>();
    for (const m of matchedNodes) {
      const key = m.nodeTitle.toLowerCase();
      const existing = deduped.get(key);
      if (!existing) {
        deduped.set(key, m);
      } else {
        const existingRank = preferredOrder.get(existing.roadmapSlug) ?? 999;
        const newRank = preferredOrder.get(m.roadmapSlug) ?? 999;
        if (m.status === 'done' || (existing.status !== 'done' && newRank < existingRank)) {
          deduped.set(key, m);
        }
      }
    }

    const finalSkills = [...deduped.values()].slice(0, 36);
    const mastered = finalSkills.filter((s) => s.status === 'done');
    const learning = finalSkills.filter((s) => s.status === 'learning');
    const gaps = finalSkills.filter((s) => s.status !== 'done' && s.status !== 'learning');

    const readinessPct = finalSkills.length
      ? Math.round(((mastered.length + learning.length * 0.5) / finalSkills.length) * 100)
      : 0;
    const gapHours = gaps.reduce((acc, g) => acc + g.estimatedHours, 0);

    return {
      skills: finalSkills,
      mastered,
      learning,
      gaps,
      readinessPct,
      gapHours,
      recommendedTrails: rankedRoadmaps.slice(0, 5),
    };
  }, [jdText, catalog.roadmaps, learner.progress]);

  const bookmarkAllRecommended = () => {
    let added = 0;
    for (const tr of analysis.recommendedTrails) {
      if (!learner.favorites.includes(tr.slug)) {
        toggleFavorite(tr.slug);
        added++;
      }
    }
    pushToast({
      title: added > 0 ? `Bookmarked ${added} recommended roadmap trails!` : 'All matched trails are already bookmarked.',
      tone: 'xp',
    });
  };

  const exportGapMarkdown = () => {
    const md = [
      `# TrailMap Career Skill-Gap Action Plan`,
      `- Readiness Score: **${analysis.readinessPct}%**`,
      `- Matched Skills: **${analysis.skills.length}** (${analysis.mastered.length} mastered, ${analysis.learning.length} active, ${analysis.gaps.length} gaps)`,
      `- Estimated Effort to Close Gaps: **~${analysis.gapHours} hours**`,
      '',
      '## Recommended Roadmaps',
      ...analysis.recommendedTrails.map((t) => `- ${t.title} (${t.hits} JD skill matches)`),
      '',
      '## Priority Skill Gaps to Study',
      ...analysis.gaps.map((g) => `- [ ] ${g.nodeTitle} (${g.roadmapTitle} · ~${g.estimatedHours}h)`),
      '',
      '## Already Mastered',
      ...analysis.mastered.map((m) => `- [x] ${m.nodeTitle} (${m.roadmapTitle})`),
    ].join('\n');
    downloadTextFile('trailmap-skill-gap-plan.md', md);
    pushToast({ title: 'Downloaded Skill-Gap Action Plan (.md)!' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
      {/* Hero */}
      <div className="bg-[#0b1120] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-code text-yellow-300 uppercase tracking-wider mb-1">
              <Briefcase className="h-3.5 w-3.5" /> Career Readiness Engine · स्किल-गैप विश्लेषक
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual tracking-tight flex items-center gap-2.5">
              <Target className="h-7 w-7 text-yellow-300" />
              Job Description & Skill-Gap Analyzer
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              {learner.preferredLang === 'hi'
                ? 'किसी भी जॉब डिस्क्रिप्शन को पेस्ट करें या रोल चुनें — TrailMap आपकी मौजूदा प्रोग्रेस से तुलना करके गायब स्किल्स और गाइड्स का मैप बनाता है।'
                : 'Paste any real job description or pick a target role. TrailMap maps matched & missing skills directly to your live topic progress and 2-page bilingual guides.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={bookmarkAllRecommended}
              disabled={analysis.recommendedTrails.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-4 py-2 text-xs font-extrabold disabled:opacity-50"
            >
              <Bookmark className="h-3.5 w-3.5" /> Bookmark Matched Trails
            </button>
            <button
              onClick={exportGapMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-4 py-2 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" /> Export Plan (.md)
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Preset Role Pills + JD Input */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Quick Role Presets:
            </span>
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setSelectedPreset(preset.id);
                  setJdText(preset.jdSample);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedPreset === preset.id
                    ? 'bg-slate-900 text-yellow-300 border-slate-900'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              Paste Job Description / Required Tech Stack
            </label>
            <textarea
              rows={4}
              value={jdText}
              onChange={(e) => {
                setSelectedPreset('custom');
                setJdText(e.target.value);
              }}
              placeholder="Paste skills, tech requirements, or a full job description here..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Readiness Summary Strip */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border-2 border-slate-900 dark:border-yellow-300/60 bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5">
            <div className="text-[11px] font-mono-code uppercase text-yellow-300">Role Readiness Score</div>
            <div className="text-4xl font-extrabold font-mono-code mt-1">{analysis.readinessPct}%</div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden mt-3">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                style={{ width: `${Math.max(4, analysis.readinessPct)}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="text-xs font-bold text-emerald-600">Mastered Topics</div>
            <div className="text-3xl font-extrabold font-mono-code mt-1">{analysis.mastered.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              {analysis.learning.length} currently active in learning state
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="text-xs font-bold text-amber-600">Priority Skill Gaps</div>
            <div className="text-3xl font-extrabold font-mono-code mt-1">{analysis.gaps.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Out of {analysis.skills.length} matched TrailMap topics
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="text-xs font-bold text-blue-600 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Gap Closure Est.
            </div>
            <div className="text-3xl font-extrabold font-mono-code mt-1">~{analysis.gapHours}h</div>
            <div className="text-[11px] text-slate-500 mt-1">
              ~{Math.max(1, Math.ceil(analysis.gapHours / 10))} weeks at 10 hrs/week
            </div>
          </div>
        </div>

        {/* Recommended Roadmaps Strip */}
        {analysis.recommendedTrails.length > 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" /> Best-Matching Roadmaps for This Role
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {analysis.recommendedTrails.map((tr) => (
                <Link
                  key={tr.slug}
                  to={`/r/${tr.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold hover:border-blue-600 transition"
                >
                  <span>{tr.title}</span>
                  <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-blue-600 text-white">
                    {tr.hits} matches
                  </span>
                  <ArrowRight className="h-3 w-3 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Priority Skill Gaps List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" /> Skills to Close First ({analysis.gaps.length})
            </h2>
            {analysis.gaps.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 p-6 text-xs text-center font-semibold text-emerald-700 dark:text-emerald-300">
                {analysis.skills.length === 0
                  ? 'Add technical keywords in the box above to map matching TrailMap guides.'
                  : 'Zero missing topics left in this job description—you are ready to apply!'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {analysis.gaps.map((g) => (
                  <div
                    key={`${g.roadmapSlug}:${g.nodeId}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm">{g.nodeTitle}</div>
                      <div className="text-[11px] font-mono-code text-slate-500">
                        {g.roadmapTitle} · ~{g.estimatedHours}h study guide + YouTube
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/topic/${g.roadmapSlug}/${g.nodeId}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-extrabold"
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Read Guide
                      </Link>
                      <button
                        onClick={() => {
                          const xp = setNodeStatus(g.roadmapSlug, g.nodeId, 'done', g.nodeTitle);
                          pushToast({ title: `Marked "${g.nodeTitle}" Done! +${xp} XP`, tone: 'xp' });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-400 text-emerald-700 dark:text-emerald-300 px-2.5 py-1.5 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      >
                        <Circle className="h-3.5 w-3.5" /> Mark Done
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Already Mastered / Active */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Covered by Your Progress ({analysis.mastered.length + analysis.learning.length})
            </h2>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 max-h-[540px] overflow-y-auto">
              {[...analysis.learning, ...analysis.mastered].length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Mark matching skills Done or Learning as you study to boost your Job Readiness score here.
                </p>
              ) : (
                [...analysis.learning, ...analysis.mastered].map((item) => (
                  <Link
                    key={`${item.roadmapSlug}:${item.nodeId}`}
                    to={`/topic/${item.roadmapSlug}/${item.nodeId}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 px-3 py-2 text-xs hover:border-blue-500 transition"
                  >
                    <span className="font-bold truncate">{item.nodeTitle}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        item.status === 'done'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                      }`}
                    >
                      {item.status === 'done' ? 'Done' : 'Active'}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
