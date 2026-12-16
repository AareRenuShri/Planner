import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Plus,
  Trash2,
  BookOpen,
  Award,
  Heart,
  Wallet,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Clock,
  Dumbbell,
  Zap,
  Route,
} from 'lucide-react';
import { PlannerState, TaskBucket } from '../../types/planner';
import { SleepArcDial } from '../widgets/SleepArcDial';
import { WaterGlassWidget } from '../widgets/WaterGlassWidget';
import { SlideToComplete } from '../widgets/SlideToComplete';
import { SupplementsWidget } from '../widgets/SupplementsWidget';
import { EnergySliderWidget } from '../widgets/EnergySliderWidget';
import { getTodayISO } from '../../data/initialData';

interface TodayViewProps {
  state: PlannerState;
  accentColor: string;
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, bucket: TaskBucket, time?: string) => void;
  onDeleteTask: (id: string) => void;
  onUpdateSleep: (patch: Partial<PlannerState['sleep']>) => void;
  onSetWater: (glasses: number) => void;
  onToggleSupplement: (id: string) => void;
  onAddSupplement: (name: string, dosage: string, time: string) => void;
  onSetPagesToday: (pages: number) => void;
  onIncrementDaysWithout: (id: string) => void;
  onAddDaysWithout: (label: string) => void;
  onTouchPerson: (id: string) => void;
  onAddTransaction: (title: string, amount: number, type: 'expense' | 'income') => void;
  onSetEnergy: (val: number) => void;
  onToggleWorkoutToday: () => void;
}

const BUCKET_META: { key: TaskBucket; label: string; icon: React.ReactNode }[] = [
  { key: 'morning', label: 'Morning', icon: <Sun className="w-3.5 h-3.5 text-amber-200" /> },
  { key: 'afternoon', label: 'Afternoon', icon: <Clock className="w-3.5 h-3.5 text-sky-200" /> },
  { key: 'evening', label: 'Evening', icon: <Sunset className="w-3.5 h-3.5 text-rose-200" /> },
  { key: 'anytime', label: 'Anytime', icon: <Moon className="w-3.5 h-3.5 text-violet-200" /> },
];

