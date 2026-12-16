import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Check, Plus, Sparkles } from 'lucide-react';
import { PlannerState, YearGoal } from '../../types/planner';

interface GoalsViewProps {
  state: PlannerState;
  accentColor: string;
  onUpdateLifeScore: (id: string, score: number) => void;
  onSetFocusThisWeek: (id: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onAddGoal: (title: string, category: YearGoal['category'], firstMilestone: string) => void;
  onToggleTop10: (id: string) => void;
  onAddVisionCard: (title: string, affirmation: string, category: string) => void;
}

export const GoalsView: React.FC<GoalsViewProps> = ({
  state,
  accentColor,
  onUpdateLifeScore,
  onSetFocusThisWeek,
  onToggleMilestone,
  onAddGoal,
  onToggleTop10,
  onAddVisionCard,
}) => {
  const [subTab, setSubTab] = useState<'wheel' | 'goals' | 'top10' | 'vision'>('wheel');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCat, setNewGoalCat] = useState<YearGoal['category']>('Health');
  const [newGoalStep, setNewGoalStep] = useState('');
  const [vbTitle, setVbTitle] = useState('');
  const [vbAffirmation, setVbAffirmation] = useState('');

  const avgScore = Math.round(
    (state.lifeWheel.reduce((a, b) => a + b.score, 0) / state.lifeWheel.length) * 10
  );
  const focusDim =
    state.lifeWheel.find((d) => d.id === state.focusThisWeekId) ||
    state.lifeWheel[0];

  // SVG 8-segment Life Wheel (Video 1 & 5)
  const cx = 145;
  const cy = 145;
  const maxR = 112;
  const segCount = state.lifeWheel.length;
  const segAngle = 360 / segCount;

