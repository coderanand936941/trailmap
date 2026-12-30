import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Map, BookOpen, FolderGit2, HelpCircle, ShieldCheck, FileText, X, GraduationCap, Video } from 'lucide-react';
import { COURSES_AND_PACKS } from '../../data/coursesData';
import { useCatalog } from '../../store/useCatalogStore';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  group: 'Roadmap' | 'Topic' | 'Best Practice' | 'Course' | 'Video' | 'Guide' | 'Project' | 'Quiz' | 'Page';
  to: string;
}

export function SearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { catalog } = useCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const items: SearchEntry[] = [];
    catalog.roadmaps.forEach((r) => {
      items.push({
        id: `rm-${r.slug}`,
        title: r.title,
        subtitle: r.tagline,
        group: r.kind === 'best-practice' ? 'Best Practice' : 'Roadmap',
        to: r.kind === 'best-practice' ? `/best-practices/${r.slug}` : `/r/${r.slug}`,
      });
    });
    catalog.roadmaps.forEach((r) => {
      r.nodes.forEach((n) => {
        items.push({
          id: `tp-${r.slug}-${n.id}`,
          title: n.title,
          subtitle: `${r.title} · 2-Page EN/हिंदी Guide + YouTube`,
          group: 'Topic',
          to: `/topic/${r.slug}/${n.id}`,
        });
      });
    });
    COURSES_AND_PACKS.forEach((c) => {
      items.push({
        id: `cs-${c.slug}`,
        title: c.title,
        subtitle: c.description,
        group: 'Course',
        to: c.type === 'video-course' ? `/courses/${c.slug}` : `/packs/${c.slug}`,
      });
    });
    catalog.videoSlots.forEach((v) => {
      items.push({
        id: `vd-${v.id}`,
        title: v.title,
        subtitle: `${v.roadmapSlug} · ${v.durationTarget}`,
        group: 'Video',
        to: `/videos/${v.id}`,
      });
    });
    catalog.guides.forEach((g) => {
      items.push({
        id: `gd-${g.slug}`,
        title: g.title,
        subtitle: g.summary,
        group: 'Guide',
        to: `/guides/${g.slug}`,
      });
    });
    catalog.projects.forEach((p) => {
      items.push({
        id: `pj-${p.slug}`,
        title: p.title,
        subtitle: `${p.difficulty} · ${p.roadmapSlug}`,
        group: 'Project',
        to: `/projects/${p.slug}`,
      });
    });
    catalog.questionBanks.forEach((q) => {
      items.push({
        id: `qb-${q.slug}`,
        title: q.title,
        subtitle: `${q.questions.length} interactive questions`,
        group: 'Quiz',
        to: `/questions/${q.slug}`,
      });
    });
    catalog.customPages
      .filter((p) => p.published)
      .forEach((cp) => {
        items.push({
          id: `cp-${cp.slug}`,
          title: cp.title,
          subtitle: cp.subtitle,
          group: 'Page',
          to: `/page/${cp.slug}`,
        });
      });
    items.push(
      {
        id: 'feature-drill',
        title: 'Daily 5-Card Recall Drill',
        subtitle: 'Active recall flashcards from your roadmaps with instant XP rewards',
        group: 'Page',
        to: '/drill',
      },
      {
        id: 'feature-vault',
        title: 'Study Vault & Personal Notes',
        subtitle: 'Saved trails, topic notes, rank badge & .md batch export',
        group: 'Page',
        to: '/vault',
      },
      {
        id: 'feature-playground',
        title: 'Live Code Playground (HTML/CSS/JS Sandbox)',
        subtitle: 'Run Web previews, async patterns & algorithms live in browser',
        group: 'Page',
        to: '/playground',
      },
      {
        id: 'feature-skill-gap',
        title: 'Job Description & Role Skill-Gap Analyzer',
        subtitle: 'Paste any job posting to match skills & find priority study guides',
        group: 'Page',
        to: '/skill-gap',
      },
      {
        id: 'feature-ebooks',
        title: 'TrailMap E-Book Library (300–400 Page Handbooks)',
        subtitle: 'Full formatted E-Books for HTML, CSS, Frontend, Backend, AI & Courses with PDF Export',
        group: 'Page',
        to: '/ebooks',
      }
    );
    return items;
  }, [catalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 12);
    return allEntries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 15);
  }, [allEntries, query]);

  if (!open) return null;

  const goTo = (to: string) => {
    navigate(to);
    onClose();
  };

  const iconFor = (g: SearchEntry['group']) => {
    switch (g) {
      case 'Roadmap':
        return <Map className="h-4 w-4 text-yellow-500" />;
      case 'Topic':
        return <BookOpen className="h-4 w-4 text-cyan-500" />;
      case 'Best Practice':
        return <ShieldCheck className="h-4 w-4 text-emerald-500" />;
      case 'Course':
        return <GraduationCap className="h-4 w-4 text-indigo-500" />;
      case 'Video':
        return <Video className="h-4 w-4 text-purple-500" />;
      case 'Guide':
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case 'Project':
        return <FolderGit2 className="h-4 w-4 text-purple-500" />;
      case 'Quiz':
        return <HelpCircle className="h-4 w-4 text-amber-500" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Global Search"
        className="w-full max-w-2xl rounded-2xl border-2 border-slate-900 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                goTo(filtered[activeIndex].to);
              }
            }}
            placeholder="What do you want to learn today? (e.g., frontend, system design, sql, quiz...)"
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No trails or guides matched "{query}". Try "react", "backend", "docker", or visit{' '}
              <button onClick={() => goTo('/roadmaps')} className="underline text-blue-600 font-semibold">
                All Roadmaps
              </button>
              .
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => goTo(item.to)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${
                  idx === activeIndex
                    ? 'bg-yellow-50 dark:bg-slate-800'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  {iconFor(item.group)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                  {item.group}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>↑↓ Navigate · Enter to open · Esc to close</span>
          <span className="font-mono-code">Cmd/Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
