import React from 'react';
import { motion } from 'framer-motion';
import { Droplets, RotateCcw, Plus } from 'lucide-react';

interface WaterGlassWidgetProps {
  glasses: number;
  goal: number;
  onChange: (glasses: number) => void;
}

export const WaterGlassWidget: React.FC<WaterGlassWidgetProps> = ({
  glasses,
  goal,
  onChange,
}) => {
  const pct = Math.min(100, Math.round((glasses / goal) * 100));
  const liters = (glasses * 0.25).toFixed(2).replace(/\.00$/, '');
  const goalLiters = (goal * 0.25).toFixed(1);

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-sky-400/20 flex items-center justify-center">
            <Droplets className="w-4 h-4 text-sky-300" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Water</h3>
            <p className="text-[11px] text-white/55">
              Goal: {goal} glasses • {goalLiters} L
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-sky-200 tabular-nums">{pct}%</span>
      </div>

      {/* 3D Glass Cup + Readout */}
      <div className="flex items-center gap-4 my-1">
        {/* Glass Cup Visual (Video 1 & 5) */}
        <div className="relative w-16 h-24 shrink-0">
          <div
            className="w-full h-full rounded-b-2xl rounded-t-md border-2 border-white/30 bg-white/[0.06] overflow-hidden relative shadow-inner"
            style={{
              clipPath: 'polygon(6% 0%, 94% 0%, 86% 100%, 14% 100%)',
            }}
          >
            <motion.div
              animate={{ height: `${pct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-sky-500/85 via-sky-400/75 to-cyan-200/80"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/40 rounded-full blur-[1px]" />
            </motion.div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tabular-nums">{glasses}</span>
            <span className="text-xs text-white/60">of {goal} glasses</span>
          </div>
          <p className="text-xs text-sky-200/80 tabular-nums mt-0.5">
            {liters} of {goalLiters} L
          </p>

          {/* 8 Mini Clickable Glasses (Video 4) */}
          <div className="flex items-center gap-1.5 mt-3 flex-wrap">
            {Array.from({ length: goal }, (_, i) => {
              const filled = i < glasses;
              return (
                <button
                  key={i}
                  onClick={() => onChange(filled && i === glasses - 1 ? i : i + 1)}
                  title={`Set ${i + 1} glasses`}
                  className={`w-4 h-5 rounded-b-md rounded-t-[2px] border transition-all cursor-pointer ${
                    filled
                      ? 'bg-sky-400/85 border-sky-200 shadow-[0_0_8px_rgba(56,189,248,0.5)]'
                      : 'bg-white/5 border-white/20 hover:border-white/40'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Buttons (Video 1 & 5) */}
      <div className="flex items-center gap-2 mt-4">
        <button
          onClick={() => onChange(glasses + 1)}
          className="flex-1 py-2 px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-medium text-white flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" /> glass
        </button>
        <button
          onClick={() => onChange(glasses + 2)}
          className="flex-1 py-2 px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-medium text-white flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" /> bottle 0.5 L
        </button>
        <button
          onClick={() => onChange(glasses - 1)}
          disabled={glasses <= 0}
          title="Undo"
          className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-white/70 disabled:opacity-30 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
