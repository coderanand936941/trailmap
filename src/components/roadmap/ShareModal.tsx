import { Copy, Share2, Download, X, Image as ImageIcon } from 'lucide-react';
import type { Roadmap } from '../../types/trailmap';
import { useLearner } from '../../store/useLearnerStore';
import { useCatalog } from '../../store/useCatalogStore';
import { useToast } from '../layout/ToastProvider';
import { downloadProgressCardPng, downloadRoadmapSvg } from '../../utils/exportHelpers';

export function ShareModal({
  open,
  roadmap,
  onClose,
}: {
  open: boolean;
  roadmap: Roadmap;
  onClose: () => void;
}) {
  const { learner } = useLearner();
  const { catalog } = useCatalog();
  const { pushToast } = useToast();

  if (!open) return null;

  const shareUrl = window.location.href;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`Check out my ${roadmap.title} learning trail on TrailMap!`);

  const copyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    pushToast({ title: 'Roadmap link copied to clipboard!' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Share or Export Roadmap"
        className="w-full max-w-md rounded-2xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Share & Export</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 p-2 bg-slate-50 dark:bg-slate-800">
          <input
            readOnly
            value={shareUrl}
            className="flex-1 bg-transparent text-xs font-mono-code text-slate-700 dark:text-slate-200 focus:outline-none"
          />
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 text-yellow-300 px-3 py-1.5 text-xs font-bold"
          >
            <Copy className="h-3.5 w-3.5" /> Copy
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-center hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Share on X (Twitter)
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-center hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Share on LinkedIn
          </a>
          <a
            href={`https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-center hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Post to Reddit
          </a>
          <a
            href={`https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedText}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-200 dark:border-slate-700 py-2.5 text-center hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Hacker News
          </a>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <button
            onClick={() => {
              downloadRoadmapSvg(roadmap, learner.progress[roadmap.slug] ?? {});
              pushToast({ title: 'Downloaded SVG roadmap diagram!' });
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-300 border-2 border-slate-900 py-2.5 text-xs font-bold text-slate-950 hover:bg-yellow-200"
          >
            <Download className="h-4 w-4" /> Download Vector SVG Diagram
          </button>
          <button
            onClick={() => {
              downloadProgressCardPng(learner, catalog);
              pushToast({ title: 'Downloaded Shareable Progress Card PNG!' });
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white py-2.5 text-xs font-bold hover:bg-slate-800"
          >
            <ImageIcon className="h-4 w-4 text-yellow-300" /> Export Progress Passport (PNG)
          </button>
        </div>
      </div>
    </div>
  );
}
