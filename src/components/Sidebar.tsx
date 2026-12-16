import React from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Sparkles,
  CalendarDays,
  CheckSquare,
  Target,
  Wallet,
  BookOpen,
  Palette,
  Disc,
} from 'lucide-react';
import { NavTab } from '../types/planner';
import { ACCENT_PRESETS } from '../data/themes';
import { AccentId } from '../types/planner';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onReplayIntro: () => void;
  accentId: AccentId;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: 'vision', label: 'Vision', icon: <Compass className="w-[18px] h-[18px]" /> },
  { id: 'today', label: 'Today', icon: <Sparkles className="w-[18px] h-[18px]" /> },
  { id: 'week', label: 'My Week', icon: <CalendarDays className="w-[18px] h-[18px]" /> },
  { id: 'habits', label: 'Habits', icon: <CheckSquare className="w-[18px] h-[18px]" /> },
  { id: 'goals', label: 'Goals', icon: <Target className="w-[18px] h-[18px]" /> },
  { id: 'finance', label: 'Finance', icon: <Wallet className="w-[18px] h-[18px]" /> },
  { id: 'journal', label: 'Journal', icon: <BookOpen className="w-[18px] h-[18px]" /> },
  { id: 'look', label: 'Look', icon: <Palette className="w-[18px] h-[18px]" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onReplayIntro,
  accentId,
}) => {
  const accent = ACCENT_PRESETS[accentId];

  return (
    <>
      {/* Desktop Floating Pill Sidebar (Video 2 & 5) */}
      <aside className="hidden lg:flex flex-col items-center justify-between py-4 px-2.5 w-[82px] shrink-0 rounded-[36px] glass-card self-start sticky top-6">
        {/* Top Glowing Orb Button (Replays Intro Wheel) */}
        <button
          onClick={onReplayIntro}
          title="Open Life Wheel Intro"
          className="w-11 h-11 rounded-full flex items-center justify-center mb-4 transition-transform duration-300 hover:scale-110 cursor-pointer relative"
          style={{
            background: `radial-gradient(circle at 30% 30%, #fef3c7, ${accent.secondary})`,
            boxShadow: `0 0 24px ${accent.glow}`,
          }}
        >
          <Disc className="w-5 h-5 text-slate-900/80" />
        </button>

        {/* Nav Items */}
        <nav className="flex flex-col items-center gap-2 w-full">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative w-full py-2.5 px-1 rounded-2xl flex flex-col items-center gap-1 transition-all duration-200 cursor-pointer group ${
                  active ? 'text-white' : 'text-white/55 hover:text-white/90'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="desktop-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-white/15 border border-white/20"
                    style={{
                      boxShadow: `0 0 20px -4px ${accent.glow}`,
                    }}
                  />
                )}
                <span className="relative z-10">{item.icon}</span>
                <span className="relative z-10 text-[10px] font-medium tracking-wider uppercase">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 text-[10px] text-white/35 tracking-widest uppercase">
          2027
        </div>
      </aside>

      {/* Mobile / Tablet Bottom Floating Pill Bar (Video 1) */}
      <nav className="lg:hidden fixed bottom-3 left-2.5 right-2.5 z-40 rounded-[28px] glass-card px-1.5 py-1.5 flex items-center justify-between overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative flex-1 min-w-0 flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-2xl transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-white/55'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="mobile-nav-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-white/15 border border-white/20"
                  style={{ boxShadow: `0 0 16px -4px ${accent.glow}` }}
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10 text-[9px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
