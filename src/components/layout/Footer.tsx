import { Link } from 'react-router-dom';
import { Github, SlidersHorizontal, ExternalLink, Compass } from 'lucide-react';
import { useCatalog } from '../../store/useCatalogStore';

export function Footer() {
  const { catalog } = useCatalog();
  const footerCustomPages = catalog.customPages.filter((p) => p.published && p.showInFooter);

  return (
    <footer className="bg-[#0b1120] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800/90">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-yellow-300 text-slate-950 font-casual font-bold text-lg flex items-center justify-center">
                t.
              </div>
              <span className="text-lg font-extrabold text-white">{catalog.settings.brandName}</span>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full bg-slate-800 text-yellow-300">
                Open & Casual
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {catalog.settings.tagline} Track topics, take timed quizzes, run Pomodoro sprints,
              compare career tracks, and manage everything cleanly from the built-in Admin Studio.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={catalog.settings.githubRepoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-bold text-white transition"
              >
                <Github className="h-4 w-4" />
                Public GitHub Repository
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-bold text-white transition"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Open Admin Portal
              </Link>
              <Link
                to="/get-started"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 hover:border-yellow-300 px-3.5 py-2 text-xs font-semibold text-slate-200 transition"
              >
                <Compass className="h-4 w-4 text-yellow-300" />
                Start Here
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/roadmaps" className="hover:text-yellow-300 transition">All Roadmaps</Link></li>
              <li><Link to="/best-practices" className="hover:text-yellow-300 transition">Best Practices</Link></li>
              <li><Link to="/projects" className="hover:text-yellow-300 transition">Project Ideas</Link></li>
              <li><Link to="/guides" className="hover:text-yellow-300 transition">Developer Guides</Link></li>
              <li><Link to="/questions" className="hover:text-yellow-300 transition">Questions & Quiz Arena</Link></li>
              <li><Link to="/compare" className="hover:text-yellow-300 transition">Roadmap Comparator</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Platform & Public Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/roadmaps?g=AI+%26+Agents" className="hover:text-yellow-300 transition">AI, Codex & Agents</Link></li>
              <li><Link to="/profile" className="hover:text-yellow-300 transition">Learning Passport & XP</Link></li>
              <li><Link to="/newsletters" className="hover:text-yellow-300 transition">Newsletters</Link></li>
              <li><Link to="/teams" className="hover:text-yellow-300 transition">TrailMap for Teams</Link></li>
              <li><Link to="/about" className="hover:text-yellow-300 transition">About & FAQs</Link></li>
              <li><Link to="/advertise" className="hover:text-yellow-300 transition">Advertise</Link></li>
              <li><Link to="/changelog" className="hover:text-yellow-300 transition">Changelog</Link></li>
              <li><Link to="/admin" className="text-blue-400 hover:text-blue-300 font-semibold transition">Admin Studio & Scripts</Link></li>
              {footerCustomPages.map((cp) => (
                <li key={cp.slug}>
                  <Link to={`/page/${cp.slug}`} className="hover:text-yellow-300 transition">
                    {cp.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span>© {new Date().getFullYear()} {catalog.settings.brandName}</span>
            <span>·</span>
            <Link to="/terms" className="hover:text-slate-300">Terms</Link>
            <Link to="/privacy" className="hover:text-slate-300">Privacy</Link>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://coderanand936941.github.io/trailmap/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300"
            >
              Main Live Link
            </a>
            <a
              href="https://coderanand936941.github.io/trailmap/admin/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300"
            >
              Admin Live Link
            </a>
            <a
              href={catalog.settings.githubRepoUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-300"
            >
              GitHub Source
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
