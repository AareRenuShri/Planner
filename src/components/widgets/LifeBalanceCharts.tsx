import React, { useState } from 'react';
import { YearGoal } from '../../types/planner';

interface LifeBalanceChartsProps {
  goals: YearGoal[];
  yearlyWeekEnergies: number[];
}

const CATEGORIES: {
  key: YearGoal['category'];
  label: string;
  color: string;
  glow: string;
  angleOffset: number;
}[] = [
  { key: 'Health', label: 'HEALTH', color: '#93c5fd', glow: 'rgba(147, 197, 253, 0.5)', angleOffset: -54 },
  { key: 'Travel', label: 'TRAVEL', color: '#818cf8', glow: 'rgba(129, 140, 248, 0.5)', angleOffset: 18 },
  { key: 'Life', label: 'LIFE', color: '#fde68a', glow: 'rgba(253, 230, 138, 0.5)', angleOffset: 90 },
  { key: 'Money', label: 'MONEY', color: '#c4b5fd', glow: 'rgba(196, 181, 253, 0.5)', angleOffset: 162 },
  { key: 'Creative', label: 'CREATIVE', color: '#f9a8d4', glow: 'rgba(249, 168, 212, 0.5)', angleOffset: 234 },
];

export const LifeBalanceCharts: React.FC<LifeBalanceChartsProps> = ({
  goals,
  yearlyWeekEnergies,
}) => {
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);

  // Compute live % per category from goal milestones
  const scores = CATEGORIES.map((cat) => {
    const catGoals = goals.filter((g) => g.category === cat.key);
    const total = catGoals.reduce((acc, g) => acc + g.milestones.length, 0);
    const done = catGoals.reduce(
      (acc, g) => acc + g.milestones.filter((m) => m.done).length,
      0
    );
    const pct = total > 0 ? Math.round((done / total) * 100) : 25;
    return { ...cat, pct: Math.max(15, pct) };
  });

  // Polar petal path helper
  const cx = 135;
  const cy = 125;
  const maxR = 88;

  const createWedge = (startDeg: number, endDeg: number, radius: number) => {
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg * Math.PI) / 180;
    const x1 = cx + Math.cos(s) * radius;
    const y1 = cy + Math.sin(s) * radius;
    const x2 = cx + Math.cos(e) * radius;
    const y2 = cy + Math.sin(e) * radius;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
  };

  const weeksCompleted = yearlyWeekEnergies.filter((v) => v > 0).length;
  const weeksLeft = 52 - weeksCompleted;

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white tracking-tight">
          2027 Life Balance
        </h3>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/55">
          {weeksLeft} weeks left
        </span>
      </div>

      {/* 52-Week Energy Heatmap (Video 2) */}
      <div className="mb-3">
        <div className="grid grid-cols-13 sm:grid-cols-26 gap-1">
          {yearlyWeekEnergies.map((energy, idx) => {
            const active = energy > 0;
            const opacity = active ? 0.25 + (energy / 100) * 0.7 : 0.08;
            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredWeek(idx)}
                onMouseLeave={() => setHoveredWeek(null)}
                title={`Week ${idx + 1}: ${active ? `${energy}% energy` : 'Upcoming'}`}
                className="aspect-square rounded-[3px] border border-white/10 transition-transform hover:scale-125 cursor-pointer"
                style={{
                  backgroundColor: active
                    ? `rgba(216, 196, 255, ${opacity})`
                    : 'rgba(255,255,255,0.05)',
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between mt-1.5 text-[10px] text-white/45">
          <span>
            {hoveredWeek !== null
              ? `Week ${hoveredWeek + 1} • ${
                  yearlyWeekEnergies[hoveredWeek] > 0
                    ? `${yearlyWeekEnergies[hoveredWeek]}% energy`
                    : 'Upcoming'
                }`
              : 'low — high • week colour = your energy'}
          </span>
        </div>
      </div>

      {/* 5-Petal Polar Area Chart (Video 2) */}
      <div className="relative flex items-center justify-center">
        <svg viewBox="0 0 270 250" className="w-full max-w-[260px] overflow-visible">
          {/* Concentric guide rings */}
          {[0.35, 0.65, 0.95].map((r, idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={maxR * r}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="2 3"
            />
          ))}

          {/* Petals */}
          {scores.map((s) => {
            const start = s.angleOffset - 33;
            const end = s.angleOffset + 33;
            const r = 24 + (s.pct / 100) * (maxR - 24);
            const midRad = (s.angleOffset * Math.PI) / 180;
            const labelR = Math.max(r + 18, 66);
            const lx = cx + Math.cos(midRad) * labelR;
            const ly = cy + Math.sin(midRad) * labelR;

            return (
              <g key={s.key} className="transition-all duration-500">
                <path
                  d={createWedge(start, end, r)}
                  fill={s.color}
                  fillOpacity={0.38}
                  stroke={s.color}
                  strokeOpacity={0.75}
                  strokeWidth={1.2}
                  style={{ filter: `drop-shadow(0 0 10px ${s.glow})` }}
                />
                <text
                  x={lx}
                  y={ly - 4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="11.5"
                  fontWeight="700"
                  className="tabular-nums"
                >
                  {s.pct}%
                </text>
                <text
                  x={lx}
                  y={ly + 8}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.65)"
                  fontSize="7.5"
                  fontWeight="600"
                  letterSpacing="0.08em"
                >
                  {s.label}
                </text>
              </g>
            );
          })}

          {/* Center Core */}
          <circle
            cx={cx}
            cy={cy}
            r={12}
            fill="rgba(255,255,255,0.16)"
            stroke="rgba(255,255,255,0.35)"
          />
        </svg>
      </div>
    </div>
  );
};
