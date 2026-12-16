import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';

interface SlideToCompleteProps {
  completed: boolean;
  onToggle: () => void;
  label?: string;
}

export const SlideToComplete: React.FC<SlideToCompleteProps> = ({
  completed,
  onToggle,
  label = 'slide to complete',
}) => {
  const [dragging, setDragging] = useState(false);

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative w-full h-11 rounded-full overflow-hidden border transition-all duration-300 cursor-pointer flex items-center justify-center px-11 ${
        completed
          ? 'bg-emerald-400/25 border-emerald-300/50 shadow-[0_0_24px_rgba(52,211,153,0.3)]'
          : 'bg-gradient-to-r from-violet-500/35 via-fuchsia-500/30 to-indigo-500/35 border-white/20 hover:border-white/35'
      }`}
    >
      <motion.div
        animate={{ left: completed ? 'calc(100% - 38px)' : '6px' }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onMouseDown={() => setDragging(true)}
        onMouseUp={() => setDragging(false)}
        className={`absolute top-1.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          completed
            ? 'bg-emerald-400 text-slate-900'
            : dragging
            ? 'bg-white text-slate-900 scale-105'
            : 'bg-white/90 text-slate-900 shadow-md'
        }`}
      >
        {completed ? <Check className="w-4 h-4 stroke-[2.8]" /> : <ArrowRight className="w-4 h-4" />}
      </motion.div>

      <span className="text-center text-xs font-medium tracking-wide text-white/90 truncate">
        {completed ? 'Completed! Tap to undo' : label}
      </span>
    </button>
  );
};