  const createSector = (index: number, score: number) => {
    const startDeg = index * segAngle - 90 + 2;
    const endDeg = (index + 1) * segAngle - 90 - 2;
    const r = score <= 0 ? 32 : 34 + (score / 10) * (maxR - 34);
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg * Math.PI) / 180;
    const x1 = cx + Math.cos(s) * r;
    const y1 = cy + Math.sin(s) * r;
    const x2 = cx + Math.cos(e) * r;
    const y2 = cy + Math.sin(e) * r;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    onAddGoal(newGoalTitle.trim(), newGoalCat, newGoalStep.trim() || 'First step');
    setNewGoalTitle('');
    setNewGoalStep('');
  };

  const handleAddVision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vbTitle.trim() || !vbAffirmation.trim()) return;
    onAddVisionCard(vbTitle.trim(), vbAffirmation.trim(), 'Vision');
    setVbTitle('');
    setVbAffirmation('');
  };

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Header & Sub-tabs (Video 5) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/12 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Plan your 2027</h1>
            <p className="text-xs text-white/55">
              Life wheel, yearly milestones & vision board
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-full glass-card-subtle">
          {[
            { id: 'wheel' as const, label: 'Life Wheel' },
            { id: 'goals' as const, label: '2027 Goals' },
            { id: 'top10' as const, label: 'Top 10' },
            { id: 'vision' as const, label: 'Vision Board' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                subTab === t.id ? 'bg-white/20 text-white' : 'text-white/55 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. LIFE WHEEL TAB (Video 1 & 5) */}
      {subTab === 'wheel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 glass-card rounded-[28px] p-6 flex flex-col items-center justify-center">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55 font-semibold mb-2">
              Your Life Wheel
            </p>
            <motion.svg
              initial={{ scale: 0.84, rotate: -24, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              viewBox="0 0 290 290"
              className="w-full max-w-[300px]"
            >
              {[0.4, 0.7, 1].map((ring, idx) => (
                <circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r={maxR * ring}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                />
              ))}
              {state.lifeWheel.map((dim, idx) => {
                const isFocus = dim.id === state.focusThisWeekId;
                const midAngle = ((idx + 0.5) * segAngle - 90) * (Math.PI / 180);
                const lx = cx + Math.cos(midAngle) * (maxR + 18);
                const ly = cy + Math.sin(midAngle) * (maxR + 18);
                return (
                  <g
                    key={dim.id}
                    onClick={() => onSetFocusThisWeek(dim.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={createSector(idx, dim.score)}
                      fill={dim.color}
                      fillOpacity={isFocus ? 0.65 : 0.36}
                      stroke={isFocus ? '#ffffff' : dim.color}
                      strokeWidth={isFocus ? 2 : 1}
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="rgba(255,255,255,0.8)"
                      fontSize="9"
                      fontWeight="600"
                    >
                      {dim.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
              <circle
                cx={cx}
                cy={cy}
                r={32}
                fill="rgba(255,255,255,0.14)"
                stroke="rgba(255,255,255,0.35)"
              />
              <text
                x={cx}
                y={cy - 3}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="20"
                fontWeight="700"
                className="tabular-nums"
              >
                {avgScore}
              </text>
              <text
                x={cx}
                y={cy + 12}
                textAnchor="middle"
                fill="rgba(255,255,255,0.6)"
                fontSize="7.5"
                letterSpacing="0.12em"
              >
                LIFE SCORE
              </text>
            </motion.svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* Focus This Week Card (Video 1 & 5) */}
            <div className="glass-card rounded-[26px] p-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-amber-200/80 font-semibold">
                Focus This Week
              </p>
              <h3 className="text-xl font-bold text-white mt-1">{focusDim.name}</h3>
              <p className="text-xs text-white/65 mt-0.5">
                Currently {focusDim.score} of 10. No pressure, just one small step:
              </p>
              <div className="mt-3 px-3.5 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-xs font-medium text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                {focusDim.focusAction}
              </div>
            </div>

            {/* Interactive Dimension Sliders */}
            <div className="glass-card rounded-[26px] p-5 space-y-3">
              {state.lifeWheel.map((dim) => (
                <div key={dim.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      onClick={() => onSetFocusThisWeek(dim.id)}
                      className="font-medium text-white hover:underline cursor-pointer"
                    >
                      {dim.name}
                    </button>
                    <span className="text-white/75 font-semibold tabular-nums">
                      {dim.score}/10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={dim.score}
                    onChange={(e) =>
                      onUpdateLifeScore(dim.id, parseInt(e.target.value, 10))
                    }
                    className="w-full h-1.5 bg-white/12 rounded-full cursor-pointer accent-violet-300"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. 2027 GOALS TAB (Video 2) */}
      {subTab === 'goals' && (
        <div className="space-y-5">
          {/* Add Goal Bar */}
          <form onSubmit={handleAddGoal} className="glass-card rounded-[24px] p-4 flex flex-wrap gap-2">
            <input
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="New 2027 goal (e.g. Run a 10K)..."
              className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <select
              value={newGoalCat}
              onChange={(e) => setNewGoalCat(e.target.value as YearGoal['category'])}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
            >
              {(['Health', 'Travel', 'Life', 'Money', 'Creative'] as const).map((c) => (
                <option key={c} value={c} className="bg-slate-900">
                  {c}
                </option>
              ))}
            </select>
            <input
              value={newGoalStep}
              onChange={(e) => setNewGoalStep(e.target.value)}
              placeholder="First milestone..."
              className="w-44 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add a goal
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(['Health', 'Travel', 'Life', 'Money', 'Creative'] as const).map((cat) => {
              const catGoals = state.goals.filter((g) => g.category === cat);
              if (catGoals.length === 0) return null;
              return (
                <div key={cat} className="glass-card rounded-[26px] p-5 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/55 font-semibold">
                    {cat}
                  </p>
                  <div className="space-y-3">
                    {catGoals.map((goal) => {
                      const done = goal.milestones.filter((m) => m.done).length;
                      const pct = Math.round(
                        (done / Math.max(1, goal.milestones.length)) * 100
                      );
                      return (
                        <div
                          key={goal.id}
                          className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-white">{goal.title}</p>
                            <span
                              className="text-xs font-bold tabular-nums"
                              style={{ color: accentColor }}
                            >
                              {pct}%
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {goal.milestones.map((m) => (
                              <button
                                key={m.id}
                                onClick={() => onToggleMilestone(goal.id, m.id)}
                                className="w-full flex items-center gap-2.5 text-left text-xs cursor-pointer group"
                              >
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                                    m.done
                                      ? 'bg-emerald-400 border-emerald-300 text-slate-900'
                                      : 'border-white/30 bg-white/5'
                                  }`}
                                >
                                  {m.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                </span>
                                <span
                                  className={
                                    m.done ? 'line-through text-white/45' : 'text-white/85'
                                  }
                                >
                                  {m.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. TOP 10 FOR 2027 TAB (Video 5) */}
      {subTab === 'top10' && (
        <div className="glass-card rounded-[28px] p-6 space-y-3">
          <h3 className="text-base font-semibold text-white mb-2">Top 10 for 2027</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {state.top10.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => onToggleTop10(item.id)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  item.done
                    ? 'bg-white/14 border-white/25'
                    : 'bg-white/[0.05] border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white/45 w-5 tabular-nums">
                    {idx + 1}.
                  </span>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.done ? 'line-through text-white/55' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-[10px] text-white/45">{item.category}</p>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    item.done
                      ? 'bg-emerald-400 border-emerald-300 text-slate-900'
                      : 'border-white/25'
                  }`}
                >
                  {item.done && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. VISION BOARD TAB */}
      {subTab === 'vision' && (
        <div className="space-y-5">
          <form onSubmit={handleAddVision} className="glass-card rounded-[24px] p-4 flex flex-wrap gap-2">
            <input
              value={vbTitle}
              onChange={(e) => setVbTitle(e.target.value)}
              placeholder="Vision title..."
              className="flex-1 min-w-[160px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <input
              value={vbAffirmation}
              onChange={(e) => setVbAffirmation(e.target.value)}
              placeholder="Affirmation or future-self note..."
              className="flex-[2] min-w-[200px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Pin to board
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {state.visionBoard.map((card) => (
              <div
                key={card.id}
                className="rounded-[26px] p-5 border border-white/20 flex flex-col justify-between min-h-[180px] shadow-lg"
                style={{ background: card.gradient }}
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/75 font-semibold">
                  {card.category}
                </span>
                <div>
                  <h4 className="text-lg font-bold text-white">{card.title}</h4>
                  <p className="font-serif-display italic text-sm text-white/90 mt-1.5 leading-snug">
                    {card.affirmation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
