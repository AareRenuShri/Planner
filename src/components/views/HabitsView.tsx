import React, { useState, useEffect } from 'react';
import { Check, Plus, Trash2, Play, Pause, RotateCcw, Timer } from 'lucide-react';
import { HabitItem, PlannerState } from '../../types/planner';
import { getLast7DaysISO, getTodayISO } from '../../data/initialData';

interface HabitsViewProps {
  state: PlannerState;
  accentColor: string;
  onToggleHabit: (id: string, date?: string) => void;
  onAddHabit: (habit: Omit<HabitItem, 'id' | 'completedDates'>) => void;
  onDeleteHabit: (id: string) => void;
  onCompleteFocus: (minutes: number) => void;
}

const CATEGORIES: HabitItem['category'][] = [
  'Health',
  'Mind',
  'Vitamins & Supplements',
  'Self-Care',
];

export const HabitsView: React.FC<HabitsViewProps> = ({
  state,
  accentColor,
  onToggleHabit,
  onAddHabit,
  onDeleteHabit,
  onCompleteFocus,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HabitItem['category']>('Mind');
  const [frequency, setFrequency] = useState('every day');

  // Focus / Study Timer state
  const [focusMins, setFocusMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onCompleteFocus(focusMins);
          return focusMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, focusMins, onCompleteFocus]);

  const weekDays = getLast7DaysISO();
  const today = getTodayISO();
  const currentMonth = today.slice(0, 7);

  // Compute live data across all 7 pillars for "YOUR WEEK, IN A LETTER"
  const totalHabitChecks = state.habits.reduce(
    (acc, h) => acc + h.completedDates.filter((d) => weekDays.includes(d)).length,
    0
  );
  const topHabit = [...state.habits].sort(
    (a, b) => b.completedDates.length - a.completedDates.length
  )[0];
  const lowestHabit = [...state.habits].sort(
    (a, b) => a.completedDates.length - b.completedDates.length
  )[0];

  const avgEnergy = Math.round(
    state.weeklyEnergy.reduce((a, b) => a + b, 0) / state.weeklyEnergy.length
  );
  const sleepArr = state.weeklySleep || [7.5, 8, 6.5, 8.5, 7, 9, 8.5];
  const avgSleep = (
    sleepArr.reduce((a, b) => a + b, 0) / Math.max(1, sleepArr.length)
  ).toFixed(1);
  const workoutDoneToday = (state.workoutCompletedDates || []).includes(today);
  const monthTx = state.finances.transactions.filter((t) =>
    t.date.startsWith(currentMonth)
  );
  const monthSpent = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((a, b) => a + b.amount, 0);
  const monthSaved = monthTx
    .filter((t) => t.type === 'savings')
    .reduce((a, b) => a + b.amount, 0);
  const monthRemaining = state.finances.monthlyBudget - monthSpent - monthSaved;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddHabit({
      name: name.trim(),
      category,
      frequency,
      targetPerWeek: frequency.includes('every') ? 7 : 4,
    });
    setName('');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Habits</h1>
          <p className="text-xs text-white/55">
            Your week in review • {totalHabitChecks} habit check-ins this week
          </p>
        </div>

        {/* Add Habit Form */}
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New habit..."
            className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as HabitItem['category'])}
            className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-slate-900">
                {c}
              </option>
            ))}
          </select>
          <input
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            placeholder="every day"
            className="w-28 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </form>
      </div>

      {/* Top Row: YOUR WEEK, IN A LETTER (Video 4) + Focus/Study Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-card rounded-[28px] p-6">
          <p className="text-[10px] uppercase tracking-[0.22em] text-white/55 font-semibold mb-2">
            Your Week, In A Letter
          </p>
          <p className="font-serif-display italic text-xl text-white/95 mb-3">
            Dear you,
          </p>
          <div className="space-y-2.5 text-sm text-white/80 leading-relaxed">
            <p>
              I&apos;ve been quietly watching your week across every pillar—you&apos;ve logged{' '}
              <strong className="text-white">{totalHabitChecks} habit check-ins</strong>,{' '}
              <strong className="text-white">{state.waterGlasses} of {state.waterGoal} glasses</strong>{' '}
              of water today, and <strong className="text-white">{state.reading.pagesToday} of {state.reading.dailyGoal} pages</strong>{' '}
              read. Your consistency with{' '}
              <strong className="text-white">{topHabit?.name || 'your core routines'}</strong>{' '}
              is building real, quiet confidence.
            </p>
            <p>
              Your body has been averaging <strong className="text-white">{avgSleep}h of sleep</strong>{' '}
              with <strong className="text-white">{avgEnergy}% weekly energy</strong> (currently{' '}
              <strong className="text-white">{state.energyToday}%</strong> today), and your daily workout is{' '}
              <strong className="text-white">
                {workoutDoneToday ? 'completed for today' : 'still waiting for you whenever you are ready'}
              </strong>
              .{' '}
              {lowestHabit &&
                `"${lowestHabit.name}" got a little less space this week—not because you're behind, just pacing yourself.`}
            </p>
            <p>
              On the mindful money side, you&apos;ve spent{' '}
              <strong className="text-white">₹{monthSpent.toLocaleString('en-IN')}</strong> and saved{' '}
              <strong className="text-white">₹{monthSaved.toLocaleString('en-IN')}</strong> this month, leaving{' '}
              <strong className="text-white">₹{monthRemaining.toLocaleString('en-IN')}</strong> of your ₹
              {state.finances.monthlyBudget.toLocaleString('en-IN')} allowance. Keep choosing presence over rush.
            </p>
          </div>
        </div>

        {/* Focus / Study Timer */}
        <div className="lg:col-span-4 glass-card rounded-[28px] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-violet-200" />
              <h3 className="text-sm font-semibold text-white">Focus & Study</h3>
            </div>
            <span className="text-[11px] text-white/55">
              {state.focusStats.todaySessions} today
            </span>
          </div>

          <div className="text-center my-4">
            <p className="text-4xl font-bold text-white tabular-nums tracking-tight">
              {mm}:{ss}
            </p>
            <div className="flex justify-center gap-2 mt-3">
              {[15, 25, 45].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setRunning(false);
                    setFocusMins(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                    focusMins === m
                      ? 'bg-white/20 border-white/35 text-white'
                      : 'bg-white/5 border-white/10 text-white/55'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRunning(!running)}
              className="flex-1 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button
              onClick={() => {
                setRunning(false);
                setSecondsLeft(focusMins * 60);
              }}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/75 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Habit Cards with 7-day Segmented Bars (Video 4) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CATEGORIES.map((cat) => {
          const items = state.habits.filter((h) => h.category === cat);
          if (items.length === 0) return null;
          const doneToday = items.filter((h) => h.completedDates.includes(today)).length;

          return (
            <div key={cat} className="glass-card rounded-[26px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">{cat}</h3>
                <span className="text-xs text-white/55">
                  {doneToday} of {items.length} today
                </span>
              </div>

              <div className="space-y-4">
                {items.map((habit) => {
                  const weekCount = weekDays.filter((d) =>
                    habit.completedDates.includes(d)
                  ).length;

                  return (
                    <div
                      key={habit.id}
                      className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-white">{habit.name}</p>
                          <p className="text-[11px] text-white/45">{habit.frequency}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-white/70 tabular-nums">
                            {weekCount} of 7 days
                          </span>
                          <button
                            onClick={() => onDeleteHabit(habit.id)}
                            className="p-1 text-white/30 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* 7 Clickable Day Segments */}
                      <div className="grid grid-cols-7 gap-1.5">
                        {weekDays.map((iso, idx) => {
                          const done = habit.completedDates.includes(iso);
                          const dayLabel = ['M', 'T', 'W', 'T', 'F', 'S', 'S'][idx];
                          return (
                            <button
                              key={iso}
                              onClick={() => onToggleHabit(habit.id, iso)}
                              title={`Toggle ${iso}`}
                              className="flex flex-col items-center gap-1 cursor-pointer group"
                            >
                              <div
                                className="w-full h-2.5 rounded-full transition-all"
                                style={{
                                  backgroundColor: done
                                    ? accentColor
                                    : 'rgba(255,255,255,0.12)',
                                }}
                              />
                              <span className="text-[9px] text-white/45 group-hover:text-white">
                                {dayLabel}
                              </span>
                            </button>
                          );
                        })}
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
  );
};
