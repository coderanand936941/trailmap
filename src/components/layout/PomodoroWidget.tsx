import { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Timer, X, Coffee } from 'lucide-react';
import { useLearner } from '../../store/useLearnerStore';
import { useToast } from './ToastProvider';

export function PomodoroWidget({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { learner, logPomodoro } = useLearner();
  const { pushToast } = useToast();
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [minutesPreset, setMinutesPreset] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [focusLabel, setFocusLabel] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode === 'focus') {
            const xp = logPomodoro(minutesPreset, focusLabel || 'Deep Study Sprint');
            pushToast({
              title: `Focus sprint complete! +${xp} XP`,
              subtitle: 'Take a 5-minute stretch break before your next node.',
              tone: 'xp',
            });
            setMode('break');
            return 5 * 60;
          } else {
            pushToast({ title: 'Break finished! Ready for next sprint.', tone: 'info' });
            setMode('focus');
            return minutesPreset * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, minutesPreset, focusLabel, logPomodoro, pushToast]);

  const switchPreset = (mins: number, nextMode: 'focus' | 'break') => {
    setRunning(false);
    setMode(nextMode);
    if (nextMode === 'focus') setMinutesPreset(mins);
    setSecondsLeft(mins * 60);
  };

  if (!open) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-4 left-4 z-50 w-80 rounded-2xl border-2 border-slate-900 bg-white p-4 text-slate-900 shadow-[5px_5px_0px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[5px_5px_0px_0px_#fde047]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {mode === 'focus' ? (
            <Timer className="h-4 w-4 text-blue-600 dark:text-yellow-300" />
          ) : (
            <Coffee className="h-4 w-4 text-emerald-500" />
          )}
          <span className="font-bold text-sm font-casual">
            {mode === 'focus' ? 'Focus Sprint Timer' : 'Chill Break Timer'}
          </span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex gap-1.5 mb-3">
        {[
          { label: '25m Focus', m: 25, kind: 'focus' as const },
          { label: '15m Quick', m: 15, kind: 'focus' as const },
          { label: '5m Break', m: 5, kind: 'break' as const },
        ].map((p) => (
          <button
            key={p.label}
            onClick={() => switchPreset(p.m, p.kind)}
            className={`flex-1 rounded-lg px-2 py-1 text-xs font-semibold border transition ${
              mode === p.kind && (p.kind === 'break' || minutesPreset === p.m)
                ? 'bg-slate-900 text-yellow-300 border-slate-900 dark:bg-yellow-300 dark:text-slate-950'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-slate-950 text-yellow-300 py-4 text-center mb-3 border border-slate-800">
        <div className="font-mono-code text-4xl font-bold tracking-wider">
          {mins}:{secs}
        </div>
        <div className="text-[11px] text-slate-400 mt-1">
          {learner.pomodoroSessions.length} sprints logged · +{minutesPreset} XP on finish
        </div>
      </div>

      <input
        type="text"
        value={focusLabel}
        onChange={(e) => setFocusLabel(e.target.value)}
        placeholder="What topic are you studying?"
        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs mb-3 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <div className="flex gap-2">
        <button
          onClick={() => setRunning((r) => !r)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-yellow-300 border-2 border-slate-900 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-yellow-200 transition"
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {running ? 'Pause' : 'Start Sprint'}
        </button>
        <button
          onClick={() => switchPreset(mode === 'focus' ? minutesPreset : 5, mode)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Reset timer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
