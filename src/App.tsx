import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavTab } from './types/planner';
import { usePlannerStore } from './store/usePlannerStore';
import { ACCENT_PRESETS, THEME_PRESETS } from './data/themes';
import { IntroVortex } from './components/IntroVortex';
import { Sidebar } from './components/Sidebar';
import { VisionDashboardView } from './components/views/VisionDashboardView';
import { TodayView } from './components/views/TodayView';
import { WeekCalendarView } from './components/views/WeekCalendarView';
import { HabitsView } from './components/views/HabitsView';
import { GoalsView } from './components/views/GoalsView';
import { FinanceView } from './components/views/FinanceView';
import { JournalView } from './components/views/JournalView';
import { LookView } from './components/views/LookView';
import { getTodayISO } from './data/initialData';

export function App() {
  const store = usePlannerStore();
  const { state } = store;
  const [activeTab, setActiveTab] = useState<NavTab>('vision');
  const [showIntro, setShowIntro] = useState(!state.introSeen);

  const theme = THEME_PRESETS[state.look.theme];
  const accent = ACCENT_PRESETS[state.look.accent];

  const handleDismissIntro = () => {
    setShowIntro(false);
    store.setIntroSeen(true);
  };

  return (
    <div
      className="min-h-screen w-full relative overflow-x-hidden text-white transition-all duration-500"
      style={
        {
          background: theme.bgGradient,
          '--glass-blur': `${state.look.blur}px`,
          '--glass-opacity': state.look.glassOpacity / 100,
          '--accent-primary': accent.primary,
          '--accent-secondary': accent.secondary,
          '--accent-glow': accent.glow,
        } as React.CSSProperties
      }
    >
      {/* Ambient Glowing Orbs */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ filter: `brightness(${state.look.brightness}%)` }}
      >
        <div
          className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full blur-[110px] animate-orb-slow"
          style={{ background: theme.orb1 }}
        />
        <div
          className="absolute top-1/3 -right-24 w-[440px] h-[440px] rounded-full blur-[120px] animate-orb-reverse"
          style={{ background: theme.orb2 }}
        />
        <div
          className="absolute -bottom-24 left-1/3 w-[420px] h-[420px] rounded-full blur-[110px] animate-orb-slow transition-colors duration-700"
          style={{ background: accent.glow }}
        />
        <div
          className="absolute inset-0 bg-black pointer-events-none transition-opacity"
          style={{ opacity: state.look.dimming / 100 }}
        />
      </div>

      {/* Animated Vortex -> Orb -> Circular Wheel Intro (Video 2) */}
      <AnimatePresence>
        {showIntro && (
          <IntroVortex
            onSelectTab={(tab) => setActiveTab(tab)}
            onDismiss={handleDismissIntro}
          />
        )}
      </AnimatePresence>

      {/* Main App Shell */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7 flex gap-6">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onReplayIntro={() => setShowIntro(true)}
          accentId={state.look.accent}
        />

        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {activeTab === 'vision' && (
                <VisionDashboardView
                  state={state}
                  accentColor={accent.secondary}
                  onQuickCapture={store.quickCapture}
                  onUpdateManifesto={store.updateManifesto}
                  onSetEnergy={store.setEnergyToday}
                  onToggleHabit={(id) => store.toggleHabitDate(id)}
                  onSetQuickNote={store.setQuickNote}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'today' && (
                <TodayView
                  state={state}
                  accentColor={accent.secondary}
                  onToggleTask={store.toggleTask}
                  onAddTask={(title, bucket, time) =>
                    store.addTask({
                      title,
                      bucket,
                      time,
                      priority: 'medium',
                      category: 'Life',
                      date: getTodayISO(),
                    })
                  }
                  onDeleteTask={store.deleteTask}
                  onUpdateSleep={store.updateSleep}
                  onSetWater={store.setWaterGlasses}
                  onToggleSupplement={store.toggleSupplement}
                  onAddSupplement={store.addSupplement}
                  onSetPagesToday={store.setPagesToday}
                  onIncrementDaysWithout={store.incrementDaysWithout}
                  onAddDaysWithout={store.addDaysWithout}
                  onTouchPerson={store.touchPerson}
                  onAddTransaction={(title, amount, type) =>
                    store.addTransaction({ title, amount, type, category: 'General' })
                  }
                  onSetEnergy={store.setEnergyToday}
                  onToggleWorkoutToday={store.toggleWorkoutToday}
                />
              )}

              {activeTab === 'week' && (
                <WeekCalendarView
                  events={state.events}
                  accentColor={accent.secondary}
                  onAddEvent={store.addEvent}
                  onDeleteEvent={store.deleteEvent}
                />
              )}

              {activeTab === 'habits' && (
                <HabitsView
                  state={state}
                  accentColor={accent.secondary}
                  onToggleHabit={store.toggleHabitDate}
                  onAddHabit={store.addHabit}
                  onDeleteHabit={store.deleteHabit}
                  onCompleteFocus={store.completeFocusSession}
                />
              )}

              {activeTab === 'goals' && (
                <GoalsView
                  state={state}
                  accentColor={accent.secondary}
                  onUpdateLifeScore={store.updateLifeWheelScore}
                  onSetFocusThisWeek={store.setFocusThisWeek}
                  onToggleMilestone={store.toggleGoalMilestone}
                  onAddGoal={store.addGoal}
                  onToggleTop10={store.toggleTop10}
                  onAddVisionCard={store.addVisionCard}
                />
              )}

              {activeTab === 'finance' && (
                <FinanceView
                  finances={state.finances}
                  accentColor={accent.secondary}
                  onAddTransaction={store.addTransaction}
                  onDeleteTransaction={store.deleteTransaction}
                  onUpdateAllowance={store.updateAllowance}
                  onUpdateSavingsGoal={store.updateSavingsGoal}
                />
              )}

              {activeTab === 'journal' && (
                <JournalView
                  state={state}
                  onAddJournal={store.addJournalEntry}
                  onAddPerson={store.addPerson}
                  onTouchPerson={store.touchPerson}
                  onAddMemory={store.addMemory}
                />
              )}

              {activeTab === 'look' && (
                <LookView
                  look={state.look}
                  onUpdate={store.updateLook}
                  onReplayIntro={() => setShowIntro(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
