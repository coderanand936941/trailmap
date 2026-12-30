import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Layers,
  List,
  Play,
  Printer,
  Search,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { AudioReaderControl } from '../components/common/AudioReaderControl';
import { downloadTextFile } from '../utils/exportHelpers';
import { inferPlaygroundMode, savePlaygroundDraft } from '../utils/playgroundLabs';
import {
  assembleEbook,
  buildEbookCatalog,
  generateStandaloneBookHtml,
  type AssembledEbook,
  type EbookCatalogEntry,
  type EbookCategory,
} from '../utils/ebookBuilder';

const EBOOK_BOOKMARKS_KEY = 'trailmap_ebook_bookmarks_v1';

interface BookmarkState {
  chapterIdx: number;
  updatedAt: string;
}

function loadBookmarks(): Record<string, BookmarkState> {
  try {
    const raw = localStorage.getItem(EBOOK_BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, BookmarkState>) : {};
  } catch {
    return {};
  }
}

function saveBookmark(bookId: string, chapterIdx: number) {
  try {
    const all = loadBookmarks();
    all[bookId] = { chapterIdx, updatedAt: new Date().toISOString() };
    localStorage.setItem(EBOOK_BOOKMARKS_KEY, JSON.stringify(all));
  } catch {
    // ignore storage quota errors
  }
}

function renderBookInline(text: string, theme: 'paper' | 'white' | 'night') {
  const codeCls =
    theme === 'night'
      ? 'px-1.5 py-0.5 mx-0.5 rounded bg-slate-800 text-yellow-300 font-mono-code text-[0.88em]'
      : 'px-1.5 py-0.5 mx-0.5 rounded bg-stone-200/80 text-stone-900 font-mono-code text-[0.88em]';
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code key={i} className={codeCls}>
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function BookProse({
  text,
  theme,
  dropCap = false,
  fontClass,
}: {
  text: string;
  theme: 'paper' | 'white' | 'night';
  dropCap?: boolean;
  fontClass: string;
}) {
  const blocks = String(text || '')
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className={`space-y-3.5 font-serif-book ${fontClass}`}>
      {blocks.map((block, idx) => {
        if (block.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-base sm:text-lg font-sans font-extrabold pt-2">
              {block.slice(4)}
            </h3>
          );
        }
        return (
          <p
            key={idx}
            className={
              dropCap && idx === 0
                ? 'first-letter:text-4xl first-letter:font-extrabold first-letter:mr-1.5 first-letter:float-left first-letter:leading-none'
                : ''
            }
          >
            {renderBookInline(block, theme)}
          </p>
        );
      })}
    </div>
  );
}

const COVER_GRADIENTS: Record<EbookCatalogEntry['coverTheme'], string> = {
  navy: 'from-slate-900 via-[#0f172a] to-blue-950 text-white border-amber-300/40',
  coral: 'from-rose-900 via-orange-950 to-amber-950 text-white border-orange-300/40',
  emerald: 'from-emerald-950 via-teal-950 to-slate-950 text-white border-emerald-400/40',
  violet: 'from-indigo-950 via-violet-950 to-purple-950 text-white border-violet-300/40',
  amber: 'from-amber-900 via-stone-900 to-slate-950 text-white border-yellow-300/40',
  slate: 'from-slate-800 via-slate-900 to-zinc-950 text-white border-slate-500/40',
};

