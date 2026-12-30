import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  RotateCcw,
  Copy,
  Download,
  Terminal,
  Layout,
  Sparkles,
  Code2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useLearner } from '../store/useLearnerStore';
import { useToast } from '../components/layout/ToastProvider';
import { downloadTextFile } from '../utils/exportHelpers';
import {
  PLAYGROUND_LABS,
  consumePlaygroundDraft,
  type PlaygroundLab,
} from '../utils/playgroundLabs';

interface ConsoleEntry {
  level: 'log' | 'warn' | 'error' | 'meta';
  text: string;
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
  ...args: string[]
) => (...fnArgs: unknown[]) => Promise<unknown>;

function formatArg(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val instanceof Error) return `${val.name}: ${val.message}`;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

export function PlaygroundPage() {
  const { learner, logPomodoro } = useLearner();
  const { pushToast } = useToast();

  const [activeLabId, setActiveLabId] = useState<string>(PLAYGROUND_LABS[0].id);
  const [title, setTitle] = useState<string>(PLAYGROUND_LABS[0].title);
  const [mode, setMode] = useState<'web' | 'js'>(PLAYGROUND_LABS[0].mode);
  const [code, setCode] = useState<string>(PLAYGROUND_LABS[0].code);
  const [linkedRoadmap, setLinkedRoadmap] = useState<string>(PLAYGROUND_LABS[0].roadmapSlug);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [previewSrcDoc, setPreviewSrcDoc] = useState<string>('');
  const [runCount, setRunCount] = useState(0);
  const [awardedLabs, setAwardedLabs] = useState<Record<string, boolean>>({});

  const activeLab: PlaygroundLab | undefined = useMemo(
    () => PLAYGROUND_LABS.find((l) => l.id === activeLabId),
    [activeLabId]
  );

  // Pick up any snippet launched via "Run in Playground" from TopicDrawer or TopicArticlePage
  useEffect(() => {
    const draft = consumePlaygroundDraft();
    if (draft) {
      setActiveLabId('custom-draft');
      setTitle(draft.title || 'Custom Topic Snippet');
      setMode(draft.mode);
      setCode(draft.code);
      setLinkedRoadmap(draft.roadmapSlug || 'frontend');
      setLogs([{ level: 'meta', text: 'Loaded snippet from topic guide — click Run to execute.' }]);
    }
  }, []);

  // Capture postMessage logs from sandboxed HTML/CSS/JS preview iframe
  useEffect(() => {
    const handler = (ev: MessageEvent) => {
      if (ev.data?.source === 'trailmap-playground-iframe') {
        setLogs((prev) => [
          ...prev.slice(-60),
          {
            level: (ev.data.level as ConsoleEntry['level']) || 'log',
            text: String(ev.data.text || ''),
          },
        ]);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const selectLab = (lab: PlaygroundLab) => {
    setActiveLabId(lab.id);
    setTitle(lab.title);
    setMode(lab.mode);
    setCode(lab.code);
    setLinkedRoadmap(lab.roadmapSlug);
    setLogs([]);
    setPreviewSrcDoc('');
  };

  const runCode = async () => {
    const startedAt = performance.now();
    setRunCount((c) => c + 1);

    if (mode === 'web') {
      const bridgeScript = `<script>
        (function(){
          const send = (level, args) => {
            try {
              const text = [...args].map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
              parent.postMessage({ source: 'trailmap-playground-iframe', level, text }, '*');
            } catch(_) {}
          };
          const origLog = console.log, origWarn = console.warn, origErr = console.error;
          console.log = (...a) => { origLog.apply(console, a); send('log', a); };
          console.warn = (...a) => { origWarn.apply(console, a); send('warn', a); };
          console.error = (...a) => { origErr.apply(console, a); send('error', a); };
          window.addEventListener('error', (e) => send('error', [e.message]));
        })();
      </script>`;
      const docWithBridge = code.includes('</head>')
        ? code.replace('</head>', `${bridgeScript}</head>`)
        : `${bridgeScript}${code}`;
      setLogs([{ level: 'meta', text: 'Rendered Web Preview in sandboxed iframe.' }]);
      setPreviewSrcDoc(docWithBridge);
    } else {
      const collected: ConsoleEntry[] = [];
      const sandboxConsole = {
        log: (...args: unknown[]) => collected.push({ level: 'log', text: args.map(formatArg).join(' ') }),
        warn: (...args: unknown[]) => collected.push({ level: 'warn', text: args.map(formatArg).join(' ') }),
        error: (...args: unknown[]) => collected.push({ level: 'error', text: args.map(formatArg).join(' ') }),
      };

      try {
        const fn = new AsyncFunction('console', code);
        const result = await fn(sandboxConsole);
        const elapsed = (performance.now() - startedAt).toFixed(1);
        if (result !== undefined) {
          collected.push({ level: 'meta', text: `Returned -> ${formatArg(result)}` });
        }
        collected.push({ level: 'meta', text: `Completed cleanly in ${elapsed} ms.` });
      } catch (err) {
        collected.push({
          level: 'error',
          text: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        });
      }
      setLogs(collected);
    }

    if (!awardedLabs[activeLabId]) {
      setAwardedLabs((prev) => ({ ...prev, [activeLabId]: true }));
      const xp = logPomodoro(5, `Playground: ${title}`);
      pushToast({ title: `Executed cleanly! +${xp} XP`, tone: 'xp' });
    }
  };

  // Initial render for default web lab
  useEffect(() => {
    if (mode === 'web' && !previewSrcDoc) {
      setPreviewSrcDoc(code);
    }
  }, [mode, previewSrcDoc, code]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-14">
      {/* Header */}
      <div className="bg-[#0b1120] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-code text-yellow-300 uppercase tracking-wider mb-1">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Code Sandbox · प्रैक्टिस प्लेग्राउंड
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-casual tracking-tight flex items-center gap-2.5">
              <Code2 className="h-7 w-7 text-yellow-300" />
              TrailMap Live Code Playground
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {learner.preferredLang === 'hi'
                ? 'ब्राउज़र के अंदर ही HTML/CSS/JS और सिस्टम डिज़ाइन स्निपेट्स को तुरंत रन और टेस्ट करें।'
                : 'Run HTML/CSS/JS widgets, async patterns, DSA algorithms, and API checks live inside your browser.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-900 border border-slate-700 p-1 text-xs font-bold">
              <button
                onClick={() => setMode('web')}
                className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition ${
                  mode === 'web' ? 'bg-yellow-300 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layout className="h-3.5 w-3.5" /> Web Preview
              </button>
              <button
                onClick={() => setMode('js')}
                className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition ${
                  mode === 'js' ? 'bg-yellow-300 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" /> JS Runner
              </button>
            </div>

            <button
              onClick={runCode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-4 py-2 text-xs font-extrabold transition shadow-xs"
            >
              <Play className="h-3.5 w-3.5" /> Run Code
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {/* Starter Lab Strip */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {PLAYGROUND_LABS.map((lab) => {
            const active = activeLabId === lab.id;
            return (
              <button
                key={lab.id}
                onClick={() => selectLab(lab)}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition ${
                  active
                    ? 'border-blue-600 bg-blue-50 dark:bg-slate-800 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-extrabold">{lab.title}</div>
                <div className="text-[10px] font-mono-code text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <span className="uppercase">{lab.mode}</span> · <span>{lab.roadmapLabel}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Lab Info Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <div className="font-extrabold text-sm">{title}</div>
            <div className="text-slate-500 truncate">
              {learner.preferredLang === 'hi' && activeLab
                ? activeLab.titleHi
                : activeLab?.description || 'Custom snippet loaded from study guide.'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {linkedRoadmap && (
              <Link
                to={`/r/${linkedRoadmap}`}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 font-bold hover:text-blue-600"
              >
                Open Trail <ArrowRight className="h-3 w-3" />
              </Link>
            )}
            <button
              onClick={() => {
                if (activeLab) setCode(activeLab.code);
              }}
              disabled={!activeLab}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-bold disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(code);
                pushToast({ title: 'Snippet copied to clipboard!' });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-bold"
            >
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
            <button
              onClick={() => {
                downloadTextFile(
                  `trailmap-${activeLabId}.${mode === 'web' ? 'html' : 'js'}`,
                  code
                );
                pushToast({ title: 'Downloaded lab source file!' });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-bold"
            >
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          </div>
        </div>

        {/* Split Editor + Output Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Code Editor */}
          <div className="lg:col-span-6 rounded-2xl border-2 border-slate-900 dark:border-slate-700 bg-slate-950 text-slate-100 overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-mono-code font-bold text-yellow-300">
                {mode === 'web' ? 'index.html (HTML + CSS + JS)' : 'sandbox.js (Async ES2023)'}
              </span>
              <span className="text-[11px] font-mono-code text-slate-400">Runs: {runCount}</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  runCode();
                }
              }}
              spellCheck={false}
              rows={19}
              aria-label="Playground code editor"
              className="w-full flex-1 bg-slate-950 text-slate-100 p-4 text-xs sm:text-sm font-mono-code leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {/* Right Pane: Preview + Console */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {mode === 'web' && (
              <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-white overflow-hidden">
                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                    <Layout className="h-3.5 w-3.5 text-blue-600" /> Sandboxed Live Render
                  </span>
                  <span className="text-[10px] font-mono-code text-slate-400">sandbox=allow-scripts</span>
                </div>
                <iframe
                  title="TrailMap Live Web Preview"
                  sandbox="allow-scripts"
                  srcDoc={previewSrcDoc}
                  className="w-full h-72 bg-white border-0"
                />
              </div>
            )}

            <div className="rounded-2xl border border-slate-800 bg-[#0b1120] text-slate-100 overflow-hidden flex-1 flex flex-col min-h-[260px]">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono-code font-bold flex items-center gap-1.5 text-emerald-300">
                  <Terminal className="h-3.5 w-3.5" /> Console Output
                </span>
                <button
                  onClick={() => setLogs([])}
                  className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3 w-3" /> Clear
                </button>
              </div>
              <div className="p-4 space-y-1.5 font-mono-code text-xs overflow-y-auto max-h-80">
                {logs.length === 0 ? (
                  <p className="text-slate-500">
                    Click <strong>Run Code</strong> (or press Ctrl+Enter) to view live console output.
                  </p>
                ) : (
                  logs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`whitespace-pre-wrap break-words rounded px-2 py-1 ${
                        entry.level === 'error'
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60'
                          : entry.level === 'warn'
                          ? 'bg-amber-950/50 text-amber-300'
                          : entry.level === 'meta'
                          ? 'text-cyan-300'
                          : 'text-slate-200'
                      }`}
                    >
                      {entry.level === 'error' ? '✕ ' : entry.level === 'warn' ? '⚠ ' : '› '}
                      {entry.text}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
