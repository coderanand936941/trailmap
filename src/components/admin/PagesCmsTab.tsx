import { useState } from 'react';
import { Plus, Trash2, ExternalLink, FilePlus2 } from 'lucide-react';
import { MAIN_SITE_URL } from '../../config/siteUrls';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import type { CustomPage, CustomPageBlock } from '../../types/trailmap';

export function PagesCmsTab() {
  const { catalog, upsertCustomPage, deleteCustomPage } = useCatalog();
  const { pushToast } = useToast();
  const [selectedSlug, setSelectedSlug] = useState(catalog.customPages[0]?.slug ?? '');

  const active = catalog.customPages.find((p) => p.slug === selectedSlug) ?? catalog.customPages[0];

  const createNewPage = () => {
    const slug = `extra-page-${Date.now().toString().slice(-4)}`;
    const fresh: CustomPage = {
      slug,
      title: 'New Custom Page',
      subtitle: 'Built directly inside TrailMap Admin Studio.',
      badge: 'New Page',
      published: true,
      showInNav: true,
      showInFooter: true,
      updatedAt: new Date().toISOString().slice(0, 10),
      blocks: [
        {
          id: `b-${Date.now()}`,
          type: 'callout',
          heading: 'Quick Highlight',
          body: 'You can add rich text, callouts, checklists, or card grids to any extra page.',
        },
        {
          id: `b2-${Date.now()}`,
          type: 'checklist',
          heading: 'Key Takeaways',
          body: 'Action items for visitors:',
          items: ['First takeaway item', 'Second takeaway item'],
        },
      ],
    };
    upsertCustomPage(fresh);
    setSelectedSlug(slug);
    pushToast({ title: 'Created new Extra Page & pinned it live!' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-sm flex items-center gap-1.5">
            <FilePlus2 className="h-4 w-4 text-purple-600" /> Extra Pages ({catalog.customPages.length})
          </h2>
          <button
            onClick={createNewPage}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Page
          </button>
        </div>

        <div className="space-y-2">
          {catalog.customPages.map((pg) => (
            <button
              key={pg.slug}
              onClick={() => setSelectedSlug(pg.slug)}
              className={`w-full text-left rounded-xl border p-3 text-xs transition ${
                active?.slug === pg.slug
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="font-bold">{pg.title}</div>
              <div className="text-[11px] font-mono-code text-slate-500 mt-0.5">
                /page/{pg.slug} · {pg.published ? 'Published' : 'Draft'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="font-extrabold text-base">Page Builder: /page/{active.slug}</span>
            <div className="flex items-center gap-2">
              {active.published && (
                <a
                  href={`${MAIN_SITE_URL}/page/${active.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-bold"
                >
                  View Page <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                onClick={() => {
                  deleteCustomPage(active.slug);
                  pushToast({ title: 'Deleted custom page', tone: 'info' });
                }}
                className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-500 block mb-1">Page Title</label>
              <input
                value={active.title}
                onChange={(e) => upsertCustomPage({ ...active, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-bold text-sm"
              />
            </div>
            <div>
              <label className="font-bold text-slate-500 block mb-1">Badge Label</label>
              <input
                value={active.badge || ''}
                onChange={(e) => upsertCustomPage({ ...active, badge: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-500 block mb-1">Subtitle</label>
              <input
                value={active.subtitle}
                onChange={(e) => upsertCustomPage({ ...active, subtitle: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 py-1">
            {[
              { key: 'published' as const, label: 'Published Live' },
              { key: 'showInNav' as const, label: 'Show in Top Navbar' },
              { key: 'showInFooter' as const, label: 'Show in Footer' },
            ].map((chk) => (
              <label key={chk.key} className="inline-flex items-center gap-2 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={active[chk.key]}
                  onChange={(e) => upsertCustomPage({ ...active, [chk.key]: e.target.checked })}
                />
                {chk.label}
              </label>
            ))}
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm">Content Blocks</span>
              <button
                onClick={() =>
                  upsertCustomPage({
                    ...active,
                    blocks: [
                      ...active.blocks,
                      { id: `blk-${Date.now()}`, type: 'markdown', heading: 'New Section', body: 'Write here...' },
                    ],
                  })
                }
                className="rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-1.5 font-bold text-slate-950"
              >
                + Add Block
              </button>
            </div>

            {active.blocks.map((blk, idx) => (
              <div key={blk.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                <div className="flex gap-2">
                  <select
                    value={blk.type}
                    onChange={(e) => {
                      const next = [...active.blocks];
                      next[idx] = { ...blk, type: e.target.value as CustomPageBlock['type'] };
                      upsertCustomPage({ ...active, blocks: next });
                    }}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 font-bold"
                  >
                    <option value="markdown">Text Section</option>
                    <option value="callout">Callout Box</option>
                    <option value="checklist">Checklist</option>
                    <option value="cards">Card Grid</option>
                  </select>
                  <input
                    value={blk.heading}
                    onChange={(e) => {
                      const next = [...active.blocks];
                      next[idx] = { ...blk, heading: e.target.value };
                      upsertCustomPage({ ...active, blocks: next });
                    }}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 font-bold"
                  />
                  <button
                    onClick={() =>
                      upsertCustomPage({
                        ...active,
                        blocks: active.blocks.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-rose-500 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={blk.body}
                  onChange={(e) => {
                    const next = [...active.blocks];
                    next[idx] = { ...blk, body: e.target.value };
                    upsertCustomPage({ ...active, blocks: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2"
                />
                {(blk.type === 'checklist' || blk.type === 'cards') && (
                  <textarea
                    rows={3}
                    value={(blk.items ?? []).join('\n')}
                    onChange={(e) => {
                      const next = [...active.blocks];
                      next[idx] = { ...blk, items: e.target.value.split('\n').filter(Boolean) };
                      upsertCustomPage({ ...active, blocks: next });
                    }}
                    placeholder="Items (one per line)"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