export function EbooksPage() {
  const { bookId } = useParams<{ bookId?: string }>();
  const navigate = useNavigate();
  const { catalog } = useCatalog();
  const { learner, logPomodoro } = useLearner();
  const { pushToast } = useToast();

  const lang = learner.preferredLang || 'both';
  const showEn = lang !== 'hi';
  const showHi = lang !== 'en';

  const allBooks = useMemo(() => buildEbookCatalog(catalog.roadmaps), [catalog.roadmaps]);

  const [category, setCategory] = useState<'all' | EbookCategory>('all');
  const [search, setSearch] = useState('');
  const [bookmarks, setBookmarks] = useState<Record<string, BookmarkState>>(() => loadBookmarks());

  // Reader state
  const [assembled, setAssembled] = useState<AssembledEbook | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [loadProgress, setLoadProgress] = useState({ done: 0, total: 1 });
  const [chapterIdx, setChapterIdx] = useState<number>(-1); // -1 = Cover + TOC Front Matter
  const [paperTheme, setPaperTheme] = useState<'paper' | 'white' | 'night'>('paper');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [tocOpen, setTocOpen] = useState(false);
  const [tocSearch, setTocSearch] = useState('');
  const [openQaIdx, setOpenQaIdx] = useState<number | null>(0);
  const [completedChapters, setCompletedChapters] = useState<Record<string, boolean>>({});

  const selectedEntry = useMemo(
    () => (bookId ? allBooks.find((b) => b.id === bookId || b.roadmapSlugs[0] === bookId) : undefined),
    [bookId, allBooks]
  );

  // Assemble the full multi-chapter book cleanly whenever bookId changes
  useEffect(() => {
    if (!selectedEntry) {
      setAssembled(null);
      return;
    }
    let active = true;
    setLoadingBook(true);
    setLoadProgress({ done: 0, total: selectedEntry.roadmapSlugs.length + 2 });

    assembleEbook(
      selectedEntry,
      catalog.roadmaps,
      catalog.guides,
      catalog.projects,
      (done, total) => {
        if (active) setLoadProgress({ done, total });
      }
    ).then((book) => {
      if (!active) return;
      setAssembled(book);
      const saved = loadBookmarks()[selectedEntry.id];
      setChapterIdx(saved && saved.chapterIdx < book.chapters.length ? saved.chapterIdx : -1);
      setLoadingBook(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    return () => {
      active = false;
    };
  }, [selectedEntry, catalog.roadmaps, catalog.guides, catalog.projects]);

  const selectChapter = (idx: number) => {
    setChapterIdx(idx);
    setOpenQaIdx(0);
    setTocOpen(false);
    if (selectedEntry) {
      saveBookmark(selectedEntry.id, idx);
      setBookmarks(loadBookmarks());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBooks.filter((b) => {
      const okCat = category === 'all' || b.category === category;
      const okQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.titleHi.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.roadmapSlugs.some((s) => s.includes(q));
      return okCat && okQ;
    });
  }, [allBooks, category, search]);

  const omnibusBooks = useMemo(() => allBooks.filter((b) => b.kind === 'omnibus'), [allBooks]);

  const filteredTocChapters = useMemo(() => {
    if (!assembled) return [];
    const q = tocSearch.trim().toLowerCase();
    if (!q) return assembled.chapters;
    return assembled.chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.titleHi.toLowerCase().includes(q) ||
        c.sourceTrack.toLowerCase().includes(q)
    );
  }, [assembled, tocSearch]);

  const activeChapter =
    assembled && chapterIdx >= 0 && chapterIdx < assembled.chapters.length
      ? assembled.chapters[chapterIdx]
      : null;

  const handleExportHtmlBook = (autoPrint: boolean) => {
    if (!assembled) return;
    const html = generateStandaloneBookHtml(assembled, lang, autoPrint);
    if (autoPrint) {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const win = window.open(url, '_blank');
      if (!win) {
        downloadTextFile(`${assembled.meta.id}-printable.html`, html, 'text/html');
        pushToast({ title: 'Popup blocked — downloaded printable HTML book instead!', tone: 'info' });
      } else {
        pushToast({ title: `Opened ${assembled.totalPages}-page print-ready PDF view!`, tone: 'xp' });
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } else {
      downloadTextFile(`${assembled.meta.id}-ebook.html`, html, 'text/html');
      pushToast({ title: `Downloaded offline E-Book (~${assembled.totalPages} pages)!`, tone: 'xp' });
    }
  };

  // ================= VIEW A: E-BOOK BOOKSTORE & LIBRARY SHELF =================
  if (!selectedEntry) {
    return (
      <div className="min-h-screen bg-[#faf6ee] dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-16">
        {/* Editorial Hero Banner */}
        <div className="bg-[#0b1120] text-white border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono-code uppercase tracking-widest text-yellow-300">
                <BookMarked className="h-3.5 w-3.5" /> TrailMap Press · डिजिटल ई-बुक लाइब्रेरी
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold font-serif-book tracking-tight">
                Professional Developer E-Books & Compendiums
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {showHi
                  ? 'HTML, CSS, Frontend, Backend, System Design, DevOps और AI तक हर कोर्स के लिए 300–400 पेज के संपूर्ण प्रोफेशनल ई-बुक्स — Warm Book Paper रीडर, ऑफ़लाइन HTML और Print/PDF एक्सपोर्ट के साथ।'
                  : 'Read crafted 300–400 page omnibus handbooks and dedicated course volumes for HTML, CSS, Frontend, Backend, AI, Cloud & every TrailMap path — with offline HTML & Print-to-PDF export.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <LangSwitcher />
              <Link
                to="/roadmaps"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white px-3.5 py-2 text-xs font-bold border border-slate-700"
              >
                <Layers className="h-3.5 w-3.5 text-yellow-300" /> Interactive Diagrams
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
          {/* Shelf 1: Signature 300–400 Page Hardcover Omnibus Volumes */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold font-serif-book flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-600" /> Signature Multi-Volume Editions (320–400 Pages)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Complete multi-track textbooks formatted cleanly with chapters, architecture diagrams, code listings, and interview Q&As.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {omnibusBooks.map((book) => {
                const bm = bookmarks[book.id];
                return (
                  <button
                    key={book.id}
                    onClick={() => navigate(`/ebooks/${book.id}`)}
                    className={`group text-left rounded-2xl border-2 bg-gradient-to-br ${COVER_GRADIENTS[book.coverTheme]} p-5 flex flex-col justify-between min-h-[290px] relative overflow-hidden shadow-[6px_6px_0px_0px_#0f172a] hover:-translate-y-1 transition`}
                  >
                    {/* Realistic book spine accent */}
                    <div className="absolute left-0 top-0 bottom-0 w-3 bg-white/15 border-r border-white/20" />
                    <div className="pl-2 space-y-2.5">
                      <span className="inline-block text-[10px] font-mono-code font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-yellow-300 text-slate-950">
                        {book.badge}
                      </span>
                      <h3 className="text-lg font-extrabold font-serif-book leading-snug group-hover:text-yellow-200 transition">
                        {book.title}
                      </h3>
                      {showHi && (
                        <p className="text-xs font-bold text-amber-300">{book.titleHi}</p>
                      )}
                      <p className="text-xs text-slate-200/90 line-clamp-3 leading-relaxed">
                        {book.subtitle}
                      </p>
                    </div>

                    <div className="pl-2 pt-4 mt-4 border-t border-white/15 flex items-center justify-between text-[11px] font-mono-code">
                      <span>{book.edition}</span>
                      <span className="font-extrabold text-yellow-300">
                        {bm && bm.chapterIdx >= 0 ? `Resume Ch. ${bm.chapterIdx + 1} →` : `~${book.estimatedPages}p · Open →`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Search + Category Filter Shelf for ALL 119+ Courses & Tracks */}
          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold font-serif-book">
                  All Subject & Course E-Books ({filteredBooks.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Dedicated handbook editions for HTML, CSS, JavaScript, Frontend, Backend, AI, Python, Cloud & all courses.
                </p>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search HTML, CSS, Backend, AI..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {(
                [
                  { id: 'all', label: 'All Books' },
                  { id: 'omnibus', label: '300-400p Omnibus' },
                  { id: 'frontend', label: 'HTML, CSS & Frontend' },
                  { id: 'backend', label: 'Backend, APIs & SQL' },
                  { id: 'ai', label: 'AI & Agents' },
                  { id: 'cloud', label: 'Cloud, DevOps & Security' },
                  { id: 'courses', label: 'Courses' },
                  { id: 'languages', label: 'Languages & Mobile' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setCategory(tab.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    category === tab.id
                      ? 'bg-slate-900 text-yellow-300 border-slate-900'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBooks.map((book) => {
                const bm = bookmarks[book.id];
                return (
                  <button
                    key={book.id}
                    onClick={() => navigate(`/ebooks/${book.id}`)}
                    className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex gap-4 hover:border-slate-900 dark:hover:border-yellow-300 transition shadow-xs"
                  >
                    {/* Compact Hardcover Thumbnail */}
                    <div
                      className={`w-20 shrink-0 rounded-xl bg-gradient-to-b ${COVER_GRADIENTS[book.coverTheme]} p-2.5 flex flex-col justify-between border border-slate-900/20 relative overflow-hidden`}
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-white/20" />
                      <span className="pl-1 text-[8px] font-mono-code uppercase text-yellow-300 font-bold">
                        {book.kind === 'omnibus' ? 'OMNIBUS' : book.kind === 'course' ? 'COURSE' : 'BOOK'}
                      </span>
                      <div className="pl-1 font-serif-book font-extrabold text-[11px] leading-tight line-clamp-3">
                        {book.title}
                      </div>
                      <span className="pl-1 text-[9px] font-mono-code text-slate-300">~{book.estimatedPages}p</span>
                    </div>

                    <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <span className="text-[10px] font-mono-code uppercase font-bold text-blue-600 dark:text-yellow-300">
                          {book.badge}
                        </span>
                        <h3 className="font-extrabold text-sm leading-snug mt-0.5 line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {book.subtitle}
                        </p>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold">
                        <span className="text-slate-500 font-mono-code">
                          {book.estimatedChapters} ch · ~{book.estimatedPages} pages
                        </span>
                        <span className="text-blue-600 dark:text-yellow-300">
                          {bm && bm.chapterIdx >= 0 ? `Ch. ${bm.chapterIdx + 1}` : 'Read →'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ================= VIEW B: LUXURY PROFESSIONAL BOOK READER =================
  const pageBg =
    paperTheme === 'paper'
      ? 'bg-[#faf6ee] text-stone-900'
      : paperTheme === 'white'
      ? 'bg-white text-slate-900'
      : 'bg-[#0b1120] text-slate-100';

  const cardSurface =
    paperTheme === 'paper'
      ? 'bg-[#fffdf8] border-stone-300/90 text-stone-900'
      : paperTheme === 'white'
      ? 'bg-white border-slate-200 text-slate-900'
      : 'bg-slate-900 border-slate-800 text-slate-100';

  const hindiBlockCls =
    paperTheme === 'night'
      ? 'bg-amber-950/35 border-l-4 border-amber-400 text-amber-100 rounded-r-xl p-4'
      : 'bg-amber-100/55 border-l-4 border-amber-700 text-stone-900 rounded-r-xl p-4';

  const hindiHeadingCls = paperTheme === 'night' ? 'text-amber-300' : 'text-amber-900';

  const fontClass =
    fontSize === 'sm' ? 'text-sm leading-relaxed' : fontSize === 'lg' ? 'text-lg leading-loose' : 'text-base leading-relaxed';

  const audioEn = activeChapter
    ? `${activeChapter.title}. ${activeChapter.introEn}. How it works: ${activeChapter.howItWorksEn}`
    : assembled
    ? `${assembled.meta.title}. ${assembled.meta.subtitle}`
    : '';
  const audioHi = activeChapter
    ? `${activeChapter.titleHi}. ${activeChapter.introHi}. ${activeChapter.howItWorksHi}`
    : assembled
    ? `${assembled.meta.titleHi}.`
    : '';

  return (
    <div className={`min-h-screen ${pageBg} pb-16`}>
      {/* Sticky Reader Toolbar */}
      <div className="no-print sticky top-0 z-30 bg-[#0b1120]/95 backdrop-blur border-b border-slate-800 text-white px-3 sm:px-5 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/ebooks"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Shelf
            </Link>
            <button
              onClick={() => setTocOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-bold shrink-0 lg:hidden"
            >
              <List className="h-3.5 w-3.5 text-yellow-300" /> Chapters
            </button>
            <div className="min-w-0 hidden sm:block">
              <div className="text-xs font-extrabold truncate max-w-xs md:max-w-md">{selectedEntry.title}</div>
              <div className="text-[10px] font-mono-code text-slate-400">
                {assembled ? `${assembled.chapters.length} chapters · ~${assembled.totalPages} pages` : 'Preparing manuscript...'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Paper / White / Night toggle */}
            <div className="inline-flex rounded-lg bg-slate-800 p-0.5 text-[11px] font-bold">
              {(
                [
                  { id: 'paper', label: 'Paper' },
                  { id: 'white', label: 'White' },
                  { id: 'night', label: 'Night' },
                ] as const
              ).map((th) => (
                <button
                  key={th.id}
                  onClick={() => setPaperTheme(th.id)}
                  className={`px-2 py-1 rounded ${paperTheme === th.id ? 'bg-yellow-300 text-slate-950' : 'text-slate-300'}`}
                >
                  {th.label}
                </button>
              ))}
            </div>

            {/* Font size */}
            <div className="hidden sm:inline-flex items-center rounded-lg bg-slate-800 p-0.5 text-[11px] font-bold">
              <Type className="h-3 w-3 mx-1.5 text-slate-400" />
              {(['sm', 'md', 'lg'] as const).map((fs) => (
                <button
                  key={fs}
                  onClick={() => setFontSize(fs)}
                  className={`px-2 py-1 uppercase rounded ${fontSize === fs ? 'bg-slate-600 text-white' : 'text-slate-400'}`}
                >
                  {fs}
                </button>
              ))}
            </div>

            <LangSwitcher compact />

            {assembled && (
              <>
                <AudioReaderControl textEn={audioEn} textHi={audioHi} />
                <button
                  onClick={() => handleExportHtmlBook(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-3 py-1.5 text-xs font-extrabold"
                  title="Open formatted full print view to Save as PDF"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Save PDF ({assembled.totalPages}p)</span>
                </button>
                <button
                  onClick={() => handleExportHtmlBook(false)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1.5 text-xs font-bold"
                  title="Download Complete Offline E-Book (.html)"
                >
                  <Download className="h-3.5 w-3.5" /> <span className="hidden md:inline">.html</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Loading Screen */}
      {loadingBook || !assembled ? (
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <BookOpen className="h-10 w-10 text-blue-600 mx-auto animate-pulse" />
          <h2 className="text-xl font-extrabold font-serif-book">Typesetting Your E-Book...</h2>
          <p className="text-xs text-slate-500">
            Assembling bilingual chapters, code examples, cheatsheets, and interview review sets ({loadProgress.done}/{loadProgress.total} packs loaded).
          </p>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden max-w-sm mx-auto">
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${Math.round((loadProgress.done / Math.max(1, loadProgress.total)) * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Desktop Book Chapter Outline Rail */}
          <aside className="no-print hidden lg:block lg:col-span-4 xl:col-span-3">
            <div className={`sticky top-16 rounded-2xl border p-4 space-y-3 ${cardSurface}`}>
              <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider opacity-70">
                <span>Book Contents ({assembled.chapters.length})</span>
                <span>~{assembled.totalPages}p</span>
              </div>

              <input
                value={tocSearch}
                onChange={(e) => setTocSearch(e.target.value)}
                placeholder="Jump to chapter..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-1.5 text-xs"
              />

              <button
                onClick={() => selectChapter(-1)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  chapterIdx === -1
                    ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-yellow-300'
                    : 'border-transparent hover:bg-slate-500/10'
                }`}
              >
                Cover, Preface & Table of Contents
              </button>

              <div className="max-h-[65vh] overflow-y-auto space-y-1 pr-1">
                {filteredTocChapters.map((ch) => {
                  const active = chapterIdx === ch.index - 1;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => selectChapter(ch.index - 1)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-start justify-between gap-2 transition ${
                        active
                          ? 'bg-slate-900 text-yellow-300 font-bold'
                          : 'hover:bg-slate-500/10 opacity-90'
                      }`}
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-mono-code mr-1.5 opacity-70">
                          {String(ch.index).padStart(2, '0')}.
                        </span>
                        {showEn ? ch.title : ch.titleHi}
                      </span>
                      <span className="font-mono-code text-[10px] shrink-0 opacity-70">p.{ch.startPage}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Mobile Slide-Over TOC Drawer */}
          {tocOpen && (
            <div
              className="lg:hidden fixed inset-0 z-50 bg-slate-950/75 flex"
              onClick={() => setTocOpen(false)}
            >
              <div
                className={`w-80 max-w-[90vw] h-full p-4 flex flex-col gap-3 overflow-y-auto ${cardSurface}`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span className="font-extrabold text-sm">Chapters ({assembled.chapters.length})</span>
                  <button onClick={() => setTocOpen(false)} className="p-1.5 rounded-lg">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <input
                  value={tocSearch}
                  onChange={(e) => setTocSearch(e.target.value)}
                  placeholder="Find chapter..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-xs"
                />
                <button
                  onClick={() => selectChapter(-1)}
                  className="text-left px-3 py-2 rounded-lg text-xs font-bold bg-blue-600/10 text-blue-600 dark:text-yellow-300"
                >
                  Cover & Table of Contents
                </button>
                <div className="space-y-1 flex-1 overflow-y-auto">
                  {filteredTocChapters.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => selectChapter(ch.index - 1)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex justify-between gap-2 ${
                        chapterIdx === ch.index - 1 ? 'bg-slate-900 text-yellow-300 font-bold' : ''
                      }`}
                    >
                      <span className="truncate">
                        {String(ch.index).padStart(2, '0')}. {showEn ? ch.title : ch.titleHi}
                      </span>
                      <span className="font-mono-code text-[10px] shrink-0">p.{ch.startPage}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Main Book Sheet Area */}
          <main className="lg:col-span-8 xl:col-span-9">
            {chapterIdx === -1 ? (
              /* COVER + PREFACE + COMPLETE TABLE OF CONTENTS */
              <div className="space-y-8 max-w-4xl mx-auto">
                {/* Hardcover Front Cover */}
                <div
                  className={`rounded-3xl border-2 bg-gradient-to-br ${COVER_GRADIENTS[assembled.meta.coverTheme]} p-7 sm:p-12 min-h-[420px] flex flex-col justify-between relative overflow-hidden shadow-2xl`}
                >
                  <div className="absolute left-0 top-0 bottom-0 w-4 sm:w-6 bg-white/15 border-r border-white/20" />
                  <div className="pl-3 sm:pl-4 space-y-4">
                    <div className="text-[11px] font-mono-code uppercase tracking-widest text-yellow-300 font-bold">
                      TRAILMAP PRESS · {assembled.meta.edition}
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-extrabold font-serif-book leading-tight">
                      {assembled.meta.title}
                    </h1>
                    {showHi && (
                      <p className="text-lg sm:text-xl font-bold text-amber-300">{assembled.meta.titleHi}</p>
                    )}
                    <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                      {assembled.meta.subtitle}
                    </p>
                  </div>

                  <div className="pl-3 sm:pl-4 pt-6 mt-6 border-t border-white/20 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs font-mono-code text-slate-300 space-x-3">
                      <span><strong>{assembled.chapters.length}</strong> Chapters</span>
                      <span>·</span>
                      <span><strong>~{assembled.totalPages}</strong> Print Pages</span>
                      <span>·</span>
                      <span><strong>{assembled.totalWords.toLocaleString()}</strong> Words</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => selectChapter(0)}
                        className="rounded-xl bg-yellow-300 hover:bg-yellow-200 text-slate-950 px-5 py-2.5 text-xs sm:text-sm font-extrabold"
                      >
                        Start Reading Chapter 1 →
                      </button>
                      <button
                        onClick={() => handleExportHtmlBook(true)}
                        className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Printer className="h-4 w-4" /> Save Full PDF ({assembled.totalPages}p)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Preface & How to Read */}
                <div className={`rounded-2xl border p-6 sm:p-8 space-y-3 ${cardSurface}`}>
                  <div className="text-[11px] font-mono-code font-bold uppercase tracking-wider text-blue-600 dark:text-yellow-300">
                    Edition Preface & Study Guide
                  </div>
                  <h2 className="text-2xl font-extrabold font-serif-book">How This Edition Is Structured</h2>
                  <p className="text-sm leading-relaxed opacity-90">
                    Unlike short cheat sheets, each chapter inside this volume combines deep conceptual explanations, internal system mechanics, practical step-by-step usage, annotated code listings, real-world production pitfalls, quick-reference tables, and interview review questions—in both English and हिंदी.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="rounded-xl border border-current/15 p-3">
                      <div className="font-extrabold">Parts Included</div>
                      <div className="opacity-75 mt-0.5">{assembled.parts.length} organized curriculum parts</div>
                    </div>
                    <div className="rounded-xl border border-current/15 p-3">
                      <div className="font-extrabold">Offline & PDF Ready</div>
                      <div className="opacity-75 mt-0.5">Export complete {assembled.totalPages}-page book anytime</div>
                    </div>
                    <div className="rounded-xl border border-current/15 p-3">
                      <div className="font-extrabold">Interactive Code Labs</div>
                      <div className="opacity-75 mt-0.5">Launch chapter snippets directly in Playground</div>
                    </div>
                  </div>
                </div>

                {/* Complete Interactive Table of Contents */}
                <div className={`rounded-2xl border p-6 sm:p-8 space-y-4 ${cardSurface}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-3">
                    <h2 className="text-xl font-extrabold font-serif-book">
                      Table of Contents ({assembled.chapters.length} Chapters)
                    </h2>
                    <span className="text-xs font-mono-code opacity-70">Pages 1 – {assembled.totalPages}</span>
                  </div>

                  <div className="divide-y divide-current/10">
                    {assembled.chapters.slice(0, 80).map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => selectChapter(ch.index - 1)}
                        className="w-full py-2.5 flex items-baseline justify-between gap-3 text-left text-xs sm:text-sm hover:text-blue-600 dark:hover:text-yellow-300 transition"
                      >
                        <span className="min-w-0 truncate">
                          <span className="font-mono-code font-bold mr-2 opacity-65">
                            Ch. {String(ch.index).padStart(2, '0')}
                          </span>
                          <span className="font-semibold">{showEn ? ch.title : ch.titleHi}</span>
                          <span className="text-[11px] opacity-60 ml-2">({ch.sourceTrack})</span>
                        </span>
                        <span className="font-mono-code text-xs shrink-0 opacity-75">p. {ch.startPage}</span>
                      </button>
                    ))}
                  </div>
                  {assembled.chapters.length > 80 && (
                    <p className="text-xs opacity-70 pt-2">
                      Showing first 80 chapters here — use the Chapter Search / Outline sidebar to jump directly to any of all {assembled.chapters.length} chapters.
                    </p>
                  )}
                </div>
              </div>
            ) : activeChapter ? (
              /* ACTIVE BOOK CHAPTER SHEET */
              <article className={`max-w-4xl mx-auto rounded-3xl border shadow-xl p-5 sm:p-10 md:p-12 space-y-7 ${cardSurface}`}>
                {/* Book Running Page Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-current/15 text-[11px] font-mono-code uppercase tracking-wider opacity-70">
                  <span>{assembled.meta.title}</span>
                  <span>
                    {activeChapter.partTitle} · Page {activeChapter.startPage}–{activeChapter.startPage + activeChapter.pageSpan - 1} of {assembled.totalPages}
                  </span>
                </div>

                {/* Chapter Title Block */}
                <header className="space-y-2">
                  <div className={`text-xs font-mono-code font-extrabold uppercase tracking-widest ${paperTheme === 'night' ? 'text-yellow-300' : 'text-blue-700'}`}>
                    Chapter {String(activeChapter.index).padStart(2, '0')} · {activeChapter.sourceTrack} · {activeChapter.difficulty}
                  </div>
                  {showEn && (
                    <h1 className="text-2xl sm:text-4xl font-extrabold font-serif-book leading-tight">
                      {activeChapter.title}
                    </h1>
                  )}
                  {showHi && (
                    <p className={`text-lg sm:text-xl font-bold ${hindiHeadingCls}`}>
                      {activeChapter.titleHi}
                    </p>
                  )}
                </header>

                {/* Section 1: Detailed Introduction with Book Drop-Cap */}
                <section className="space-y-4">
                  {showEn && <BookProse text={activeChapter.introEn} theme={paperTheme} dropCap fontClass={fontClass} />}
                  {showHi && (
                    <div className={hindiBlockCls}>
                      <div className={`text-[10px] font-sans font-extrabold uppercase tracking-wider mb-1.5 ${hindiHeadingCls}`}>
                        हिंदी परिचय
                      </div>
                      <BookProse text={activeChapter.introHi} theme={paperTheme} fontClass={fontClass} />
                    </div>
                  )}
                </section>

                {/* Section 2: Core Mechanics */}
                <section className="space-y-4 pt-2">
                  <h2 className="text-lg sm:text-xl font-extrabold border-l-4 border-yellow-400 pl-3 font-sans">
                    Core Architecture & Mechanics / यह कैसे काम करता है
                  </h2>
                  {showEn && <BookProse text={activeChapter.howItWorksEn} theme={paperTheme} fontClass={fontClass} />}
                  {showHi && (
                    <div className={hindiBlockCls}>
                      <BookProse text={activeChapter.howItWorksHi} theme={paperTheme} fontClass={fontClass} />
                    </div>
                  )}
                </section>

                {/* Section 3: Step-by-Step Guide */}
                <section className={`space-y-3 ${fontClass}`}>
                  <h2 className="text-lg sm:text-xl font-extrabold border-l-4 border-blue-500 pl-3 font-sans">
                    Practical Step-by-Step Playbook
                  </h2>
                  {showEn && (
                    <ol className="list-decimal list-inside space-y-2 font-serif-book">
                      {activeChapter.stepsEn.map((s, i) => (
                        <li key={i}>{renderBookInline(s, paperTheme)}</li>
                      ))}
                    </ol>
                  )}
                  {showHi && (
                    <div className={hindiBlockCls}>
                      <ol className="list-decimal list-inside space-y-2 font-serif-book">
                        {activeChapter.stepsHi.map((s, i) => (
                          <li key={i}>{renderBookInline(s, paperTheme)}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </section>

                {/* Section 4: Code Listing with Playground Launcher */}
                {activeChapter.code && (
                  <section className="space-y-2">
                    <div className="rounded-2xl border-2 border-slate-900 bg-slate-950 text-slate-100 overflow-hidden">
                      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono-code font-bold text-yellow-300">
                          Listing {activeChapter.index}.1 — {showEn ? activeChapter.codeTitleEn : activeChapter.codeTitleHi}
                        </span>
                        <div className="flex items-center gap-3">
                          <Link
                            to="/playground"
                            onClick={() =>
                              savePlaygroundDraft({
                                title: `${activeChapter.title}`,
                                roadmapSlug: assembled.meta.roadmapSlugs[0],
                                mode: inferPlaygroundMode(activeChapter.codeLang, activeChapter.code),
                                code: activeChapter.code || '',
                              })
                            }
                            className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-bold"
                          >
                            <Play className="h-3.5 w-3.5" /> Run in Playground
                          </Link>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(activeChapter.code || '');
                              pushToast({ title: 'Listing copied!' });
                            }}
                            className="inline-flex items-center gap-1 text-yellow-300 font-bold"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </button>
                        </div>
                      </div>
                      <pre className="p-4 text-xs sm:text-sm font-mono-code overflow-x-auto leading-relaxed">
                        <code>{activeChapter.code}</code>
                      </pre>
                    </div>
                    {activeChapter.codeExplanationEn && (
                      <p className="text-xs opacity-80 italic">
                        {showEn ? activeChapter.codeExplanationEn : activeChapter.codeExplanationHi}
                      </p>
                    )}
                  </section>
                )}

                {/* Section 5: Use Cases & Pitfalls */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="rounded-xl border border-emerald-600/30 bg-emerald-500/10 p-4 space-y-2">
                    <div className={`font-extrabold uppercase text-xs ${paperTheme === 'night' ? 'text-emerald-300' : 'text-emerald-800'}`}>
                      Real-World Use Cases
                    </div>
                    <ul className="list-disc list-inside space-y-1">
                      {(showEn ? activeChapter.useCasesEn : activeChapter.useCasesHi).map((u, i) => (
                        <li key={i}>{renderBookInline(u, paperTheme)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-rose-600/30 bg-rose-500/10 p-4 space-y-2">
                    <div className={`font-extrabold uppercase text-xs ${paperTheme === 'night' ? 'text-rose-300' : 'text-rose-800'}`}>
                      Pitfalls to Avoid
                    </div>
                    <ul className="list-disc list-inside space-y-1">
                      {(showEn ? activeChapter.pitfallsEn : activeChapter.pitfallsHi).map((p, i) => (
                        <li key={i}>{renderBookInline(p, paperTheme)}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Section 6: Cheatsheet Reference Table */}
                {activeChapter.cheatsheet.length > 0 && (
                  <section className="overflow-x-auto rounded-xl border border-current/20">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-500/10 font-bold">
                        <tr>
                          <th className="px-4 py-2.5">Command / Term</th>
                          <th className="px-4 py-2.5">Explanation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-current/10">
                        {activeChapter.cheatsheet.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="px-4 py-2.5 font-mono-code font-bold">{row.commandOrConcept}</td>
                            <td className="px-4 py-2.5">
                              {showEn && <div>{renderBookInline(row.meaningEn, paperTheme)}</div>}
                              {showHi && <div className={`text-xs mt-0.5 ${hindiHeadingCls}`}>{renderBookInline(row.meaningHi, paperTheme)}</div>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}

                {/* Section 7: Hands-On Exercise + Interview Questions */}
                <section className={`rounded-2xl border-2 p-5 space-y-2 text-xs sm:text-sm ${paperTheme === 'night' ? 'border-yellow-300/60 bg-amber-400/15' : 'border-stone-900 bg-amber-100/70'}`}>
                  <div className="font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <FileText className={`h-4 w-4 ${paperTheme === 'night' ? 'text-yellow-300' : 'text-blue-700'}`} /> End-of-Chapter Lab Exercise
                  </div>
                  {showEn && <p className="font-medium">{renderBookInline(activeChapter.challengeEn, paperTheme)}</p>}
                  {showHi && <p className={hindiHeadingCls}>{renderBookInline(activeChapter.challengeHi, paperTheme)}</p>}
                </section>

                {activeChapter.qa.length > 0 && (
                  <section className="space-y-2.5">
                    <h3 className="font-extrabold text-sm uppercase tracking-wider opacity-80">
                      Chapter Review & Interview Questions
                    </h3>
                    {activeChapter.qa.map((item, qi) => {
                      const open = openQaIdx === qi;
                      return (
                        <div key={qi} className="rounded-xl border border-current/20 overflow-hidden text-xs sm:text-sm">
                          <button
                            onClick={() => setOpenQaIdx(open ? null : qi)}
                            className="w-full p-3.5 text-left font-bold flex items-center justify-between gap-2"
                          >
                            <span>Q{qi + 1}: {showEn ? item.qEn : item.qHi}</span>
                            <span className="text-xs opacity-60 shrink-0">{open ? 'Hide' : 'Show'}</span>
                          </button>
                          {open && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-current/10 space-y-1 opacity-95">
                              {showEn && <p>{renderBookInline(item.aEn, paperTheme)}</p>}
                              {showHi && <p className={hindiHeadingCls}>{renderBookInline(item.aHi, paperTheme)}</p>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                )}

                {/* Bottom Book Footer & Mobile-Friendly Chapter Pager */}
                <footer className="pt-6 border-t border-current/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    onClick={() => {
                      if (!completedChapters[activeChapter.id]) {
                        setCompletedChapters((p) => ({ ...p, [activeChapter.id]: true }));
                        const xp = logPomodoro(10, `E-Book Ch.${activeChapter.index}: ${activeChapter.title}`);
                        pushToast({ title: `Chapter finished! +${xp} XP`, tone: 'xp' });
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      completedChapters[activeChapter.id]
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-900 text-yellow-300 hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {completedChapters[activeChapter.id] ? 'Chapter Completed' : 'Mark Chapter Read (+15 XP)'}
                  </button>

                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <button
                      disabled={chapterIdx <= 0}
                      onClick={() => selectChapter(chapterIdx - 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-current/25 px-4 py-2.5 text-xs font-bold disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev Ch.
                    </button>
                    <span className="text-xs font-mono-code opacity-70 px-1">
                      p. {activeChapter.startPage} / {assembled.totalPages}
                    </span>
                    <button
                      disabled={chapterIdx >= assembled.chapters.length - 1}
                      onClick={() => selectChapter(chapterIdx + 1)}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 text-xs font-extrabold disabled:opacity-40"
                    >
                      Next Ch. <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </footer>
              </article>
            ) : null}
          </main>
        </div>
      )}
    </div>
  );
}
