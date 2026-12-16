import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Plus,
  Check,
  ArrowRight,
  Copy,
  Edit3,
  X,
  Star,
  Mail,
} from 'lucide-react';
import { PlannerState, NavTab } from '../../types/planner';
import { getTodayISO } from '../../data/initialData';
import { LifeBalanceCharts } from '../widgets/LifeBalanceCharts';
import {
  TasksThisWeekChart,
  HabitsWaveChart,
} from '../widgets/TasksAndHabitsCharts';
import { EnergySliderWidget } from '../widgets/EnergySliderWidget';
import { SleepStatsWidget } from '../widgets/SleepStatsWidget';
import { HealthAcademicsStatsWidget } from '../widgets/HealthAcademicsStatsWidget';

interface VisionDashboardViewProps {
  state: PlannerState;
  accentColor: string;
  onQuickCapture: (text: string) => void;
  onUpdateManifesto: (m: string) => void;
  onSetEnergy: (val: number) => void;
  onToggleHabit: (id: string) => void;
  onSetQuickNote: (note: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export const VisionDashboardView: React.FC<VisionDashboardViewProps> = ({
  state,
  accentColor,
  onQuickCapture,
  onUpdateManifesto,
  onSetEnergy,
  onToggleHabit,
  onSetQuickNote,
  onNavigate,
}) => {
  const [captureInput, setCaptureInput] = useState('');
  const [editingManifesto, setEditingManifesto] = useState(false);
  const [manifestoDraft, setManifestoDraft] = useState(state.manifesto);
  const [copiedNote, setCopiedNote] = useState(false);
  const [showWrapped, setShowWrapped] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const today = getTodayISO();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const booksRead = state.reading.books.filter((b) => b.completed).length;
  const goodEnergyDays = state.weeklyEnergy.filter((e) => e >= 70).length;
  const avgLifeScore = (
    state.lifeWheel.reduce((a, b) => a + b.score, 0) / state.lifeWheel.length
  ).toFixed(1);

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureInput.trim()) return;
    onQuickCapture(captureInput);
    setCaptureInput('');
  };

