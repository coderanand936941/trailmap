import { useEffect, useMemo, useState } from 'react';
import {
  Video,
  FolderOpen,
  Copy,
  Download,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Maximize2,
  X,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import { downloadTextFile } from '../../utils/exportHelpers';
import type { VideoSlot } from '../../types/trailmap';

export function VideoStudioTab() {
  const { catalog, upsertVideoSlot, deleteVideoSlot } = useCatalog();
  const { pushToast } = useToast();

  const [catFilter, setCatFilter] = useState<'all' | VideoSlot['category']>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(catalog.videoSlots[0]?.id ?? '');
  const [teleprompterOpen, setTeleprompterOpen] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2);
  const [fontSize, setFontSize] = useState(28);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.videoSlots.filter((v) => {
      const okCat = catFilter === 'all' || v.category === catFilter;
      const okQ =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.folderPath.toLowerCase().includes(q) ||
        v.roadmapSlug.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [catalog.videoSlots, catFilter, query]);

  const active =
    catalog.videoSlots.find((v) => v.id === selectedId) ?? filtered[0] ?? catalog.videoSlots[0];

  useEffect(() => {
    if (!teleprompterOpen || !scrolling) return;
    const el = document.getElementById('teleprompter-scroll-box');
    if (!el) return;
    const id = window.setInterval(() => {
      el.scrollTop += scrollSpeed;
    }, 45);
    return () => window.clearInterval(id);
  }, [teleprompterOpen, scrolling, scrollSpeed]);

  const createNewSlot = () => {
    const id = `vid-custom-${Date.now()}`;
    const newSlot: VideoSlot = {
      id,
      title: 'New 8-Minute Developer Walkthrough',
      folderPath: 'videos/skill-tracks/react',
      fileName: `custom-${Date.now().toString().slice(-4)}.mp4`,
      category: 'skill-tracks',
      roadmapSlug: 'react',
      durationTarget: '7:45',
      conceptBrief:
        'Screen-recorded live code walkthrough + visual diagram explaining core mental models and 3 common production mistakes.',
      status: 'script-ready',
      publishedUrl: '',
      scriptSections: [
        {
          timestamp: '0:00 – 0:50',
          heading: 'Hook & Why This Matters',
          cue: '[ON CAMERA + DIAGRAM] Introduce the real engineering problem clearly.',
          spokenText:
            'Hey everyone! Today we are tackling a topic that trips up developers at every stage—and by the end of the next 7 to 8 minutes you will have a crisp mental model and a working example you can reuse anywhere.',
        },
        {
          timestamp: '0:50 – 2:30',
          heading: 'Mental Model Breakdown',
          cue: '[WHITEBOARD] Draw the 3-step input -> transform -> output architecture.',
          spokenText:
            'Before touching code, picture the simple 3-part architecture on screen right now...',
        },
        {
          timestamp: '2:30 – 5:15',
          heading: 'Live Code Walkthrough',
          cue: '[VS CODE + TERMINAL] Zoom editor font to 18px.',
          spokenText:
            'Let us switch to our editor and build a tiny realistic example step by step...',
        },
        {
          timestamp: '5:15 – 6:45',
          heading: '3 Common Gotchas',
          cue: '[CALLOUT CARDS] Side-by-side Bug vs Fix.',
          spokenText:
            'Watch out for these three classic bugs whenever you ship this to production...',
        },
        {
          timestamp: '6:45 – 7:45',
          heading: 'Recap & Action Step',
          cue: '[TRAILMAP NODE] Mark node Done (+25 XP).',
          spokenText:
            'To lock this in, open TrailMap, jot two takeaways in your Personal Notes, and mark this node Done!',
        },
      ],
    };
    upsertVideoSlot(newSlot);
    setSelectedId(id);
    pushToast({ title: 'Created new video folder slot + 7–8m script template!' });
  };

  const wordCount = active
    ? active.scriptSections.reduce(
        (acc, sec) => acc + sec.spokenText.trim().split(/\s+/).filter(Boolean).length,
        0
      )
    : 0;

  const formatMarkdownScript = (slot: VideoSlot) => {
    const header = `# ${slot.title}\n\n- **Folder:** \`public/${slot.folderPath}/${slot.fileName}\`\n- **Roadmap:** ${slot.roadmapSlug}\n- **Target Length:** ${slot.durationTarget}\n- **Video Brief:** ${slot.conceptBrief}\n\n---\n`;
    const body = slot.scriptSections
      .map((s) => `## [${s.timestamp}] ${s.heading}\n> ${s.cue}\n\n${s.spokenText}\n`)
      .join('\n');
    return `${header}\n${body}`;
  };

  return (
    <div className="space-y-6">
      {/* Studio Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Video Folders Ready', val: catalog.videoSlots.length, cls: 'bg-slate-900 text-yellow-300' },
          {
            label: 'Scripts Ready (7–8m)',
            val: catalog.videoSlots.filter((v) => v.status === 'script-ready').length,
            cls: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
          },
          {
            label: 'Recording In Progress',
            val: catalog.videoSlots.filter((v) => v.status === 'recording').length,
            cls: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300',
          },
          {
            label: 'Published Live on Site',
            val: catalog.videoSlots.filter((v) => v.status === 'published' && v.publishedUrl).length,
            cls: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
          },
        ].map((st) => (
          <div key={st.label} className={`rounded-2xl border border-slate-200 dark:border-slate-800 p-4 ${st.cls}`}>
            <div className="text-2xl font-extrabold font-mono-code">{st.val}</div>
            <div className="text-xs font-bold opacity-85 mt-0.5">{st.label}</div>
          </div>
        ))}
      </div>

      {/* Info Banner explaining the clean folder-only rule */}
      <div className="rounded-2xl border-2 border-slate-900 bg-yellow-100 dark:bg-slate-900 dark:border-yellow-300/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm">
          <strong>Private Creator Video Studio:</strong> Every folder exists empty inside{' '}
          <code className="font-mono-code px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-800">
            public/videos/
          </code>
          . Nothing shows publicly until you drop your recorded MP4 (or paste a link) and switch Status to{' '}
          <strong>Published</strong>.
        </div>
        <button
          onClick={createNewSlot}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-2 text-xs font-bold hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New Video + Script
        </button>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 h-[760px] flex flex-col">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter folders, titles, slugs..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
          />
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'courses', 'role-tracks', 'skill-tracks', 'best-practices'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  catFilter === cat
                    ? 'bg-slate-900 text-yellow-300 border-slate-900'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.map((slot) => (
              <button
                key={slot.id}
                onClick={() => setSelectedId(slot.id)}
                className={`w-full text-left rounded-xl border p-3 transition ${
                  active?.id === slot.id
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-slate-800'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono-code text-slate-500 truncate">
                    {slot.folderPath}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      slot.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : slot.status === 'recording'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {slot.status}
                  </span>
                </div>
                <div className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2">
                  {slot.title}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Target: {slot.durationTarget} · {slot.roadmapSlug}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Detail & 7-8 Min Script Editor */}
        {active && (
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-mono-code text-slate-500">
                <FolderOpen className="h-4 w-4 text-amber-500" />
                <span>
                  public/{active.folderPath}/{active.fileName}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setScrolling(false);
                    setTeleprompterOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-3.5 py-2 text-xs font-bold hover:opacity-90"
                >
                  <Maximize2 className="h-3.5 w-3.5" /> Teleprompter Mode
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(formatMarkdownScript(active));
                    pushToast({ title: 'Full 7–8m script copied to clipboard!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
                <button
                  onClick={() => {
                    downloadTextFile(`${active.fileName.replace('.mp4', '')}-script.md`, formatMarkdownScript(active));
                    pushToast({ title: 'Downloaded Markdown script!' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold"
                >
                  <Download className="h-3.5 w-3.5" /> .md
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete video slot "${active.title}"?`)) {
                      deleteVideoSlot(active.id);
                      pushToast({ title: 'Deleted video slot', tone: 'info' });
                    }
                  }}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Delete slot"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Metadata Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-500 mb-1">Video Title</label>
                <input
                  value={active.title}
                  onChange={(e) => upsertVideoSlot({ ...active, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Repo Folder Path (inside public/)</label>
                <input
                  value={active.folderPath}
                  onChange={(e) => upsertVideoSlot({ ...active, folderPath: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Target Filename</label>
                <input
                  value={active.fileName}
                  onChange={(e) => upsertVideoSlot({ ...active, fileName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Linked Roadmap Slug</label>
                <input
                  value={active.roadmapSlug}
                  onChange={(e) => upsertVideoSlot({ ...active, roadmapSlug: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Status</label>
                  <select
                    value={active.status}
                    onChange={(e) =>
                      upsertVideoSlot({ ...active, status: e.target.value as VideoSlot['status'] })
                    }
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 font-bold"
                  >
                    <option value="script-ready">Script Ready</option>
                    <option value="recording">Recording</option>
                    <option value="published">Published Live</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Target Length</label>
                  <input
                    value={active.durationTarget}
                    onChange={(e) => upsertVideoSlot({ ...active, durationTarget: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-500 mb-1">
                  What Kind of Video Goes Here (Production Brief)
                </label>
                <textarea
                  rows={2}
                  value={active.conceptBrief}
                  onChange={(e) => upsertVideoSlot({ ...active, conceptBrief: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-bold text-slate-500 mb-1">
                  Published Video File Path or URL (leave blank while unrecorded; set status = Published Live to show on site)
                </label>
                <div className="flex gap-2">
                  <input
                    value={active.publishedUrl || ''}
                    onChange={(e) => upsertVideoSlot({ ...active, publishedUrl: e.target.value })}
                    placeholder={`e.g. ${active.folderPath}/${active.fileName} or https://youtu.be/...`}
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-mono-code"
                  />
                  <button
                    onClick={() => {
                      upsertVideoSlot({
                        ...active,
                        publishedUrl: `${active.folderPath}/${active.fileName}`,
                        status: 'published',
                      });
                      pushToast({ title: 'Video path linked & marked Published!' });
                    }}
                    className="rounded-xl bg-emerald-600 text-white px-3 py-2 text-xs font-bold shrink-0 inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Link Folder File
                  </button>
                </div>
              </div>
            </div>

            {/* 7-8 Min Timestamped Script Sections */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Full 7–8 Minute Recording Script
                </h3>
                <span className="text-xs font-mono-code text-slate-500">
                  {wordCount} words · ~{Math.max(1, Math.round(wordCount / 130))}–{Math.max(2, Math.round(wordCount / 115))} min paced
                </span>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {active.scriptSections.map((sec, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        value={sec.timestamp}
                        onChange={(e) => {
                          const next = [...active.scriptSections];
                          next[sIdx] = { ...sec, timestamp: e.target.value };
                          upsertVideoSlot({ ...active, scriptSections: next });
                        }}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono-code font-bold text-blue-600"
                      />
                      <input
                        value={sec.heading}
                        onChange={(e) => {
                          const next = [...active.scriptSections];
                          next[sIdx] = { ...sec, heading: e.target.value };
                          upsertVideoSlot({ ...active, scriptSections: next });
                        }}
                        className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-bold"
                      />
                    </div>
                    <input
                      value={sec.cue}
                      onChange={(e) => {
                        const next = [...active.scriptSections];
                        next[sIdx] = { ...sec, cue: e.target.value };
                        upsertVideoSlot({ ...active, scriptSections: next });
                      }}
                      className="w-full rounded-lg border border-amber-200 dark:border-slate-700 bg-amber-50/70 dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 dark:text-amber-300"
                    />
                    <textarea
                      rows={4}
                      value={sec.spokenText}
                      onChange={(e) => {
                        const next = [...active.scriptSections];
                        next[sIdx] = { ...sec, spokenText: e.target.value };
                        upsertVideoSlot({ ...active, scriptSections: next });
                      }}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Teleprompter Mode */}
      {teleprompterOpen && active && (
        <div className="fixed inset-0 z-[95] bg-slate-950 text-slate-100 flex flex-col">
          <div className="px-6 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-900">
            <div className="flex items-center gap-2.5">
              <Video className="h-5 w-5 text-yellow-300" />
              <span className="font-bold text-sm truncate max-w-md">{active.title}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-2">
                Speed:
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={scrollSpeed}
                  onChange={(e) => setScrollSpeed(Number(e.target.value))}
                />
              </label>
              <label className="flex items-center gap-2">
                Size:
                <input
                  type="range"
                  min={20}
                  max={44}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
              </label>
              <button
                onClick={() => setScrolling((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 text-slate-950 px-4 py-1.5 font-extrabold"
              >
                {scrolling ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {scrolling ? 'Pause Scroll' : 'Auto-Scroll'}
              </button>
              <button
                onClick={() => {
                  const el = document.getElementById('teleprompter-scroll-box');
                  if (el) el.scrollTop = 0;
                  setScrolling(false);
                }}
                className="rounded-xl border border-slate-700 px-3 py-1.5"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setScrolling(false);
                  setTeleprompterOpen(false);
                }}
                className="rounded-xl bg-slate-800 px-3 py-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            id="teleprompter-scroll-box"
            className="flex-1 overflow-y-auto px-6 sm:px-16 py-12 max-w-4xl mx-auto space-y-10"
          >
            {active.scriptSections.map((sec, idx) => (
              <div key={idx} className="space-y-3">
                <div className="text-xs font-mono-code text-yellow-300 uppercase tracking-wider">
                  [{sec.timestamp}] {sec.heading}
                </div>
                <div className="text-sm font-semibold text-amber-300/90 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2">
                  {sec.cue}
                </div>
                <p style={{ fontSize: `${fontSize}px`, lineHeight: 1.5 }} className="font-semibold text-white">
                  {sec.spokenText}
                </p>
              </div>
            ))}
            <div className="h-48" />
          </div>
        </div>
      )}
    </div>
  );
}
