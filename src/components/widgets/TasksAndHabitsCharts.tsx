import React from 'react';
import { PlannerTask, HabitItem } from '../../types/planner';
import { getLast7DaysISO } from '../../data/initialData';

interface TasksAndHabitsChartsProps {
  tasks: PlannerTask[];
  habits: HabitItem[];
  accentColor: string;
}

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const TasksThisWeekChart: React.FC<{
  tasks: PlannerTask[];
  accentColor: string;
}> = ({ tasks, accentColor }) => {
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = Math.max(1, tasks.length);
  const todayPct = Math.round((completedCount / totalCount) * 100);

  // Track weekly task completion with live today's percentage
  const todayIdx = (new Date().getDay() + 6) % 7;
  const baseWeekly = [0, 0, 0, 0, 0, 0, 0];
  baseWeekly[todayIdx] = todayPct;

  const avgWeekly = Math.round(
    baseWeekly.reduce((a, b) => a + b, 0) / baseWeekly.length
  );

  // Ring geometry
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (avgWeekly / 100) * circ;

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
            Tasks This Week
          </p>
          <p className="text-sm text-white/85 mt-1 tabular-nums">
            <span className="text-lg font-bold text-white">{completedCount}</span>{' '}
            of {totalCount} done
          </p>
        </div>

        {/* Circular Progress Ring */}
        <div className="relative w-12 h-12 flex items-center justify-center">
          <svg viewBox="0 0 44 44" className="w-full h-full -rotate-90">
            <circle
              cx="22"
              cy="22"
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="4"
            />
            <circle
              cx="22"
              cy="22"
              r={r}
              fill="none"
              stroke={accentColor}
              strokeWidth="4"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
          </svg>
          <span className="absolute text-[10px] font-bold text-white tabular-nums">
            {avgWeekly}%
          </span>
        </div>
      </div>

      {/* Segmented Stacked-Block Bars (Video 2) */}
      <div className="grid grid-cols-7 gap-2 items-end pt-2">
        {baseWeekly.map((pct, i) => {
          const blocks = 10;
          const activeBlocks = Math.round((pct / 100) * blocks);
          const isToday = i === todayIdx;

          return (
            <div key={DAY_LABELS[i]} className="flex flex-col items-center gap-1.5">
              <span className="text-[9px] text-white/55 tabular-nums">{pct}%</span>
              <div className="w-full flex flex-col-reverse gap-[2.5px]">
                {Array.from({ length: blocks }, (_, bIdx) => {
                  const filled = bIdx < activeBlocks;
                  return (
                    <div
                      key={bIdx}
                      className="h-1.5 w-full rounded-[2px] transition-all duration-300"
                      style={{
                        backgroundColor: filled
                          ? isToday
                            ? accentColor
                            : 'rgba(255,255,255,0.78)'
                          : 'rgba(255,255,255,0.09)',
                      }}
                    />
                  );
                })}
              </div>
              <span
                className={`text-[9px] font-semibold tracking-wider ${
                  isToday ? 'text-white' : 'text-white/45'
                }`}
              >
                {DAY_LABELS[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const HabitsWaveChart: React.FC<{
  habits: HabitItem[];
  accentColor: string;
}> = ({ habits, accentColor }) => {
  const weekDays = getLast7DaysISO();
  const dailyPcts = weekDays.map((day) => {
    if (habits.length === 0) return 0;
    const done = habits.filter((h) => h.completedDates.includes(day)).length;
    return Math.round((done / habits.length) * 100);
  });

  // Build smooth SVG curve points
  const w = 260;
  const h = 92;
  const padX = 10;
  const padY = 12;
  const pts = dailyPcts.map((pct, idx) => {
    const x = padX + (idx / 6) * (w - padX * 2);
    const y = h - padY - (Math.max(10, pct) / 100) * (h - padY * 2);
    return { x, y };
  });

  const buildSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(pts);
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
            Habits This Week
          </p>
          <p className="text-xs text-white/65 mt-0.5">Consistency wave</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-white/60">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-300" /> Health
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-violet-300" /> Mind
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28 overflow-visible">
        <defs>
          <linearGradient id="habitWaveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.45" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#habitWaveGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {pts.map((p, idx) => (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r="3"
            fill="#ffffff"
            stroke={accentColor}
            strokeWidth="1.5"
          />
        ))}
      </svg>

      <div className="grid grid-cols-7 text-center text-[9px] text-white/45 mt-1">
        {DAY_LABELS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
};
