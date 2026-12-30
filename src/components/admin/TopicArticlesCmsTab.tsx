import { useEffect, useState } from 'react';
import { BookOpen, Youtube, Plus, Save, ExternalLink } from 'lucide-react';
import { MAIN_SITE_URL } from '../../config/siteUrls';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import {
  fetchTopicPack,
  getTopicOverrides,
  parseYouTubeVideo,
  saveTopicArticleOverride,
} from '../../utils/useKnowledgePack';
import type { TopicDeepDive } from '../../types/trailmap';

export function TopicArticlesCmsTab() {
  const { catalog } = useCatalog();
  const { pushToast } = useToast();

  const [selectedSlug, setSelectedSlug] = useState(catalog.roadmaps[0]?.slug || 'frontend');
  const [pack, setPack] = useState<Record<string, TopicDeepDive> | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState('');
  const [draft, setDraft] = useState<TopicDeepDive | null>(null);

  const [ytUrl, setYtUrl] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytLang, setYtLang] = useState<'en' | 'hi'>('hi');

  const activeRoadmap = catalog.roadmaps.find((r) => r.slug === selectedSlug) || catalog.roadmaps[0];

  useEffect(() => {
    let active = true;
    fetchTopicPack(selectedSlug).then((loaded) => {
      if (!active || !loaded) return;
      setPack(loaded);
      const firstId = activeRoadmap?.nodes[0]?.id || Object.keys(loaded)[0] || '';
      setSelectedNodeId(firstId);
    });
    return () => {
      active = false;
    };
  }, [selectedSlug]);

  useEffect(() => {
    if (!selectedSlug || !selectedNodeId) return;
    const ov = getTopicOverrides()[`${selectedSlug}:${selectedNodeId}`];
    const base = pack?.[selectedNodeId];
    setDraft(ov || base || null);
  }, [selectedSlug, selectedNodeId, pack]);

  const handleSave = () => {
    if (!draft) return;
    saveTopicArticleOverride(selectedSlug, selectedNodeId, draft);
    pushToast({ title: `Saved custom EN/HI guide for "${draft.title.en}"!`, tone: 'xp' });
  };

  const handleAddYouTube = () => {
    if (!draft) return;
    const parsed = parseYouTubeVideo(
      ytUrl,
      ytTitle.trim() || `${draft.title.en} (${ytLang.toUpperCase()})`,
      'Custom Added',
      ytLang
    );
    if (!parsed) {
      pushToast({ title: 'Enter a valid YouTube Watch/Share URL or 11-char ID', tone: 'info' });
      return;
    }
    const next: TopicDeepDive = {
      ...draft,
      youtubeVideos: [parsed, ...draft.youtubeVideos.filter((v) => v.videoId !== parsed.videoId)],
    };
    setDraft(next);
    saveTopicArticleOverride(selectedSlug, selectedNodeId, next);
    setYtUrl('');
    setYtTitle('');
    pushToast({ title: 'YouTube video attached to topic!', tone: 'xp' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h2 className="font-extrabold text-sm flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-600" /> Topic Guides & YouTube (EN/HI)
        </h2>

        <div>
          <label className="text-[11px] font-bold text-slate-500 block mb-1">Select Roadmap ({catalog.roadmaps.length})</label>
          <select
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold"
          >
            {catalog.roadmaps.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title} ({r.nodes.length} nodes)
              </option>
            ))}
          </select>
        </div>

        <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1">
          {(activeRoadmap?.nodes || []).map((n) => (
            <button
              key={n.id}
              onClick={() => setSelectedNodeId(n.id)}
              className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition ${
                selectedNodeId === n.id
                  ? 'border-blue-600 bg-blue-50/80 dark:bg-slate-800 font-bold'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="truncate">{n.title}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        {!draft ? (
          <div className="text-xs text-slate-500 p-8 text-center">Select a roadmap topic to edit its EN/HI content and YouTube videos...</div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-extrabold font-casual">{draft.title.en}</h3>
                <p className="text-xs font-bold text-amber-700 dark:text-amber-300">{draft.title.hi}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`${MAIN_SITE_URL}/topic/${selectedSlug}/${selectedNodeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold"
                >
                  Preview Live <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-yellow-300 px-4 py-1.5 text-xs font-extrabold"
                >
                  <Save className="h-3.5 w-3.5" /> Save Changes
                </button>
              </div>
            </div>

            {/* Attach YouTube Video */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-3 text-xs">
              <div className="font-extrabold flex items-center gap-1.5">
                <Youtube className="h-4 w-4 text-rose-500" /> Attached YouTube Videos ({draft.youtubeVideos.length})
              </div>
              <div className="space-y-1.5">
                {draft.youtubeVideos.map((v, idx) => (
                  <div key={v.videoId} className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="truncate font-semibold">
                      [{v.lang.toUpperCase()}] {v.title} · <span className="text-slate-500">{v.channel}</span>
                    </span>
                    <button
                      onClick={() =>
                        setDraft({
                          ...draft,
                          youtubeVideos: draft.youtubeVideos.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-500 font-bold shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
                <input
                  value={ytUrl}
                  onChange={(e) => setYtUrl(e.target.value)}
                  placeholder="YouTube URL (https://www.youtube.com/watch?v=...)"
                  className="sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <input
                  value={ytTitle}
                  onChange={(e) => setYtTitle(e.target.value)}
                  placeholder="Video title"
                  className="sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5"
                />
                <select
                  value={ytLang}
                  onChange={(e) => setYtLang(e.target.value as 'en' | 'hi')}
                  className="sm:col-span-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-bold"
                >
                  <option value="hi">HI</option>
                  <option value="en">EN</option>
                </select>
                <button
                  onClick={handleAddYouTube}
                  className="sm:col-span-2 rounded-lg bg-blue-600 text-white font-bold px-2.5 py-1.5 inline-flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-500 block mb-1">English Detailed Introduction</label>
                <textarea
                  rows={8}
                  value={draft.introduction.en}
                  onChange={(e) =>
                    setDraft({ ...draft, introduction: { ...draft.introduction, en: e.target.value } })
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
                />
              </div>
              <div>
                <label className="font-bold text-amber-700 dark:text-amber-300 block mb-1">हिंदी विस्तृत परिचय (Hindi Intro)</label>
                <textarea
                  rows={8}
                  value={draft.introduction.hi}
                  onChange={(e) =>
                    setDraft({ ...draft, introduction: { ...draft.introduction, hi: e.target.value } })
                  }
                  className="w-full rounded-xl border border-amber-300 dark:border-amber-900/50 bg-amber-50/40 dark:bg-slate-800 p-3"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-bold text-slate-500 block mb-1">Code / CLI Snippet</label>
              <textarea
                rows={6}
                value={draft.codeExample.code}
                onChange={(e) =>
                  setDraft({ ...draft, codeExample: { ...draft.codeExample, code: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono-code p-3"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