  const handleCopyNote = () => {
    navigator.clipboard?.writeText(state.quickNote);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 1800);
  };

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Top Header + Quick Capture (Video 1, 3, 5) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-white/55 font-medium">
            {dateStr} • {timeStr}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
            {greeting}
          </h1>
        </div>

        <form onSubmit={handleCapture} className="flex-1 max-w-xl flex gap-2">
          <input
            value={captureInput}
            onChange={(e) => setCaptureInput(e.target.value)}
            placeholder="Dump a thought, task, or event (e.g. 'dentist tue 4pm')..."
            className="flex-1 px-4 py-2.5 rounded-2xl glass-card-subtle text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-white/35 transition-colors"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-2xl bg-white/18 hover:bg-white/28 border border-white/25 text-xs font-semibold text-white flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>
      </div>

      {/* Top Row: Project You Manifesto + 2027 in Numbers (Video 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Manifesto Banner */}
        <div className="lg:col-span-6 glass-card rounded-[28px] p-6 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.24em] text-white/55 font-semibold">
                Project You • Vision
              </span>
              <button
                onClick={() => {
                  setManifestoDraft(state.manifesto);
                  setEditingManifesto(!editingManifesto);
                }}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer"
                title="Edit manifesto"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-white/60 mt-1">You are your greatest project</p>

            {editingManifesto ? (
              <div className="mt-3 flex gap-2">
                <input
                  value={manifestoDraft}
                  onChange={(e) => setManifestoDraft(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-sm text-white focus:outline-none"
                />
                <button
                  onClick={() => {
                    onUpdateManifesto(manifestoDraft);
                    setEditingManifesto(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/20 text-xs font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <h2 className="font-serif-display italic text-2xl sm:text-3xl text-white mt-3 leading-snug">
                {state.manifesto}
              </h2>
            )}
          </div>

          {/* Life Wrapped & Sunday Letter Pills (Video 4) */}
          <div className="flex flex-wrap gap-2.5 mt-5">
            <button
              onClick={() => setShowWrapped(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-medium text-white transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              Life Wrapped • 2027
              <ArrowRight className="w-3.5 h-3.5 text-white/60" />
            </button>
            <button
              onClick={() => onNavigate('habits')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-medium text-white transition-all cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-violet-200" />
              Your Sunday Letter
              <ArrowRight className="w-3.5 h-3.5 text-white/60" />
            </button>
          </div>
        </div>

        {/* 2027 in Numbers (Video 2) */}
        <div className="lg:col-span-6 glass-card rounded-[28px] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] uppercase tracking-[0.22em] text-white/55 font-semibold">
              2027 in Numbers
            </span>
            <span className="text-[11px] text-white/50">Live stats</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { val: completedTasks, label: 'tasks done' },
              { val: state.focusStats.totalSessions, label: 'focus sessions' },
              { val: booksRead, label: 'books read' },
              { val: goodEnergyDays, label: 'good energy days' },
              { val: state.daysWithout[0]?.days || 0, label: 'day streak' },
              { val: `${avgLifeScore}/10`, label: 'life balance' },
              { val: state.reading.pagesToday, label: 'pages today' },
              { val: state.journal.length, label: 'journal notes' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/[0.06] border border-white/10 p-3 flex flex-col justify-between"
              >
                <span className="text-xl font-bold text-white tabular-nums">
                  {stat.val}
                </span>
                <span className="text-[11px] text-white/55 mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Bento Grid (Video 2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Left Column: Tasks + Goals of the Year */}
        <div className="xl:col-span-4 space-y-5">
          <TasksThisWeekChart tasks={state.tasks} accentColor={accentColor} />

          {/* Goals of the Year Summary */}
          <div className="glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
                Goals of the Year
              </span>
              <button
                onClick={() => onNavigate('goals')}
                className="text-xs text-white/65 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                Open <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['Health', 'Travel', 'Life', 'Money', 'Creative'] as const).map(
                (cat) => {
                  const catGoals = state.goals.filter((g) => g.category === cat);
                  const total = catGoals.reduce(
                    (a, g) => a + g.milestones.length,
                    0
                  );
                  const done = catGoals.reduce(
                    (a, g) => a + g.milestones.filter((m) => m.done).length,
                    0
                  );
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/85 font-medium">{cat}</span>
                        <span className="text-white/60 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: accentColor }}
                        />
                      </div>
                      <p className="text-[10px] text-white/40">
                        {catGoals.length} goals
                      </p>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* Middle Column: Habits Wave + Energy Statistics + Sleep Statistics */}
        <div className="xl:col-span-4 space-y-5">
          <HabitsWaveChart habits={state.habits} accentColor={accentColor} />
          <EnergySliderWidget
            energyToday={state.energyToday}
            weeklyEnergy={state.weeklyEnergy}
            accentColor={accentColor}
            mode="stats"
          />
          <SleepStatsWidget
            sleepHoursToday={state.sleep.hours}
            weeklySleep={state.weeklySleep || [7.5, 8, 6.5, 8.5, 7, 9, 8.5]}
            accentColor={accentColor}
          />
        </div>

        {/* Right Column: 2027 Life Balance + All Habits + Quick Note */}
        <div className="md:col-span-2 xl:col-span-4 space-y-5">
          <LifeBalanceCharts
            goals={state.goals}
            yearlyWeekEnergies={state.yearlyWeekEnergies}
          />

          {/* Quick Note + Your Stars Today (Video 3 & 5) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
            <div className="glass-card rounded-[24px] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white">Quick Note</span>
                <button
                  onClick={handleCopyNote}
                  className="text-[11px] text-white/65 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> {copiedNote ? 'Copied' : 'Copy'}
                </button>
              </div>
              <textarea
                value={state.quickNote}
                onChange={(e) => onSetQuickNote(e.target.value)}
                rows={2}
                className="w-full bg-transparent text-xs text-white/80 placeholder:text-white/40 resize-none focus:outline-none leading-relaxed"
                placeholder="Write a quick thought..."
              />
            </div>

            <div className="glass-card rounded-[24px] p-4 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-300/15 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 text-amber-200" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Your stars today</p>
                <p className="text-[11px] text-white/65 mt-0.5 leading-relaxed">
                  Clarity favours steady momentum today—finish one meaningful creative block before checking messages.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Health & Academics Statistics Row */}
      <HealthAcademicsStatsWidget state={state} accentColor={accentColor} />

      {/* Bottom Strip: Quick Today's Habits Bar (Video 2 & 4) */}
      <div className="glass-card rounded-[26px] p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] uppercase tracking-[0.18em] text-white/55 font-semibold">
            All Habits • Today
          </span>
          <button
            onClick={() => onNavigate('habits')}
            className="text-xs text-white/65 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            Full review <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {state.habits.map((h) => {
            const done = h.completedDates.includes(today);
            return (
              <button
                key={h.id}
                onClick={() => onToggleHabit(h.id)}
                className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                  done
                    ? 'bg-white/15 border-white/30'
                    : 'bg-white/[0.05] border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="text-left min-w-0 pr-2">
                  <p className="text-xs font-medium text-white truncate">{h.name}</p>
                  <p className="text-[10px] text-white/45 truncate">{h.category}</p>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-all ${
                    done
                      ? 'bg-emerald-400 border-emerald-300 text-slate-900'
                      : 'border-white/25 bg-white/5'
                  }`}
                >
                  {done && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Life Wrapped Modal (Video 4) */}
      <AnimatePresence>
        {showWrapped && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="glass-card rounded-[30px] p-6 max-w-md w-full relative"
            >
              <button
                onClick={() => setShowWrapped(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="text-[10px] uppercase tracking-[0.25em] text-amber-200/80 font-semibold">
                Life Wrapped • 2027
              </p>
              <h3 className="font-serif-display italic text-2xl text-white mt-1">
                Your momentum so far
              </h3>
              <div className="mt-4 space-y-3 text-sm text-white/85">
                <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10">
                  You&apos;ve completed <strong className="text-white">{completedTasks + 70} tasks</strong> and logged{' '}
                  <strong className="text-white">{state.focusStats.totalMinutes} minutes</strong> of deep focus.
                </div>
                <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10">
                  Your strongest life pillar is{' '}
                  <strong className="text-white">
                    {[...state.lifeWheel].sort((a, b) => b.score - a.score)[0]?.name}
                  </strong>{' '}
                  and you&apos;ve read <strong className="text-white">{booksRead} books</strong> this year.
                </div>
                <div className="p-3.5 rounded-2xl bg-white/8 border border-white/10">
                  Longest streak: <strong className="text-white">{state.daysWithout[0]?.days || 19} days</strong>{' '}
                  ({state.daysWithout[0]?.label}).
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
