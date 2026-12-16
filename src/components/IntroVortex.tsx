import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  CalendarDays,
  Sparkles,
  CheckSquare,
  Target,
  Wallet,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { NavTab } from '../types/planner';

interface IntroVortexProps {
  onSelectTab: (tab: NavTab) => void;
  onDismiss: () => void;
}

const WHEEL_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'vision', label: 'Vision', icon: <Compass className="w-5 h-5" /> },
  { id: 'today', label: 'Today', icon: <Sparkles className="w-5 h-5" /> },
  { id: 'habits', label: 'Habits', icon: <CheckSquare className="w-5 h-5" /> },
  { id: 'week', label: 'My Week', icon: <CalendarDays className="w-5 h-5" /> },
  { id: 'finance', label: 'Finance', icon: <Wallet className="w-5 h-5" /> },
  { id: 'goals', label: 'Goals', icon: <Target className="w-5 h-5" /> },
  { id: 'journal', label: 'Journal', icon: <BookOpen className="w-5 h-5" /> },
];

const SLICE_STEP = 360 / WHEEL_ITEMS.length;
const WHEEL_SLICES = WHEEL_ITEMS.map((item, idx) => ({
  ...item,
  angle: -90 + idx * SLICE_STEP,
}));

export const IntroVortex: React.FC<IntroVortexProps> = ({ onSelectTab, onDismiss }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'vortex' | 'orb' | 'wheel'>('vortex');
  const [hoveredSlice, setHoveredSlice] = useState<NavTab | null>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('orb'), 1500);
    const t2 = setTimeout(() => setPhase('wheel'), 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();

    // Generate concentric vortex arcs + starfield particles
    const arcs = Array.from({ length: 140 }, (_, i) => ({
      radius: 40 + (i / 140) * Math.min(window.innerWidth, window.innerHeight) * 0.42,
      angle: Math.random() * Math.PI * 2,
      length: 0.3 + Math.random() * 1.4,
      speed: (0.4 + Math.random() * 1.2) * (i % 2 === 0 ? 1 : -0.6),
      alpha: 0.15 + Math.random() * 0.55,
      width: 0.6 + Math.random() * 1.4,
    }));

    const stars = Array.from({ length: 120 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 30 + Math.random() * 520,
      speed: 0.4 + Math.random() * 1.6,
      size: 1 + Math.random() * 2,
      alpha: 0.3 + Math.random() * 0.7,
    }));

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      if (elapsed < 1.6) {
        // Swirling vortex phase
        const collapse = Math.max(0, (elapsed - 1.0) / 0.6);
        const scale = 1 - collapse * 0.85;
        arcs.forEach((arc) => {
          const a = arc.angle + elapsed * arc.speed * (1 + collapse * 2);
          const r = arc.radius * scale;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(4, r), a, a + arc.length);
          ctx.strokeStyle = `rgba(235, 224, 255, ${arc.alpha * (1 - collapse * 0.5)})`;
          ctx.lineWidth = arc.width;
          ctx.stroke();
        });
      } else {
        // Starfield radial burst + ambient drift
        const burst = Math.min(1, (elapsed - 1.6) / 1.0);
        stars.forEach((s) => {
          const d = s.dist * (0.2 + 0.8 * burst) + Math.sin(elapsed * 0.7 + s.angle) * 6;
          const x = cx + Math.cos(s.angle + elapsed * 0.04) * d;
          const y = cy + Math.sin(s.angle + elapsed * 0.04) * d;
          ctx.beginPath();
          ctx.arc(x, y, s.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 232, 255, ${s.alpha * (elapsed > 2.2 ? 0.55 : 0.9)})`;
          ctx.fill();
        });
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #3f2b5c 0%, #241738 55%, #120b1e 100%)',
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Central Glowing Orb during transition */}
      <AnimatePresence>
        {phase === 'orb' && (
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1.25, opacity: 1 }}
            exit={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="w-28 h-28 rounded-full bg-gradient-to-tr from-violet-200 via-amber-100 to-white shadow-[0_0_90px_30px_rgba(216,180,254,0.65)]"
          />
        )}
      </AnimatePresence>

      {/* Interactive Circular Navigation Wheel */}
      <AnimatePresence>
        {phase === 'wheel' && (
          <motion.div
            initial={{ scale: 0.55, rotate: -65, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center px-6"
          >
            <div className="relative w-[310px] h-[310px] sm:w-[370px] sm:h-[370px] flex items-center justify-center">
              {/* Outer glass ring with slow orbital shimmer */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-white/25 bg-white/[0.06] backdrop-blur-xl shadow-[0_0_80px_rgba(167,139,250,0.32)]"
              />

              {/* Radial divider lines */}
              {WHEEL_SLICES.map((s) => (
                <div
                  key={`line-${s.id}`}
                  className="absolute top-1/2 left-1/2 w-1/2 h-[1px] origin-left bg-white/15 pointer-events-none"
                  style={{ transform: `rotate(${s.angle + SLICE_STEP / 2}deg)` }}
                />
              ))}

              {/* Center Hub with pulsing halo */}
              <motion.button
                onClick={onDismiss}
                animate={{
                  boxShadow: [
                    '0 0 28px rgba(255,255,255,0.18)',
                    '0 0 52px rgba(216,180,254,0.45)',
                    '0 0 28px rgba(255,255,255,0.18)',
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="relative z-20 w-24 h-24 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-md flex flex-col items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer group"
              >
                <span className="text-[11px] uppercase tracking-[0.2em] text-white/70">
                  Enter
                </span>
                <ArrowRight className="w-4 h-4 text-white mt-0.5 group-hover:translate-x-0.5 transition-transform" />
              </motion.button>

              {/* Wheel Items with staggered entrance */}
              {WHEEL_SLICES.map((slice, idx) => {
                const rad = (slice.angle * Math.PI) / 180;
                const radius = 116;
                const x = Math.cos(rad) * radius;
                const y = Math.sin(rad) * radius;
                const isHovered = hoveredSlice === slice.id;

                return (
                  <div
                    key={slice.id}
                    className="absolute z-20"
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                  >
                    <motion.button
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        delay: 0.12 + idx * 0.07,
                        type: 'spring',
                        stiffness: 260,
                        damping: 20,
                      }}
                      onMouseEnter={() => setHoveredSlice(slice.id)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      onClick={() => {
                        onSelectTab(slice.id);
                        onDismiss();
                      }}
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.96 }}
                      className={`flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-colors cursor-pointer ${
                        isHovered
                          ? 'bg-white/20 text-white shadow-[0_0_24px_rgba(255,255,255,0.28)]'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-white/10 border border-white/15">
                        {slice.icon}
                      </div>
                      <span className="text-xs font-medium tracking-wide">
                        {slice.label}
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </div>

            {/* Manifesto Text */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.6 }}
              className="mt-8 text-center max-w-md"
            >
              <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 mb-2">
                PROJECT YOU
              </p>
              <p className="font-serif-display italic text-xl sm:text-2xl text-white/95 leading-snug">
                You are the author, the architect, and the most important resident of your own life.
              </p>
              <button
                onClick={onDismiss}
                className="mt-5 text-xs text-white/60 hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
              >
                Skip intro & open dashboard
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
