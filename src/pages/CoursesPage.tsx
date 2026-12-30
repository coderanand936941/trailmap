import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  GraduationCap,
  PlayCircle,
  CheckCircle2,
  Circle,
  Search,
  BookOpen,
  Clock,
  Award,
  ChevronDown,
  Copy,
  ArrowRight,
} from 'lucide-react';
import { COURSES_AND_PACKS } from '../data/coursesData';
import { useCatalog } from '../store/useCatalogStore';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { useBilingualCourses } from '../utils/useKnowledgePack';
import { LangSwitcher } from '../components/common/LangSwitcher';
import { YouTubeEmbedCard } from '../components/common/YouTubeEmbedCard';
import { renderFormattedText, showEn, showHi } from '../utils/topicMarkdown';

export function CoursesPage() {
  const { slug, chapterSlug, lessonSlug } = useParams<{
    slug?: string;
    chapterSlug?: string;
    lessonSlug?: string;
  }>();
  const { catalog } = useCatalog();
  const { learner, toggleCourseLesson } = useLearner();
  const { pushToast } = useToast();
  const bilingualCourses = useBilingualCourses();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'video-course' | 'lesson-pack'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'most-lessons' | 'shortest'>('featured');
  const [openChapterSlug, setOpenChapterSlug] = useState<string | null>(null);
  const lang = learner.preferredLang || 'both';

  // DIRECTORY FILTER (declared above early returns to satisfy Rules of Hooks)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COURSES_AND_PACKS.filter((c) => {
      const okType = typeFilter === 'all' || c.type === typeFilter;
      const okQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return okType && okQ;
    });
    if (sortBy === 'most-lessons') {
      return [...list].sort(
        (a, b) =>
          b.chapters.reduce((s, ch) => s + ch.lessons.length, 0) -
          a.chapters.reduce((s, ch) => s + ch.lessons.length, 0)
      );
    }
    if (sortBy === 'shortest') {
      return [...list].sort((a, b) => a.durationLabel.localeCompare(b.durationLabel));
    }
    return list;
  }, [query, typeFilter, sortBy]);

  // COURSE / LESSON PLAYER VIEW
  if (slug) {
    const course = COURSES_AND_PACKS.find((c) => c.slug === slug);
    if (!course) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
          <h1 className="text-2xl font-extrabold">Course or Pack Not Found</h1>
          <Link to="/packs" className="text-sm font-bold text-blue-600 underline">
            ← Back to Courses
          </Link>
        </div>
      );
    }

    const allLessons = course.chapters.flatMap((ch) =>
      ch.lessons.map((ls) => ({ chapter: ch, lesson: ls }))
    );
    const activeEntry =
      allLessons.find(
        (x) => x.chapter.slug === chapterSlug && x.lesson.slug === lessonSlug
      ) || allLessons[0];

    const doneSlugs = learner.courseProgress?.[course.slug] ?? [];
    const totalCount = allLessons.length;
    const pct = totalCount ? Math.round((doneSlugs.length / totalCount) * 100) : 0;

    const currentIdx = allLessons.findIndex(
      (x) =>
        x.chapter.slug === activeEntry?.chapter.slug &&
        x.lesson.slug === activeEntry?.lesson.slug
    );
    const nextEntry = currentIdx >= 0 && currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;

    const linkedVideo = activeEntry?.lesson.videoSlotId
      ? catalog.videoSlots.find((v) => v.id === activeEntry.lesson.videoSlotId)
      : undefined;
    const isVideoPublished =
      linkedVideo?.status === 'published' && Boolean(linkedVideo.publishedUrl?.trim());
    const videoUrl = linkedVideo?.publishedUrl || '';
    const isYoutube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');
    const embedUrl = isYoutube
      ? videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
      : videoUrl.startsWith('http')
      ? videoUrl
      : `${import.meta.env.BASE_URL}${videoUrl.replace(/^\/+/, '')}`;

    const cBi = bilingualCourses?.[course.slug];
    const lBi = activeEntry ? cBi?.lessons?.[activeEntry.lesson.slug] : undefined;

    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Breadcrumb + Language Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
              <Link to="/packs" className="hover:text-slate-900 dark:hover:text-yellow-300">
                Courses
              </Link>
              <span>›</span>
              <Link
                to={course.type === 'video-course' ? `/courses/${course.slug}` : `/packs/${course.slug}`}
                className="hover:text-slate-900 dark:hover:text-yellow-300"
              >
                {course.title}
              </Link>
              {activeEntry && (
                <>
                  <span>›</span>
                  <span className="text-slate-900 dark:text-white font-bold">
                    {activeEntry.chapter.title}
                  </span>
                </>
              )}
            </div>
            <LangSwitcher />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Chapters Sidebar */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-4 h-fit">
              <div>
                <h2 className="font-extrabold text-base">{course.title}</h2>
                <div className="flex items-center justify-between text-xs font-mono-code text-slate-500 mt-1.5">
                  <span>
                    {doneSlugs.length} / {totalCount} completed
                  </span>
                  <span className="font-bold text-emerald-600">{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1.5">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="space-y-2">
                {course.chapters.map((ch, cIdx) => {
                  const expanded =
                    openChapterSlug === null
                      ? cIdx === 0 || ch.slug === activeEntry?.chapter.slug
                      : openChapterSlug === ch.slug;
                  return (
                    <div
                      key={ch.slug}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenChapterSlug(expanded ? '' : ch.slug)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs font-extrabold"
                      >
                        <span>
                          {cIdx + 1}. {ch.title}
                        </span>
                        <ChevronDown className={`h-4 w-4 transition ${expanded ? 'rotate-180' : ''}`} />
                      </button>
                      {expanded && (
                        <div className="border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                          {ch.lessons.map((ls) => {
                            const done = doneSlugs.includes(ls.slug);
                            const isActive =
                              activeEntry?.lesson.slug === ls.slug &&
                              activeEntry?.chapter.slug === ch.slug;
                            return (
                              <Link
                                key={ls.slug}
                                to={`/courses/${course.slug}/${ch.slug}/${ls.slug}`}
                                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs transition ${
                                  isActive
                                    ? 'bg-yellow-100 dark:bg-slate-800 font-bold'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  {done ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 text-blue-600 shrink-0" />
                                  )}
                                  <span className="truncate">{ls.title}</span>
                                </span>
                                <span className="font-mono-code text-[10px] text-slate-400 shrink-0">
                                  {ls.duration}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-yellow-100/70 dark:bg-slate-800 p-3.5 text-xs space-y-2">
                <div className="font-extrabold flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-600" /> Certificate & Textbook
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  Complete all lessons in this course to earn XP and track mastery.
                </p>
                <Link
                  to={`/ebooks/course-${course.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-yellow-300 px-3 py-1.5 font-extrabold w-full justify-center"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read Course E-Book →
                </Link>
              </div>
            </aside>

            {/* Right Video / Interactive Lesson Player */}
            <div className="lg:col-span-8 space-y-6">
              {activeEntry && (
                <>
                  {/* 16:9 Stage (tall-safe on narrow mobile viewports) */}
                  <div className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 overflow-hidden bg-slate-950 text-white shadow-lg">
                    {isVideoPublished ? (
                      isYoutube ? (
                        <iframe src={embedUrl} title={activeEntry.lesson.title} className="w-full aspect-video" allowFullScreen />
                      ) : (
                        <video src={embedUrl} controls className="w-full aspect-video" />
                      )
                    ) : (
                      <div className="min-h-[260px] sm:aspect-video p-5 sm:p-10 flex flex-col justify-between gap-4 bg-hero-grid">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-yellow-300 text-slate-950">
                            Interactive Lesson Deck · {activeEntry.lesson.duration}
                          </span>
                          <span className="text-xs font-mono-code text-slate-400">
                            {course.level} · Free Access
                          </span>
                        </div>
                        <div className="space-y-3 max-w-2xl">
                          <h2 className="text-2xl sm:text-3xl font-extrabold font-casual text-white">
                            {activeEntry.lesson.title}
                          </h2>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {activeEntry.lesson.summary}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                          <span className="text-xs text-slate-400">
                            Explore bilingual study notes, code snippets, and verified tutorials below.
                          </span>
                          <button
                            onClick={() => {
                              const ok = toggleCourseLesson(course.slug, activeEntry.lesson.slug);
                              pushToast({
                                title: ok ? 'Lesson completed! +20 XP' : 'Lesson unchecked',
                                tone: ok ? 'xp' : 'info',
                              });
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 text-xs font-extrabold"
                          >
                            {doneSlugs.includes(activeEntry.lesson.slug) ? (
                              <>
                                <CheckCircle2 className="h-4 w-4" /> Completed
                              </>
                            ) : (
                              <>
                                <Circle className="h-4 w-4" /> Mark Lesson Done (+20 XP)
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Lesson Details & Key Takeaways */}
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase text-blue-600">
                          {activeEntry.chapter.title}
                        </div>
                        <h1 className="text-2xl font-extrabold font-casual mt-0.5">
                          {activeEntry.lesson.title}
                        </h1>
                      </div>

                      <button
                        onClick={() => {
                          const ok = toggleCourseLesson(course.slug, activeEntry.lesson.slug);
                          pushToast({
                            title: ok ? 'Lesson marked complete! +20 XP' : 'Removed completion mark',
                            tone: ok ? 'xp' : 'info',
                          });
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border-2 transition ${
                          doneSlugs.includes(activeEntry.lesson.slug)
                            ? 'bg-emerald-500 text-white border-emerald-700'
                            : 'bg-slate-900 text-yellow-300 border-slate-900'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {doneSlugs.includes(activeEntry.lesson.slug) ? 'Completed' : 'Mark Complete'}
                      </button>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeEntry.lesson.summary}
                    </p>

                    {lBi && (
                      <div className="space-y-5">
                        {lBi.youtubeVideos.length > 0 && (
                          <YouTubeEmbedCard
                            videos={lBi.youtubeVideos}
                            preferredLang={lang}
                            heading="Related YouTube Video Lessons (English & Hindi)"
                          />
                        )}
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                          <h3 className="font-extrabold text-sm">
                            Detailed Lesson Notes (EN / हिंदी)
                          </h3>
                          {showEn(lang) && (
                            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-2">
                              <div className="font-bold text-blue-700 dark:text-blue-300">🇬🇧 Overview & Mechanics</div>
                              {renderFormattedText(lBi.introEn)}
                              {renderFormattedText(lBi.howItWorksEn)}
                            </div>
                          )}
                          {showHi(lang) && (
                            <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/70 dark:border-amber-900/40 p-4 text-xs sm:text-sm space-y-2">
                              <div className="font-bold text-amber-800 dark:text-amber-300">🇮🇳 हिंदी सारांश व मुख्य चरण ({lBi.titleHi})</div>
                              {renderFormattedText(lBi.introHi)}
                              {renderFormattedText(lBi.howItWorksHi)}
                              <ol className="list-decimal list-inside space-y-1 pt-1">
                                {lBi.stepsHi.map((st, idx) => (
                                  <li key={idx}>{renderFormattedText(st)}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                      <h3 className="font-extrabold text-sm">Key Takeaways</h3>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {activeEntry.lesson.keyTakeaways.map((tk, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{tk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {activeEntry.lesson.codeSnippet && (
                      <div className="relative rounded-xl bg-slate-950 text-slate-100 p-4 font-mono-code text-xs overflow-x-auto">
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(activeEntry.lesson.codeSnippet || '');
                            pushToast({ title: 'Copied snippet!' });
                          }}
                          className="absolute top-3 right-3 text-yellow-300 inline-flex items-center gap-1"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </button>
                        <pre>{activeEntry.lesson.codeSnippet}</pre>
                      </div>
                    )}

                    {nextEntry && (
                      <Link
                        to={`/courses/${course.slug}/${nextEntry.chapter.slug}/${nextEntry.lesson.slug}`}
                        className="rounded-2xl bg-slate-900 text-white p-5 flex items-center justify-between gap-4 hover:bg-slate-800 transition"
                      >
                        <div>
                          <div className="text-[11px] uppercase font-bold text-yellow-300">Next Lesson</div>
                          <div className="font-extrabold text-base mt-0.5">{nextEntry.lesson.title}</div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-yellow-300 shrink-0" />
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DIRECTORY VIEW (/packs)
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-4 text-sm font-bold mb-3">
              <span className="border-b-2 border-slate-950 dark:border-yellow-300 pb-1">Courses</span>
              <Link to="/videos" className="text-slate-500 hover:text-slate-900 pb-1">
                Videos
              </Link>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-casual flex items-center gap-2.5">
              <GraduationCap className="h-8 w-8 text-blue-600" /> Courses & Lesson Packs
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Structured step-by-step courses and hands-on lesson packs with chapter tracking.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 space-y-6 text-xs">
            <div className="space-y-2">
              <h3 className="font-extrabold uppercase tracking-wider text-slate-500">Type</h3>
              {[
                { id: 'all' as const, label: `All (${COURSES_AND_PACKS.length})` },
                {
                  id: 'video-course' as const,
                  label: `Video courses (${COURSES_AND_PACKS.filter((c) => c.type === 'video-course').length})`,
                },
                {
                  id: 'lesson-pack' as const,
                  label: `Lesson packs (${COURSES_AND_PACKS.filter((c) => c.type === 'lesson-pack').length})`,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setTypeFilter(opt.id)}
                  className={`block w-full text-left px-3 py-2 rounded-lg font-semibold ${
                    typeFilter === opt.id
                      ? 'bg-slate-900 text-yellow-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="font-extrabold uppercase tracking-wider text-slate-500">Sort by</h3>
              {[
                { id: 'featured' as const, label: 'Featured' },
                { id: 'most-lessons' as const, label: 'Most lessons' },
                { id: 'shortest' as const, label: 'Shortest' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setSortBy(opt.id)}
                  className={`block w-full text-left px-3 py-2 rounded-lg font-semibold ${
                    sortBy === opt.id
                      ? 'bg-slate-900 text-yellow-300'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </aside>

          {/* Cards Grid */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((c) => {
              const totalLessons = c.chapters.reduce((a, ch) => a + ch.lessons.length, 0);
              const done = learner.courseProgress?.[c.slug]?.length ?? 0;
              return (
                <Link
                  key={c.slug}
                  to={c.type === 'video-course' ? `/courses/${c.slug}` : `/packs/${c.slug}`}
                  className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between hover:-translate-y-0.5 transition shadow-[3px_3px_0px_0px_#0f172a] dark:shadow-none"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          c.type === 'video-course'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {c.type === 'video-course' ? 'Video Course' : 'Lesson Pack'}
                      </span>
                      <span className="text-xs font-mono-code text-slate-500 inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {c.durationLabel}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold">{c.title}</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {c.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <BookOpen className="h-3.5 w-3.5" /> {totalLessons} lessons · {done} done
                    </span>
                    <span className="text-blue-600 dark:text-yellow-300">
                      {c.type === 'video-course' ? 'Watch course →' : 'Open pack →'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