export const TodayView: React.FC<TodayViewProps> = ({
  state,
  accentColor,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onUpdateSleep,
  onSetWater,
  onToggleSupplement,
  onAddSupplement,
  onSetPagesToday,
  onIncrementDaysWithout,
  onAddDaysWithout,
  onTouchPerson,
  onAddTransaction,
  onSetEnergy,
  onToggleWorkoutToday,
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskBucket, setNewTaskBucket] = useState<TaskBucket>('morning');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [newStreakLabel, setNewStreakLabel] = useState('');
  const holdTimerRef = useRef<number | null>(null);

  const today = getTodayISO();
  const completedCount = state.tasks.filter((t) => t.completed).length;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(newTaskTitle.trim(), newTaskBucket, newTaskTime || undefined);
    setNewTaskTitle('');
    setNewTaskTime('');
  };

  // Hold + to speed up reading counter (Video 5)
  const startHoldReading = () => {
    onSetPagesToday(state.reading.pagesToday + 1);
    holdTimerRef.current = window.setInterval(() => {
      onSetPagesToday(state.reading.pagesToday + 1);
    }, 180);
  };
  const stopHoldReading = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const totalSpent = state.finances.transactions
    .filter((t) => t.type === 'expense')
    .reduce((a, b) => a + b.amount, 0);
  const remainingBudget = state.finances.monthlyBudget - totalSpent;

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(txAmount);
    if (!txTitle.trim() || isNaN(amt) || amt <= 0) return;
    onAddTransaction(txTitle.trim(), amt, 'expense');
    setTxTitle('');
    setTxAmount('');
  };

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/55 font-semibold">
            Your Day • {today}
          </p>
          <h1 className="text-2xl font-bold text-white mt-0.5">
            {completedCount} of {state.tasks.length} tasks complete
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full glass-card-subtle text-xs text-white/85">
            Energy: <strong>{state.energyToday}%</strong>
          </span>
          <span className="px-3 py-1.5 rounded-full glass-card-subtle text-xs text-white/85">
            Water: <strong>{state.waterGlasses}/{state.waterGoal}</strong>
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Your Day Timeline & Slide-to-Complete (Video 1 & 5) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="glass-card rounded-[28px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white">Your day</h2>
              <span className="text-xs text-white/55">
                {Math.round((completedCount / Math.max(1, state.tasks.length)) * 100)}% done
              </span>
            </div>

            {/* Add Task Form */}
            <form onSubmit={handleAddTask} className="flex flex-wrap gap-2 mb-5">
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a task for today..."
                className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white/35"
              />
              <select
                value={newTaskBucket}
                onChange={(e) => setNewTaskBucket(e.target.value as TaskBucket)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none"
              >
                <option value="morning" className="bg-slate-900">Morning</option>
                <option value="afternoon" className="bg-slate-900">Afternoon</option>
                <option value="evening" className="bg-slate-900">Evening</option>
                <option value="anytime" className="bg-slate-900">Anytime</option>
              </select>
              <input
                type="time"
                value={newTaskTime}
                onChange={(e) => setNewTaskTime(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>

            {/* Time Buckets */}
            <div className="space-y-4">
              {BUCKET_META.map((b) => {
                const bucketTasks = state.tasks.filter((t) => t.bucket === b.key);
                if (bucketTasks.length === 0) return null;

                return (
                  <div key={b.key} className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      {b.icon}
                      <span>{b.label}</span>
                    </div>
                    <div className="space-y-2">
                      {bucketTasks.map((task) => (
                        <motion.div
                          layout
                          key={task.id}
                          className={`rounded-2xl p-3.5 border transition-all ${
                            task.completed
                              ? 'bg-white/[0.04] border-white/10 opacity-75'
                              : 'bg-white/[0.08] border-white/15 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <button
                              onClick={() => onToggleTask(task.id)}
                              className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                            >
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-all ${
                                  task.completed
                                    ? 'bg-emerald-400 border-emerald-300 text-slate-900'
                                    : 'border-white/35 bg-white/5'
                                }`}
                              >
                                {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-medium truncate ${
                                    task.completed ? 'line-through text-white/50' : 'text-white'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                {(task.time || task.subtitle) && (
                                  <p className="text-[11px] text-white/50 truncate">
                                    {task.time ? `${task.time} • ` : ''}
                                    {task.subtitle || task.duration}
                                  </p>
                                )}
                              </div>
                            </button>

                            <button
                              onClick={() => onDeleteTask(task.id)}
                              className="p-1.5 rounded-lg text-white/35 hover:text-rose-300 hover:bg-white/10 transition-colors cursor-pointer"
                              title="Delete task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {task.slideToComplete && (
                            <div className="mt-3">
                              <SlideToComplete
                                completed={task.completed}
                                onToggle={() => onToggleTask(task.id)}
                                label="slide to complete"
                              />
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Supplements (Video 1 & 5) */}
          <SupplementsWidget
            supplements={state.supplements}
            onToggle={onToggleSupplement}
            onAdd={onAddSupplement}
          />

          {/* Days Without + Medals (Video 1, 3, 5) */}
          <div className="glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-200" />
                <h3 className="text-sm font-semibold text-white">Days Without & Medals</h3>
              </div>
              <span className="text-[11px] text-white/55">Tap +1d to log today</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {state.daysWithout.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onIncrementDaysWithout(item.id)}
                  className="px-3.5 py-2 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center gap-2 transition-all cursor-pointer active:scale-95"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  <span className="text-xs font-medium text-white">{item.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold text-amber-100 tabular-nums">
                    {item.days}d
                  </span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newStreakLabel.trim()) return;
                onAddDaysWithout(newStreakLabel.trim());
                setNewStreakLabel('');
              }}
              className="flex gap-2"
            >
              <input
                value={newStreakLabel}
                onChange={(e) => setNewStreakLabel(e.target.value)}
                placeholder="+ Add custom streak (e.g. Caffeine-free)"
                className="flex-1 px-3 py-1.5 rounded-xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs text-white cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Right: Energy Today, Sleep, Water, Move my body, Reading, Finances, People I Love */}
        <div className="lg:col-span-5 space-y-5">
          <EnergySliderWidget
            energyToday={state.energyToday}
            weeklyEnergy={state.weeklyEnergy}
            onChange={onSetEnergy}
            accentColor={accentColor}
            mode="slider"
          />

          <SleepArcDial
            sleep={state.sleep}
            onUpdate={onUpdateSleep}
            accentColor={accentColor}
          />

          <WaterGlassWidget
            glasses={state.waterGlasses}
            goal={state.waterGoal}
            onChange={onSetWater}
          />

          {/* Move my body Daily Workout Card */}
          <div className="glass-card rounded-[26px] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-rose-300/20 flex items-center justify-center">
                  <Dumbbell className="w-4 h-4 text-rose-200" />
                </div>
                <h3 className="text-sm font-semibold text-white">Move my body</h3>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-white/75">
                Daily Workout
              </span>
            </div>
            <p className="text-xs text-white/55">
              Goal: Daily workout • 7,500 steps a day
            </p>
            <p className="text-base font-semibold text-white tracking-wide">Workout</p>
            <SlideToComplete
              completed={(state.workoutCompletedDates || []).includes(today)}
              onToggle={onToggleWorkoutToday}
              label="slide to complete"
            />
            <div className="flex items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onAddTask('15-min quick workout', 'anytime')}
                className="text-xs text-white/75 hover:text-white underline underline-offset-4 flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" /> Quick workout
              </button>
              <button
                type="button"
                onClick={() => onAddTask('7,500 steps evening walk', 'evening')}
                className="text-xs text-white/75 hover:text-white underline underline-offset-4 flex items-center gap-1 cursor-pointer"
              >
                <Route className="w-3.5 h-3.5" /> My route
              </button>
            </div>
          </div>

          {/* Reading Widget (Video 3 & 5) */}
          <div className="glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-violet-200" />
                <h3 className="text-sm font-semibold text-white">Reading</h3>
              </div>
              <span className="text-[11px] text-white/55">
                Goal {state.reading.dailyGoal} pages
              </span>
            </div>

            <div className="flex items-center justify-between my-3">
              <button
                onClick={() => onSetPagesToday(state.reading.pagesToday - 1)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-lg font-semibold text-white cursor-pointer"
              >
                −
              </button>
              <div className="text-center">
                <p className="text-3xl font-bold text-white tabular-nums">
                  {state.reading.pagesToday}
                </p>
                <p className="text-[11px] text-white/55">pages today</p>
              </div>
              <button
                onMouseDown={startHoldReading}
                onMouseUp={stopHoldReading}
                onMouseLeave={stopHoldReading}
                onTouchStart={startHoldReading}
                onTouchEnd={stopHoldReading}
                className="w-10 h-10 rounded-full bg-white/18 hover:bg-white/28 border border-white/25 text-lg font-semibold text-white cursor-pointer active:scale-95"
                title="Hold + to speed up"
              >
                +
              </button>
            </div>

            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    (state.reading.pagesToday / state.reading.dailyGoal) * 100
                  )}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
            <p className="text-[10px] text-white/45 text-center mt-2">
              Currently reading: {state.reading.books[0]?.title}
            </p>
          </div>

          {/* Money / Finances Card (Video 3 — INR ₹2,500 allowance) */}
          <div className="glass-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-200" />
                <h3 className="text-sm font-semibold text-white">Finances</h3>
              </div>
              <span className="text-[11px] text-white/55 tabular-nums">
                ₹{totalSpent.toLocaleString('en-IN')} spent
              </span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              ₹{remainingBudget.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-white/55 ml-1.5">
                remaining of ₹{state.finances.monthlyBudget.toLocaleString('en-IN')}
              </span>
            </p>

            <form onSubmit={handleAddExpense} className="flex gap-2 mt-3">
              <input
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="Expense..."
                className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <input
                type="number"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="₹"
                className="w-16 px-2.5 py-1.5 rounded-xl bg-white/8 border border-white/12 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl accent-pill border text-xs text-white font-medium cursor-pointer"
              >
                Log
              </button>
            </form>
          </div>

          {/* People I Love (Video 3 & 5) */}
          <div className="glass-card rounded-[26px] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-4 h-4 text-rose-300" />
              <h3 className="text-sm font-semibold text-white">People I love</h3>
            </div>
            <div className="space-y-2">
              {state.people.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-white/[0.06] border border-white/10"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {person.name}
                    </p>
                    <p className="text-[10px] text-white/50">
                      Last connected: {person.lastContacted}
                    </p>
                  </div>
                  <button
                    onClick={() => onTouchPerson(person.id)}
                    className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-[10px] font-medium text-white cursor-pointer"
                  >
                    Checked in
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
