import { Link } from 'react-router-dom';
import { Compass, Users, Rocket, Video, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCatalog } from '../store/useCatalogStore';

export function GetStartedPage() {
  const picks = [
    {
      title: 'I want to build websites & UIs',
      slug: 'frontend',
      desc: 'Start with Internet basics, HTML, CSS, JavaScript, and React.',
    },
    {
      title: 'I enjoy APIs, databases & servers',
      slug: 'backend',
      desc: 'Master Node/Python/Go, PostgreSQL, Redis caching, and auth.',
    },
    {
      title: 'I want to build full products end-to-end',
      slug: 'fullstack',
      desc: 'Connect React frontends with APIs, DB migrations, and CI/CD.',
    },
    {
      title: 'I like cloud, Linux & automation',
      slug: 'devops',
      desc: 'Learn Docker, Kubernetes, Terraform, AWS, and observability.',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Compass className="h-10 w-10 text-yellow-500 mx-auto" />
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">Where should you start?</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Pick the path closest to what excites you—every roadmap includes a Beginner Friendly filter so you never feel buried.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {picks.map((p) => (
            <Link
              key={p.slug}
              to={`/r/${p.slug}`}
              className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 hover:-translate-y-0.5 transition shadow-[4px_4px_0px_0px_#0f172a] dark:shadow-none flex flex-col justify-between"
            >
              <div>
                <h2 className="text-xl font-extrabold font-casual">{p.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">{p.desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-yellow-300">
                Open {p.slug} Trail <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeamsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="rounded-2xl border-2 border-slate-900 bg-hero-grid text-white p-8 space-y-4">
          <Users className="h-9 w-9 text-yellow-300" />
          <h1 className="text-3xl sm:text-4xl font-extrabold font-casual">TrailMap for Engineering Teams</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
            Align onboarding expectations, customize role tracks in the Admin Studio, and share interactive team standards—without per-seat SaaS bloat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            ['Custom Internal Trails', 'Add your company stack, internal best practices, and onboarding checklists right from Admin.'],
            ['Shared Standards', 'Point junior engineers to visual Code Review, API Security, and Git Workflow diagrams.'],
            ['Zero Vendor Lock-in', 'Export and version-control your entire curriculum JSON directly inside your GitHub repo.'],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h2 className="font-bold text-base">{t}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ChangelogPage() {
  const { catalog } = useCatalog();
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-extrabold font-casual flex items-center gap-2.5">
          <Rocket className="h-7 w-7 text-blue-600" /> Changelog
        </h1>
        <div className="space-y-4">
          {catalog.changelog.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs mb-1">
                  <span className="font-mono-code text-slate-500">{item.date}</span>
                  <span className="px-2 py-0.5 rounded bg-yellow-200 text-slate-900 font-bold">{item.tag}</span>
                </div>
                <h2 className="font-extrabold text-base">{item.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{item.summary}</p>
              </div>
              {item.link && (
                <Link to={item.link} className="text-xs font-bold text-blue-600 shrink-0 hover:underline">
                  Explore →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PublicVideosPage() {
  const { catalog } = useCatalog();
  const published = catalog.videoSlots.filter(
    (v) => v.status === 'published' && Boolean(v.publishedUrl?.trim())
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold font-casual flex items-center gap-2.5">
            <Video className="h-7 w-7 text-blue-600" /> Walkthrough Videos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Original deep-dive walkthroughs published from the creator studio.
          </p>
        </div>

        {published.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No public videos have been published yet—explore our interactive roadmaps, guides, and quizzes right away!
            </p>
            <Link to="/roadmaps" className="inline-block rounded-xl bg-slate-900 text-yellow-300 px-5 py-2 text-xs font-bold">
              Browse Roadmaps
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {published.map((vid) => {
              const url = vid.publishedUrl || '';
              const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
              const embedUrl = isYoutube
                ? url.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')
                : url.startsWith('http')
                ? url
                : `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}`;
              return (
                <div key={vid.id} className="rounded-2xl border-2 border-slate-900 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
                  {isYoutube ? (
                    <iframe src={embedUrl} title={vid.title} className="w-full aspect-video" allowFullScreen />
                  ) : (
                    <video src={embedUrl} controls className="w-full aspect-video bg-black" />
                  )}
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase text-blue-600">{vid.roadmapSlug}</span>
                    <h2 className="font-extrabold text-base mt-1">{vid.title}</h2>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
