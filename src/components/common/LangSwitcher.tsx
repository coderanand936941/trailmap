import { Languages } from 'lucide-react';
import { useLearner } from '../../store/useLearnerStore';
import type { PreferredLanguage } from '../../types/trailmap';

export function LangSwitcher({ compact = false }: { compact?: boolean }) {
  const { learner, setPreferredLang } = useLearner();
  const lang = learner.preferredLang || 'both';

  const opts: { id: PreferredLanguage; label: string }[] = [
    { id: 'both', label: compact ? 'EN+हिं' : 'Bilingual (EN + हिंदी)' },
    { id: 'en', label: compact ? 'EN' : 'English' },
    { id: 'hi', label: compact ? 'हिंदी' : 'हिंदी Only' },
  ];

  if (compact) {
    return (
      <div
        className="flex items-center justify-between gap-1 rounded-lg bg-slate-900 border border-slate-800 p-1 text-[11px] font-bold"
        role="group"
        aria-label="Reading language preference"
      >
        <span className="inline-flex items-center gap-1 pl-1.5 text-slate-400 shrink-0">
          <Languages className="h-3.5 w-3.5 text-yellow-300" />
        </span>
        <div className="flex items-center gap-0.5">
          {opts.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setPreferredLang(o.id)}
              className={`px-2 py-1 rounded-md transition ${
                lang === o.id
                  ? 'bg-yellow-300 text-slate-950 font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 p-1 text-xs font-bold"
      role="group"
      aria-label="Language mode"
    >
      <span className="inline-flex items-center gap-1 px-2 text-slate-500 dark:text-slate-300">
        <Languages className="h-3.5 w-3.5 text-blue-600 dark:text-yellow-300" />
      </span>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setPreferredLang(o.id)}
          className={`px-2.5 py-1 rounded-lg transition ${
            lang === o.id
              ? 'bg-slate-900 text-yellow-300 dark:bg-yellow-300 dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
