import React from 'react';
import { Zap } from 'lucide-react';

interface EnergySliderWidgetProps {
  energyToday: number;
  weeklyEnergy: number[];
  onChange?: (val: number) => void;
  accentColor: string;
  mode?: 'slider' | 'stats' | 'both';
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const EnergySliderWidget: React.FC<EnergySliderWidgetProps> = ({
  energyToday,
  weeklyEnergy,
  onChange,
  accentColor,
  mode = 'both',
}) => {
  const caption =
    energyToday < 40
      ? 'Gentle. Honor your pace today.'
      : energyToday < 70
      ? 'Balanced. Focus on what matters.'
      : energyToday < 88
      ? 'Steady. Three things, done well.'
      : 'Radiant. Ride the momentum.';

  const avg = Math.round(
    weeklyEnergy.reduce((a, b) => a + b, 0) / weeklyEnergy.length
  );

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-200" />
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
              {mode === 'stats' ? 'Energy Statistics' : 'Energy Today'}
            </p>
          </div>
          <p className="font-serif-display italic text-base text-white/80 mt-0.5">
            {mode === 'stats'
              ? `Weekly average: ${avg}%`
              : 'How much is in you today?'}
          </p>
        </div>
        <span className="text-2xl font-bold text-white tabular-nums">
          {energyToday}%
        </span>
      </div>

      {/* 10-Tick Interactive Slider (Today) */}
      {(mode === 'slider' || mode === 'both') && onChange && (
        <div className="my-3">
          <div className="flex justify-between px-1 mb-1.5">
            {Array.from({ length: 11 }, (_, i) => (
              <span
                key={i}
                className={`w-[1.5px] h-2 rounded-full ${
                  i * 10 <= energyToday ? 'bg-white/75' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={energyToday}
            onChange={(e) => onChange(parseInt(e.target.value, 10))}
            aria-label="Daily energy level"
            className="w-full cursor-pointer h-1.5 bg-white/15 rounded-full"
          />
          <p className="text-xs text-white/65 mt-2">{caption}</p>
        </div>
      )}

      {/* Weekly Energy Bars (Vision) */}
      {(mode === 'stats' || mode === 'both') && (
        <div className={mode === 'stats' ? 'mt-4' : 'pt-3 border-t border-white/10'}>
          <div className="flex items-center justify-between text-[11px] text-white/55 mb-2">
            <span>This week</span>
            <span className="font-semibold text-white/85 tabular-nums">{avg}% avg</span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-16">
            {weeklyEnergy.map((val, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[9px] text-white/50 tabular-nums">{val}%</span>
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{
                    height: `${Math.max(15, val * 0.7)}%`,
                    background: `linear-gradient(to top, rgba(255,255,255,0.2), ${accentColor})`,
                  }}
                />
                <span className="text-[9px] text-white/45">{DAY_LABELS[idx]}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
