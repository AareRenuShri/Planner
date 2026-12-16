import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';

interface BreatheWidgetProps {
  accentColor: string;
  accentGlow: string;
}

type BreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale';

export const BreatheWidget: React.FC<BreatheWidgetProps> = ({
  accentColor,
  accentGlow,
}) => {
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    if (phase === 'idle') return;

    let timer: number;
    if (phase === 'inhale') {
      timer = window.setTimeout(() => setPhase('hold'), 4000);
    } else if (phase === 'hold') {
      timer = window.setTimeout(() => setPhase('exhale'), 4000);
    } else if (phase === 'exhale') {
      timer = window.setTimeout(() => {
        setSessions((s) => s + 1);
        setPhase('inhale');
      }, 4000);
    }

    return () => clearTimeout(timer);
  }, [phase]);

  const handleTap = () => {
    setPhase((p) => (p === 'idle' ? 'inhale' : 'idle'));
  };

  const label =
    phase === 'idle'
      ? 'Tap'
      : phase === 'inhale'
      ? 'Inhale...'
      : phase === 'hold'
      ? 'Hold...'
      : 'Exhale...';

  const targetScale =
    phase === 'idle'
      ? 1
      : phase === 'inhale'
      ? 1.28
      : phase === 'hold'
      ? 1.28
      : 0.92;

  return (
    <div className="glass-card rounded-[26px] p-5 flex flex-col items-center justify-between min-h-[220px]">
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-white/10 flex items-center justify-center">
            <Wind className="w-4 h-4 text-sky-200" />
          </div>
          <h3 className="text-sm font-semibold text-white">Breathe</h3>
        </div>
        <span className="text-[11px] text-white/55 tabular-nums">
          {sessions > 0 ? `${sessions} cycles` : '4-4-4 calm'}
        </span>
      </div>

      {/* Luminous Glowing Breathing Orb */}
      <div className="my-5 flex flex-col items-center justify-center">
        <motion.button
          type="button"
          onClick={handleTap}
          animate={{ scale: targetScale }}
          transition={{ duration: phase === 'idle' ? 0.3 : 3.8, ease: 'easeInOut' }}
          whileTap={{ scale: 0.94 }}
          className="w-24 h-24 rounded-full flex items-center justify-center cursor-pointer relative"
          style={{
            background: `radial-gradient(circle at 32% 30%, #ffffff, ${accentColor})`,
            boxShadow: `0 0 38px 6px ${accentGlow}`,
          }}
        >
          <span className="text-xs font-semibold text-slate-900/85 tracking-wide">
            {label}
          </span>
        </motion.button>
      </div>

      <p className="text-[11px] text-white/50">
        {phase === 'idle' ? 'Tap orb to start guided breathing' : 'Tap again to pause'}
      </p>
    </div>
  );
};
