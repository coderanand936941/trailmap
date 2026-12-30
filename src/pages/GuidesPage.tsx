import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, Copy, Search, Lightbulb } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { useBilingualGuides } from '../utils/useKnowledgePack';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { YouTubeEmbedCard } from '../components/common/YouTubeEmbedCard';
import { renderFormattedText, showEn, showHi } from '../utils/topicMarkdown';

export function GuidesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { catalog } = useCatalog();
  const { learner } = useLearner();
  const bilingualMap = useBilingualGuides();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<'All' | 'Guide' | 'Interview' | 'Deep Dive'>('All');
  const lang = learner.preferredLang || 'both';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.guides.filter((g) => {
      const okTag = tag === 'All' || g.tag === tag;
      const okQ =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return okTag && okQ;
    });
  }, [catalog.guides, query, tag]);

  if (slug) {
    const guide = catalog.guides.find((g) => g.slug === slug);
    if (!guide) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Guide Not Found</h1>
          <Link to="/guides" className="text-sm font-bold text-blue-600 underline">
            ← Back to Guides
          </Link>
        </div>
      );
    }

    const bi = bilingualMap?.[guide.slug];

    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
        <article className="max-w-3xl mx-auto space-y-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/guides"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-yellow-300"
              >
                <ArrowLeft className="h-4 w-4" /> All Guides
              </Link>
              <LangSwitcher />
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                {guide.tag}
              </span>
              <span className="text-xs font-semibold text-slate-500">{guide.category}</span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {guide.readTimeMinutes} min read
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500">{guide.publishedAt}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual mt-3 leading-tight">
              {showEn(lang) ? guide.title : bi?.titleHi || guide.title}
            </h1>
            {lang === 'both' && bi?.titleHi && (
              <p className="text-base font-bold text-amber-700 dark:text-amber-300 mt-1">{bi.titleHi}</p>
            )}
            {showEn(lang) && (
              <p className="text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                {guide.summary}
              </p>
            )}
            {showHi(lang) && bi?.summaryHi && (
              <p className="text-sm sm:text-base text-slate-700 dark:text-amber-200 mt-3 leading-relaxed rounded-xl bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/70 dark:border-amber-900/40 p-3.5">
                🇮🇳 {renderFormattedText(bi.summaryHi)}
              </p>
            )}
          </div>

          {bi && bi.youtubeVideos.length > 0 && (
            <YouTubeEmbedCard videos={bi.youtubeVideos} preferredLang={lang} />
          )}

          {showHi(lang) && bi && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/10 p-6 space-y-4">
              <h2 className="text-xl font-extrabold font-casual text-amber-900 dark:text-amber-300">
                🇮🇳 हिंदी विस्तृत गाइड (Hindi Deep Dive)
              </h2>
              <div className="text-sm sm:text-base leading-relaxed space-y-2">
                {renderFormattedText(bi.deepDiveIntroHi)}
              </div>
              <div className="text-sm leading-relaxed space-y-2 pt-2 border-t border-amber-200/70 dark:border-amber-900/30">
                {renderFormattedText(bi.howItWorksHi)}
              </div>
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-2">
                  स्टेप-बाय-स्टेप उपयोग:
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-sm">
                  {bi.stepsHi.map((st, idx) => (
                    <li key={idx}>{renderFormattedText(st)}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          <div className="space-y-8 border-t border-slate-200 dark:border-slate-800 pt-6">
            {guide.sections.map((sec, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="text-xl font-extrabold font-casual">{sec.heading}</h2>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {sec.body}
                </p>

                {sec.code && (
                  <div className="relative rounded-xl bg-slate-950 text-slate-100 border border-slate-800 overflow-hidden">
                    <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 text-xs text-slate-400">
                      <span className="font-mono-code">{sec.codeLang || 'code'}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(sec.code || '');
                          pushToast({ title: 'Code copied!' });
                        }}
                        className="inline-flex items-center gap-1 text-yellow-300 font-semibold"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </button>
                    </div>
                    <pre className="p-4 text-xs font-mono-code overflow-x-auto leading-relaxed">
                      <code>{sec.code}</code>
                    </pre>
                  </div>
                )}

                {sec.tip && (
                  <div className="rounded-xl border-2 border-slate-900 dark:border-yellow-300/40 bg-yellow-50 dark:bg-slate-900 p-4 flex items-start gap-2.5 text-xs sm:text-sm">
                    <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{sec.tip}</span>
                  </div>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual flex items-center gap-2.5">
              <BookOpen className="h-8 w-8 text-blue-600" /> Developer Guides
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Succinct articles, interview deep dives, and practical engineering cheat sheets.
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Guide', 'Interview', 'Deep Dive'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                tag === t
                  ? 'bg-slate-900 text-yellow-300 border-slate-900 dark:bg-yellow-300 dark:text-slate-950'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((g) => (
            <Link
              key={g.slug}
              to={`/guides/${g.slug}`}
              className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                    {g.tag}
                  </span>
                  <span className="text-xs font-mono-code text-slate-500">
                    {g.readTimeMinutes}m read · {g.category}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold">{g.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{g.summary}</p>
              </div>
              <div className="mt-4 text-xs font-bold text-blue-600 dark:text-yellow-300">
                Read Guide →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
