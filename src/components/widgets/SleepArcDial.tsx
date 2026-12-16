import React from 'react';
import { Moon, Check } from 'lucide-react';
import { PlannerState } from '../../types/planner';

interface SleepArcDialProps {
  sleep: PlannerState['sleep'];
  onUpdate: (patch: Partial<PlannerState['sleep']>) => void;
  accentColor: string;
}

export const SleepArcDial: React.FC<SleepArcDialProps> = ({
  sleep,
  onUpdate,
  accentColor,
}) => {
  const minH = 4;
  const maxH = 10;
  const pct = Math.max(0, Math.min(1, (sleep.hours - minH) / (maxH - minH)));

  const quality =
    sleep.hours < 6
      ? 'Poor'
      : sleep.hours < 7
      ? 'Fair'
      : sleep.hours < 8
      ? 'Good'
      : 'Great';

  const qualityColor =
    sleep.hours < 6
      ? '#f87171'
      : sleep.hours < 7
      ? '#fbbf24'
      : sleep.hours < 8
      ? '#60a5fa'
      : '#34d399';

  // Build 32 radial ticks along a 200-degree arc (-190deg to +10deg)
  const totalTicks = 32;
  const startAngle = -195;
  const endAngle = 15;
  const activeTicks = Math.round(pct * totalTicks);

  const cx = 130;
  const cy = 115;
  const rInner = 74;
  const rOuter = 90;

  // Thumb position
  const thumbAngle = ((startAngle + pct * (endAngle - startAngle)) * Math.PI) / 180;
  const thumbX = cx + Math.cos(thumbAngle) * 82;
  const thumbY = cy + Math.sin(thumbAngle) * 82;

  const formatHours = (h: number) => {
    const whole = Math.floor(h);
    const mins = Math.round((h - whole) * 60);
    return mins === 0 ? `${whole}:00` : `${whole}:${String(mins).padStart(2, '0')}`;
  };

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center">
            <Moon className="w-4 h-4 text-indigo-200" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Sleep</h3>
            <p className="text-[11px] text-white/55">Goal: 7 to 9 hours</p>
          </div>
        </div>
        <span
          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-white/15 bg-white/10"
          style={{ color: qualityColor }}
        >
          {quality}
        </span>
      </div>

      {/* Radial Arc SVG */}
      <div className="relative flex flex-col items-center my-1">
        <svg viewBox="0 0 260 145" className="w-full max-w-[250px] overflow-visible">
          <defs>
            <filter id="sleepGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Zone Labels */}
          <text x="20" y="108" fill="rgba(255,255,255,0.45)" fontSize="9" textAnchor="middle">
            Poor
          </text>
          <text x="64" y="34" fill="rgba(255,255,255,0.45)" fontSize="9" textAnchor="middle">
            Fair
          </text>
          <text x="194" y="34" fill="rgba(255,255,255,0.45)" fontSize="9" textAnchor="middle">
            Good
          </text>
          <text x="242" y="108" fill="rgba(255,255,255,0.45)" fontSize="9" textAnchor="middle">
            Great
          </text>

          {/* Radial Ticks */}
          {Array.from({ length: totalTicks + 1 }, (_, i) => {
            const angleDeg = startAngle + (i / totalTicks) * (endAngle - startAngle);
            const rad = (angleDeg * Math.PI) / 180;
            const isMajor = i % 4 === 0;
            const r1 = isMajor ? rInner - 3 : rInner;
            const r2 = isMajor ? rOuter + 2 : rOuter;
            const x1 = cx + Math.cos(rad) * r1;
            const y1 = cy + Math.sin(rad) * r1;
            const x2 = cx + Math.cos(rad) * r2;
            const y2 = cy + Math.sin(rad) * r2;
            const active = i <= activeTicks;

            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={active ? accentColor : 'rgba(255,255,255,0.16)'}
                strokeWidth={isMajor ? 2.4 : 1.6}
                strokeLinecap="round"
                style={{
                  transition: 'stroke 0.2s ease',
                }}
              />
            );
          })}

          {/* Glowing Thumb */}
          <circle
            cx={thumbX}
            cy={thumbY}
            r="7"
            fill="#ffffff"
            stroke={accentColor}
            strokeWidth="3"
            filter="url(#sleepGlow)"
          />

          {/* Center Readout */}
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="28"
            fontWeight="700"
            className="tabular-nums"
          >
            {formatHours(sleep.hours)}
            <tspan fontSize="14" fontWeight="500" fill="rgba(255,255,255,0.7)">
              {' '}h
            </tspan>
          </text>
        </svg>

        {/* Interactive Slider */}
        <input
          type="range"
          min={4}
          max={10}
          step={0.25}
          value={sleep.hours}
          onChange={(e) => onUpdate({ hours: parseFloat(e.target.value) })}
          aria-label="Sleep hours"
          className="w-full max-w-[220px] accent-violet-300 cursor-pointer h-1.5 bg-white/15 rounded-full mt-1"
        />
      </div>

      {/* Sleep Hygiene Toggles */}
      <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
        {[
          { key: 'inBedBy11' as const, label: 'In bed by 11' },
          { key: 'sameWakeTime' as const, label: 'Same wake-up time' },
        ].map((item) => {
          const checked = sleep[item.key];
          return (
            <button
              key={item.key}
              onClick={() => onUpdate({ [item.key]: !checked })}
              className="w-full flex items-center justify-between text-xs py-1 px-1.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            >
              <span className={checked ? 'text-white/90' : 'text-white/55'}>
                {item.label}
              </span>
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                  checked
                    ? 'bg-emerald-400/90 border-emerald-300 text-slate-900'
                    : 'border-white/25 bg-white/5'
                }`}
              >
                {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
