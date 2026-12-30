import { useState } from 'react';
import { Plus, Trash2, ExternalLink, Map } from 'lucide-react';
import { MAIN_SITE_URL } from '../../config/siteUrls';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import type { Roadmap, RoadmapKind, RoadmapNode } from '../../types/trailmap';

export function RoadmapsCmsTab() {
  const { catalog, upsertRoadmap, deleteRoadmap } = useCatalog();
  const { pushToast } = useToast();
  const [selectedSlug, setSelectedSlug] = useState(catalog.roadmaps[0]?.slug ?? '');
  const [search, setSearch] = useState('');

  const filtered = catalog.roadmaps.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.slug.toLowerCase().includes(search.toLowerCase())
  );

  const active = catalog.roadmaps.find((r) => r.slug === selectedSlug) ?? catalog.roadmaps[0];

  const handleNewRoadmap = () => {
    const slug = `custom-trail-${Date.now().toString().slice(-4)}`;
    const fresh: Roadmap = {
      slug,
      title: 'New Custom Roadmap',
      kind: 'skill',
      category: 'Custom Trails',
      tagline: 'Step-by-step interactive custom trail created in TrailMap Admin.',
      description: 'Edit nodes, resources, and snippets right here.',
      isNew: true,
      hasBeginnerTrack: true,
      estimatedWeeks: 4,
      relatedSlugs: ['frontend', 'backend'],
      nodes: [
        {
          id: `${slug}-n1`,
          title: 'Core Fundamentals',
          description: 'Start here with the foundational concepts.',
          tier: 'primary',
          sectionOrder: 1,
          recommendation: 'recommended',
          beginnerFriendly: true,
          estimatedHours: 4,
          resources: [
            { title: 'Official Docs', url: 'https://developer.mozilla.org', type: 'docs', free: true },
          ],
          flashcards: [{ question: 'Why start with Core Fundamentals?', answer: 'Strong basics speed up every advanced step.' }],
        },
      ],
      faqs: [{ question: 'Who is this trail for?', answer: 'Anyone learning this stack step by step.' }],
    };
    upsertRoadmap(fresh);
    setSelectedSlug(slug);
    pushToast({ title: 'Created new roadmap!' });
  };

  const addNodeToActive = () => {
    if (!active) return;
    const maxSec = active.nodes.reduce((m, n) => Math.max(m, n.sectionOrder), 0);
    const nextNode: RoadmapNode = {
      id: `${active.slug}-n-${Date.now().toString().slice(-4)}`,
      title: 'New Topic Node',
      description: 'Describe what learners should understand or build in this topic.',
      tier: 'subtopic',
      sectionOrder: Math.max(1, maxSec),
      branchSide: active.nodes.length % 2 === 0 ? 'left' : 'right',
      recommendation: 'recommended',
      beginnerFriendly: true,
      estimatedHours: 3,
      resources: [{ title: 'Reference Link', url: 'https://developer.mozilla.org', type: 'docs', free: true }],
    };
    upsertRoadmap({ ...active, nodes: [...active.nodes, nextNode] });
    pushToast({ title: 'Added topic node to diagram!' });
  };

  const updateNode = (idx: number, partial: Partial<RoadmapNode>) => {
    if (!active) return;
    const nextNodes = [...active.nodes];
    nextNodes[idx] = { ...nextNodes[idx], ...partial };
    upsertRoadmap({ ...active, nodes: nextNodes });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left List */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 h-[740px] flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-extrabold text-sm flex items-center gap-1.5">
            <Map className="h-4 w-4 text-blue-600" /> Roadmaps ({catalog.roadmaps.length})
          </h2>
          <button
            onClick={handleNewRoadmap}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Trail
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search roadmaps..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
        />

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filtered.map((rm) => (
            <button
              key={rm.slug}
              onClick={() => setSelectedSlug(rm.slug)}
              className={`w-full text-left rounded-xl border px-3 py-2.5 text-xs transition ${
                active?.slug === rm.slug
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="font-bold text-slate-900 dark:text-white">{rm.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5 font-mono-code">
                /{rm.slug} · {rm.kind} · {rm.nodes.length} nodes
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Editor */}
      {active && (
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="font-extrabold text-base">Editing: {active.title}</div>
            <div className="flex items-center gap-2">
              <a
                href={`${MAIN_SITE_URL}${active.kind === 'best-practice' ? `/best-practices/${active.slug}` : `/r/${active.slug}`}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold hover:bg-slate-100"
              >
                Live View <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={() => {
                  if (window.confirm(`Delete roadmap "${active.title}"?`)) {
                    deleteRoadmap(active.slug);
                    pushToast({ title: 'Deleted roadmap', tone: 'info' });
                  }
                }}
                className="rounded-xl p-2 text-rose-600 hover:bg-rose-50"
                aria-label="Delete roadmap"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-500 mb-1">Title</label>
              <input
                value={active.title}
                onChange={(e) => upsertRoadmap({ ...active, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Kind</label>
                <select
                  value={active.kind}
                  onChange={(e) => upsertRoadmap({ ...active, kind: e.target.value as RoadmapKind })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 font-bold"
                >
                  <option value="role">Role</option>
                  <option value="skill">Skill</option>
                  <option value="best-practice">Best Practice</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Category</label>
                <input
                  value={active.category}
                  onChange={(e) => upsertRoadmap({ ...active, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-500 mb-1">Tagline</label>
              <input
                value={active.tagline}
                onChange={(e) => upsertRoadmap({ ...active, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Diagram Nodes ({active.nodes.length})</h3>
              <button
                onClick={addNodeToActive}
                className="inline-flex items-center gap-1 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-1.5 text-xs font-bold text-slate-950"
              >
                <Plus className="h-3.5 w-3.5" /> Add Node
              </button>
            </div>

            <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
              {active.nodes.map((node, idx) => (
                <div
                  key={node.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      value={node.title}
                      onChange={(e) => updateNode(idx, { title: e.target.value })}
                      className="flex-1 min-w-[180px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-bold"
                    />
                    <select
                      value={node.tier}
                      onChange={(e) => updateNode(idx, { tier: e.target.value as RoadmapNode['tier'] })}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-semibold"
                    >
                      <option value="primary">Primary (Yellow)</option>
                      <option value="subtopic">Subtopic (Cream)</option>
                    </select>
                    <label className="inline-flex items-center gap-1">
                      Row:
                      <input
                        type="number"
                        min={1}
                        value={node.sectionOrder}
                        onChange={(e) => updateNode(idx, { sectionOrder: Math.max(1, Number(e.target.value)) })}
                        className="w-12 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-code"
                      />
                    </label>
                    {node.tier === 'subtopic' && (
                      <select
                        value={node.branchSide || 'left'}
                        onChange={(e) => updateNode(idx, { branchSide: e.target.value as 'left' | 'right' })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5"
                      >
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                      </select>
                    )}
                    <button
                      onClick={() =>
                        upsertRoadmap({
                          ...active,
                          nodes: active.nodes.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                      aria-label="Remove node"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={node.description}
                    onChange={(e) => updateNode(idx, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
