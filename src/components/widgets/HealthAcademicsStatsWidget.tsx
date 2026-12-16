import React from 'react';
import { HeartPulse, GraduationCap } from 'lucide-react';
import { PlannerState } from '../../types/planner';
import { getTodayISO } from '../../data/initialData';

interface HealthAcademicsStatsWidgetProps {
  state: PlannerState;
  accentColor: string;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const HealthAcademicsStatsWidget: React.FC<HealthAcademicsStatsWidgetProps> = ({
  state,
  accentColor,
}) => {
  const today = getTodayISO();
  const todayIdx = (new Date().getDay() + 6) % 7;

  // --- Combined Health Score Today (Health tasks + workout + water + sleep) ---
  const healthTasks = state.tasks.filter((t) => t.category === 'Health');
  const healthTasksDone = healthTasks.filter((t) => t.completed).length;
  const healthTasksRatio = healthTasks.length > 0 ? healthTasksDone / healthTasks.length : 0;
  const workoutRatio = (state.workoutCompletedDates || []).includes(today) ? 1 : 0;
  const waterRatio = Math.min(1, state.waterGlasses / Math.max(1, state.waterGoal));
  const sleepRatio = Math.min(1, state.sleep.hours / 8);

  const todayHealthPct = Math.round(
    (healthTasksRatio * 0.55 + workoutRatio * 0.15 + waterRatio * 0.15 + sleepRatio * 0.15) * 100
  );

  const weeklyHealth = [0, 0, 0, 0, 0, 0, 0];
  weeklyHealth[todayIdx] = todayHealthPct;
  const avgHealth = todayHealthPct;

  // --- Combined Academics Score Today (Academics tasks + daily reading) ---
  const acadTasks = state.tasks.filter((t) => t.category === 'Academics');
  const acadTasksDone = acadTasks.filter((t) => t.completed).length;
  const acadTasksRatio = acadTasks.length > 0 ? acadTasksDone / acadTasks.length : 0;
  const readingRatio = Math.min(
    1,
    state.reading.pagesToday / Math.max(1, state.reading.dailyGoal)
  );

  const todayAcadPct = Math.round((acadTasksRatio * 0.8 + readingRatio * 0.2) * 100);

  const weeklyAcad = [0, 0, 0, 0, 0, 0, 0];
  weeklyAcad[todayIdx] = todayAcadPct;
  const avgAcad = todayAcadPct;

  const renderWeeklyBars = (values: number[]) => (
    <div className="mt-4">
      <div className="grid grid-cols-7 gap-2 items-end h-16">
        {values.map((val, idx) => {
          const isToday = idx === todayIdx;
          return (
            <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[9px] text-white/55 tabular-nums">{val}%</span>
              <div
                className="w-full rounded-t-md transition-all duration-300"
                style={{
                  height: `${Math.max(12, val * 0.7)}%`,
                  background: isToday
                    ? accentColor
                    : `linear-gradient(to top, rgba(255,255,255,0.2), ${accentColor})`,
                  opacity: isToday ? 1 : 0.72,
                }}
              />
              <span
                className={`text-[9px] ${
                  isToday ? 'text-white font-semibold' : 'text-white/45'
                }`}
              >
                {DAY_LABELS[idx]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Combined Health Weekly Statistics */}
      <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-rose-200" />
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
                Health Statistics
              </p>
            </div>
            <p className="font-serif-display italic text-base text-white/80 mt-0.5">
              Weekly average: {avgHealth}%
            </p>
          </div>
          <span className="text-2xl font-bold text-white tabular-nums">
            {todayHealthPct}%
          </span>
        </div>

        {renderWeeklyBars(weeklyHealth)}
      </div>

      {/* Combined Academics Weekly Statistics */}
      <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-sky-200" />
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
                Academics Statistics
              </p>
            </div>
            <p className="font-serif-display italic text-base text-white/80 mt-0.5">
              Weekly average: {avgAcad}%
            </p>
          </div>
          <span className="text-2xl font-bold text-white tabular-nums">
            {todayAcadPct}%
          </span>
        </div>

        {renderWeeklyBars(weeklyAcad)}
      </div>
    </div>
  );
};
