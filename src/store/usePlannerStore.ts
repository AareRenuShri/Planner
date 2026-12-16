import { useState, useEffect, useCallback } from 'react';
import {
  PlannerState,
  PlannerTask,
  HabitItem,
  CalendarEvent,
  JournalEntry,
  LookSettings,
  TaskBucket,
  YearGoal,
  FinanceTransaction,
  LovedPerson,
} from '../types/planner';
import { INITIAL_PLANNER_STATE, getTodayISO } from '../data/initialData';
import { parseNaturalEvent } from '../utils/parseNaturalEvent';

const STORAGE_KEY = 'project_you_ultimate_planner_v10';

declare global {
  interface Window {
    electronPlanner?: {
      readData: () => Promise<Partial<PlannerState> | null>;
      writeData: (data: PlannerState) => Promise<boolean>;
      getDataPath: () => Promise<string>;
      onExternalUpdate: (cb: (data: Partial<PlannerState>) => void) => () => void;
    };
  }
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...INITIAL_PLANNER_STATE, ...parsed };
      }
    } catch {
      // Fallback to initial state
    }
    return INITIAL_PLANNER_STATE;
  });

  useEffect(() => {
    const api = window.electronPlanner;
    if (!api) return;
    let mounted = true;

    api.readData().then((fileData) => {
      if (!mounted) return;
      if (fileData) {
        setState({ ...INITIAL_PLANNER_STATE, ...fileData });
      } else {
        api.writeData(state);
      }
    });

    const unsub = api.onExternalUpdate((fileData) => {
      setState({ ...INITIAL_PLANNER_STATE, ...fileData });
    });

    return () => {
      mounted = false;
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    window.electronPlanner?.writeData(state);
  }, [state]);

  const setIntroSeen = useCallback((seen: boolean) => {
    setState((s) => ({ ...s, introSeen: seen }));
  }, []);

  const updateLook = useCallback((patch: Partial<LookSettings>) => {
    setState((s) => ({ ...s, look: { ...s.look, ...patch } }));
  }, []);

  const updateManifesto = useCallback((manifesto: string) => {
    setState((s) => ({ ...s, manifesto }));
  }, []);

  // Tasks
  const toggleTask = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    }));
  }, []);

  const addTask = useCallback(
    (task: Omit<PlannerTask, 'id' | 'completed'>) => {
      const newTask: PlannerTask = {
        ...task,
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        completed: false,
      };
      setState((s) => ({ ...s, tasks: [newTask, ...s.tasks] }));
    },
    []
  );

  const editTask = useCallback((id: string, patch: Partial<PlannerTask>) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  }, []);

  // Habits
  const toggleHabitDate = useCallback((habitId: string, date: string = getTodayISO()) => {
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(date);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== date)
            : [...h.completedDates, date],
        };
      }),
    }));
  }, []);

  const addHabit = useCallback((habit: Omit<HabitItem, 'id' | 'completedDates'>) => {
    setState((s) => ({
      ...s,
      habits: [
        ...s.habits,
        { ...habit, id: `h_${Date.now()}`, completedDates: [] },
      ],
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
  }, []);

  // Supplements
  const toggleSupplement = useCallback((id: string) => {
    const today = getTodayISO();
    setState((s) => ({
      ...s,
      supplements: s.supplements.map((sup) => {
        if (sup.id !== id) return sup;
        const taken = sup.takenDates.includes(today);
        return {
          ...sup,
          takenDates: taken
            ? sup.takenDates.filter((d) => d !== today)
            : [...sup.takenDates, today],
        };
      }),
    }));
  }, []);

  const addSupplement = useCallback((name: string, dosage: string, time: string) => {
    const colors = ['#a78bfa', '#fbbf24', '#38bdf8', '#34d399', '#f472b6'];
    setState((s) => ({
      ...s,
      supplements: [
        ...s.supplements,
        {
          id: `sup_${Date.now()}`,
          name,
          dosage,
          time,
          color: colors[s.supplements.length % colors.length],
          takenDates: [],
        },
      ],
    }));
  }, []);

  // Water & Meals
  const setWaterGlasses = useCallback((glasses: number) => {
    setState((s) => ({ ...s, waterGlasses: Math.max(0, Math.min(12, glasses)) }));
  }, []);

  const toggleVeggies = useCallback(() => {
    setState((s) => ({ ...s, veggiesWithLunch: !s.veggiesWithLunch }));
  }, []);

  const addMeal = useCallback((name: string, type: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState((s) => ({
      ...s,
      meals: [...s.meals, { id: `m_${Date.now()}`, name, time, type, healthy: true }],
    }));
  }, []);

  // Sleep
  const updateSleep = useCallback((patch: Partial<PlannerState['sleep']>) => {
    setState((s) => {
      const nextSleep = { ...s.sleep, ...patch };
      const nextWeeklySleep = [...(s.weeklySleep || [7.5, 8, 6.5, 8.5, 7, 9, 8.5])];
      if (typeof patch.hours === 'number') {
        const dayIdx = (new Date().getDay() + 6) % 7;
        nextWeeklySleep[dayIdx] = patch.hours;
      }
      return { ...s, sleep: nextSleep, weeklySleep: nextWeeklySleep };
    });
  }, []);

  // Daily Workout
  const toggleWorkoutToday = useCallback(() => {
    const today = getTodayISO();
    setState((s) => {
      const dates = s.workoutCompletedDates || [];
      const exists = dates.includes(today);
      return {
        ...s,
        workoutCompletedDates: exists
          ? dates.filter((d) => d !== today)
          : [...dates, today],
      };
    });
  }, []);

  // Energy
  const setEnergyToday = useCallback((energy: number) => {
    const clamped = Math.max(0, Math.min(100, energy));
    setState((s) => {
      const nextWeekly = [...s.weeklyEnergy];
      const dayIdx = (new Date().getDay() + 6) % 7;
      nextWeekly[dayIdx] = clamped;
      return { ...s, energyToday: clamped, weeklyEnergy: nextWeekly };
    });
  }, []);

  // Reading
  const setPagesToday = useCallback((pages: number) => {
    setState((s) => ({
      ...s,
      reading: { ...s.reading, pagesToday: Math.max(0, pages) },
    }));
  }, []);

  const addBook = useCallback((title: string, author: string, totalPages: number) => {
    setState((s) => ({
      ...s,
      reading: {
        ...s.reading,
        books: [
          { id: `b_${Date.now()}`, title, author, pagesRead: 0, totalPages, completed: false },
          ...s.reading.books,
        ],
      },
    }));
  }, []);

  // Days Without
  const incrementDaysWithout = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      daysWithout: s.daysWithout.map((d) =>
        d.id === id ? { ...d, days: d.days + 1 } : d
      ),
    }));
  }, []);

  const addDaysWithout = useCallback((label: string) => {
    setState((s) => ({
      ...s,
      daysWithout: [
        ...s.daysWithout,
        { id: `dw_${Date.now()}`, label, days: 1, icon: 'sparkles' },
      ],
    }));
  }, []);

  // Events
  const addEvent = useCallback((ev: Omit<CalendarEvent, 'id'>) => {
    setState((s) => ({
      ...s,
      events: [...s.events, { ...ev, id: `ev_${Date.now()}` }],
    }));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
  }, []);

  // Life Wheel
  const updateLifeWheelScore = useCallback((id: string, score: number) => {
    setState((s) => ({
      ...s,
      lifeWheel: s.lifeWheel.map((dim) =>
        dim.id === id ? { ...dim, score: Math.max(1, Math.min(10, score)) } : dim
      ),
    }));
  }, []);

  const setFocusThisWeek = useCallback((id: string) => {
    setState((s) => ({ ...s, focusThisWeekId: id }));
  }, []);

  // Goals
  const toggleGoalMilestone = useCallback((goalId: string, milestoneId: string) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === milestoneId ? { ...m, done: !m.done } : m
              ),
            }
          : g
      ),
    }));
  }, []);

  const addGoal = useCallback(
    (title: string, category: YearGoal['category'], firstMilestone: string) => {
      setState((s) => ({
        ...s,
        goals: [
          ...s.goals,
          {
            id: `g_${Date.now()}`,
            title,
            category,
            milestones: [{ id: `gm_${Date.now()}`, title: firstMilestone || 'Start', done: false }],
          },
        ],
      }));
    },
    []
  );

  const toggleTop10 = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      top10: s.top10.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const addVisionCard = useCallback((title: string, affirmation: string, category: string) => {
    const gradients = [
      'linear-gradient(135deg, rgba(167,139,250,0.45), rgba(244,114,182,0.35))',
      'linear-gradient(135deg, rgba(251,191,36,0.40), rgba(251,146,60,0.35))',
      'linear-gradient(135deg, rgba(52,211,153,0.40), rgba(56,189,248,0.35))',
    ];
    setState((s) => ({
      ...s,
      visionBoard: [
        ...s.visionBoard,
        {
          id: `vb_${Date.now()}`,
          title,
          affirmation,
          category,
          gradient: gradients[s.visionBoard.length % gradients.length],
        },
      ],
    }));
  }, []);

  // Journal, People, Memories
  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'date'>) => {
      setState((s) => ({
        ...s,
        journal: [
          { ...entry, id: `j_${Date.now()}`, date: getTodayISO() },
          ...s.journal,
        ],
      }));
    },
    []
  );

  const touchPerson = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      people: s.people.map((p) =>
        p.id === id ? { ...p, lastContacted: 'Just now' } : p
      ),
    }));
  }, []);

  const addPerson = useCallback((person: Omit<LovedPerson, 'id' | 'lastContacted'>) => {
    setState((s) => ({
      ...s,
      people: [
        ...s.people,
        { ...person, id: `p_${Date.now()}`, lastContacted: 'Added today' },
      ],
    }));
  }, []);

  const addMemory = useCallback((title: string, description: string, tag: string) => {
    setState((s) => ({
      ...s,
      memories: [
        { id: `mem_${Date.now()}`, date: getTodayISO(), title, description, tag },
        ...s.memories,
      ],
    }));
  }, []);

  // Finances
  const addTransaction = useCallback(
    (tx: Omit<FinanceTransaction, 'id' | 'date'> & { date?: string }) => {
      setState((s) => ({
        ...s,
        finances: {
          ...s.finances,
          transactions: [
            { ...tx, id: `f_${Date.now()}`, date: tx.date || getTodayISO() },
            ...s.finances.transactions,
          ],
        },
      }));
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      finances: {
        ...s.finances,
        transactions: s.finances.transactions.filter((t) => t.id !== id),
      },
    }));
  }, []);

  const updateAllowance = useCallback((monthlyBudget: number) => {
    setState((s) => ({
      ...s,
      finances: { ...s.finances, monthlyBudget: Math.max(0, monthlyBudget) },
    }));
  }, []);

  const updateSavingsGoal = useCallback((savingsGoal: number) => {
    setState((s) => ({
      ...s,
      finances: { ...s.finances, savingsGoal: Math.max(100, savingsGoal) },
    }));
  }, []);

  // Quick Note
  const setQuickNote = useCallback((quickNote: string) => {
    setState((s) => ({ ...s, quickNote }));
  }, []);

  // Focus Session
  const completeFocusSession = useCallback((minutes: number) => {
    setState((s) => ({
      ...s,
      focusStats: {
        totalSessions: s.focusStats.totalSessions + 1,
        totalMinutes: s.focusStats.totalMinutes + minutes,
        todaySessions: s.focusStats.todaySessions + 1,
      },
    }));
  }, []);

  // Quick capture parser (from Video 3 & 5)
  const quickCapture = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      // Check if it looks like a time/day event (e.g. "dentist tue 4pm")
      const lower = text.toLowerCase();
      if (
        lower.includes('pm') ||
        lower.includes('am') ||
        /\b(mon|tue|wed|thu|fri|sat|sun|today|tomorrow)\b/.test(lower) ||
        /\b\d{1,2}(st|nd|rd|th)\b/.test(lower)
      ) {
        addEvent(parseNaturalEvent(text));
      } else {
        const bucket: TaskBucket = lower.includes('morning')
          ? 'morning'
          : lower.includes('evening')
          ? 'evening'
          : 'anytime';
        addTask({
          title: text,
          bucket,
          priority: 'medium',
          category: 'Life',
          date: getTodayISO(),
        });
      }
    },
    [addEvent, addTask]
  );

  return {
    state,
    setIntroSeen,
    updateLook,
    updateManifesto,
    toggleTask,
    addTask,
    editTask,
    deleteTask,
    toggleHabitDate,
    addHabit,
    deleteHabit,
    toggleSupplement,
    addSupplement,
    setWaterGlasses,
    toggleVeggies,
    addMeal,
    updateSleep,
    toggleWorkoutToday,
    setEnergyToday,
    setPagesToday,
    addBook,
    incrementDaysWithout,
    addDaysWithout,
    addEvent,
    deleteEvent,
    updateLifeWheelScore,
    setFocusThisWeek,
    toggleGoalMilestone,
    addGoal,
    toggleTop10,
    addVisionCard,
    addJournalEntry,
    touchPerson,
    addPerson,
    addMemory,
    addTransaction,
    deleteTransaction,
    updateAllowance,
    updateSavingsGoal,
    setQuickNote,
    completeFocusSession,
    quickCapture,
  };
}
