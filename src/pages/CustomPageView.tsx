import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Info, ArrowLeft } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';

export function CustomPageView() {
  const { slug } = useParams<{ slug: string }>();
  const { catalog } = useCatalog();
  const page = catalog.customPages.find((p) => p.slug === slug && p.published);

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-extrabold font-casual">Page Not Found</h1>
        <p className="text-sm text-slate-500">
          This custom page doesn’t exist or isn’t published yet. You can create or publish pages in the Admin Studio!
        </p>
        <Link to="/" className="inline-block rounded-xl bg-slate-900 text-yellow-300 px-5 py-2.5 text-sm font-bold">
          ← Back Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
          {page.badge && (
            <span className="ml-3 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950">
              {page.badge}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual mt-3">{page.title}</h1>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-2">{page.subtitle}</p>
        </div>

        <div className="space-y-6">
          {page.blocks.map((blk) => {
            if (blk.type === 'callout') {
              return (
                <div
                  key={blk.id}
                  className="rounded-2xl border-2 border-slate-900 bg-yellow-100 dark:bg-slate-900 dark:border-yellow-300/40 p-6 flex items-start gap-3"
                >
                  <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-extrabold text-lg">{blk.heading}</h2>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 whitespace-pre-line">{blk.body}</p>
                  </div>
                </div>
              );
            }
            if (blk.type === 'checklist') {
              return (
                <div key={blk.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
                  <h2 className="font-extrabold text-xl font-casual">{blk.heading}</h2>
                  {blk.body && <p className="text-sm text-slate-600 dark:text-slate-400">{blk.body}</p>}
                  <ul className="space-y-2">
                    {(blk.items ?? []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            if (blk.type === 'cards') {
              return (
                <div key={blk.id} className="space-y-3">
                  <h2 className="font-extrabold text-xl font-casual">{blk.heading}</h2>
                  {blk.body && <p className="text-sm text-slate-600 dark:text-slate-400">{blk.body}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(blk.items ?? []).map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm font-semibold">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <div key={blk.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2">
                <h2 className="font-extrabold text-xl font-casual">{blk.heading}</h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {blk.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
