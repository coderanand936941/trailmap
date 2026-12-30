import { useMemo } from 'react';
import { CalendarDays, Flame, Target } from 'lucide-react';
import type { ActivityEvent, PomodoroSession } from '../../types/trailmap';

interface HeatmapDay {
  date: string;
  count: number;
}

export function ActivityHeatmap({
  activities = [],
  pomodoroSessions = [],
  dailyXpGoal = 50,
}: {
  activities?: ActivityEvent[];
  pomodoroSessions?: PomodoroSession[];
  dailyXpGoal?: number;
}) {
  const summary = useMemo(() => {
    const countsByDate: Record<string, number> = {};
    const xpByDate: Record<string, number> = {};

    const xpMap: Record<ActivityEvent['type'], number> = {
      done: 25,
      learning: 10,
      quiz: 15,
      project: 30,
      course: 20,
      pomodoro: 15,
    };

    for (const act of activities) {
      const day = (act.createdAt || '').slice(0, 10);
      if (!day) continue;
      countsByDate[day] = (countsByDate[day] || 0) + 1;
      xpByDate[day] = (xpByDate[day] || 0) + (xpMap[act.type] || 15);
    }

    let focusMinutes = 0;
    for (const p of pomodoroSessions) {
      const day = (p.date || '').slice(0, 10);
      focusMinutes += p.minutes || 0;
      if (day) {
        countsByDate[day] = (countsByDate[day] || 0) + 1;
        xpByDate[day] = (xpByDate[day] || 0) + 15;
      }
    }

    // Build last 84 days (12 weeks x 7 days) ending today
    const days: HeatmapDay[] = [];
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    let activeDays = 0;
    let totalEvents = 0;

    for (let offset = 83; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      const c = countsByDate[iso] || 0;
      if (c > 0) activeDays++;
      totalEvents += c;
      days.push({ date: iso, count: c });
    }

    // Group into 12 weekly columns of 7 cells each
    const weeks: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    const todayXp = xpByDate[todayStr] || 0;
    const goalPct = Math.min(100, Math.round((todayXp / dailyXpGoal) * 100));

    return { weeks, activeDays, totalEvents, focusMinutes, todayXp, goalPct };
  }, [activities, pomodoroSessions, dailyXpGoal]);

  const cellColor = (count: number) => {
    if (count === 0) return 'bg-slate-100 dark:bg-slate-800/80';
    if (count === 1) return 'bg-emerald-200 dark:bg-emerald-900/70';
    if (count <= 3) return 'bg-emerald-400 dark:bg-emerald-600';
    return 'bg-emerald-600 dark:bg-emerald-400';
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-sm flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-emerald-500" /> 12-Week Learning Activity Heatmap
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary.totalEvents} recorded actions across {summary.activeDays} active days · {summary.focusMinutes} focus mins
          </p>
        </div>

        {/* Daily XP Target Mini Bar */}
        <div className="min-w-[190px] rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs">
          <div className="flex items-center justify-between font-bold">
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Target className="h-3.5 w-3.5 text-amber-500" /> Daily Goal
            </span>
            <span className="font-mono-code text-emerald-600 dark:text-emerald-400">
              {summary.todayXp} / {dailyXpGoal} XP
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mt-1.5">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
              style={{ width: `${Math.max(4, summary.goalPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 12x7 Matrix */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5">
          {summary.weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} learning action${day.count === 1 ? '' : 's'}`}
                  className={`h-3.5 w-3.5 rounded-[3px] transition ${cellColor(day.count)}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Flame className="h-3 w-3 text-amber-500" /> Keep doing Daily Drills & Playground labs to fill every week!
        </span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-100 dark:bg-slate-800" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-200 dark:bg-emerald-900/70" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400 dark:bg-emerald-600" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-600 dark:bg-emerald-400" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
