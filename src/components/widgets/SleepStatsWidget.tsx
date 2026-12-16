import React from 'react';
import { Moon } from 'lucide-react';

interface SleepStatsWidgetProps {
  sleepHoursToday: number;
  weeklySleep: number[];
  accentColor: string;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const SleepStatsWidget: React.FC<SleepStatsWidgetProps> = ({
  sleepHoursToday,
  weeklySleep,
  accentColor,
}) => {
  const avg = (
    weeklySleep.reduce((a, b) => a + b, 0) / Math.max(1, weeklySleep.length)
  ).toFixed(1);

  const quality =
    sleepHoursToday < 6
      ? 'Poor'
      : sleepHoursToday < 7
      ? 'Fair'
      : sleepHoursToday < 8
      ? 'Good'
      : 'Great';

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 text-indigo-200" />
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
              Sleep Statistics
            </p>
          </div>
          <p className="font-serif-display italic text-base text-white/80 mt-0.5">
            Weekly average: {avg}h • {quality}
          </p>
        </div>
        <span className="text-2xl font-bold text-white tabular-nums">
          {sleepHoursToday}h
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-white/55 mb-2">
          <span>Goal: 7–9h</span>
          <span className="font-semibold text-white/85 tabular-nums">{avg}h avg</span>
        </div>
        <div className="grid grid-cols-7 gap-2 items-end h-16">
          {weeklySleep.map((hrs, idx) => {
            const pct = Math.min(100, Math.round((hrs / 10) * 100));
            return (
              <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[9px] text-white/50 tabular-nums">{hrs}h</span>
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: `${Math.max(15, pct * 0.7)}%`,
                    background: `linear-gradient(to top, rgba(255,255,255,0.2), ${accentColor})`,
                  }}
                />
                <span className="text-[9px] text-white/45">{DAY_LABELS[idx]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
