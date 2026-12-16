export type NavTab =
  | 'vision'
  | 'today'
  | 'week'
  | 'habits'
  | 'goals'
  | 'finance'
  | 'journal'
  | 'look';

export type ThemePresetId =
  | 'amethyst'
  | 'sapphire'
  | 'ruby'
  | 'espresso'
  | 'sky';

export type AccentId =
  | 'lavender'
  | 'gold'
  | 'rose'
  | 'cyan'
  | 'emerald'
  | 'coral';

export interface LookSettings {
  theme: ThemePresetId;
  accent: AccentId;
  backgroundStyle: 'aurora' | 'mesh' | 'starlight' | 'minimal';
  blur: number; // 8 - 36
  brightness: number; // 75 - 125
  dimming: number; // 0 - 50
  glassOpacity: number; // 6 - 24
}

export type TaskBucket = 'morning' | 'afternoon' | 'evening' | 'anytime';

export interface PlannerTask {
  id: string;
  title: string;
  bucket: TaskBucket;
  time?: string;
  duration?: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
  date: string; // YYYY-MM-DD
  slideToComplete?: boolean;
  subtitle?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  category: 'Health' | 'Mind' | 'Vitamins & Supplements' | 'Self-Care';
  frequency: string;
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
}

export interface SupplementItem {
  id: string;
  name: string;
  dosage: string;
  time: string;
  color: string;
  takenDates: string[];
}

export interface MealEntry {
  id: string;
  name: string;
  time: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  healthy: boolean;
}

export interface DaysWithoutItem {
  id: string;
  label: string;
  days: number;
  icon: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: 'Health' | 'Work' | 'Personal' | 'Social';
}

export interface LifeWheelDimension {
  id: string;
  name: string;
  score: number; // 1 - 10
  focusAction: string;
  color: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface YearGoal {
  id: string;
  title: string;
  category: 'Health' | 'Travel' | 'Life' | 'Money' | 'Creative';
  milestones: GoalMilestone[];
}

export interface VisionCard {
  id: string;
  title: string;
  affirmation: string;
  category: string;
  gradient: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood: string;
  energy: number;
}

export interface LovedPerson {
  id: string;
  name: string;
  relation: string;
  lastContacted: string;
  importantDate?: string;
  note?: string;
}

export interface MemoryItem {
  id: string;
  date: string;
  title: string;
  description: string;
  tag: string;
}

export interface FinanceTransaction {
  id: string;
  title: string;
  amount: number;
  type: 'expense' | 'income' | 'savings';
  category: string;
  date: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  pagesRead: number;
  totalPages: number;
  completed: boolean;
}

export interface PlannerState {
  userName: string;
  manifesto: string;
  introSeen: boolean;
  look: LookSettings;
  tasks: PlannerTask[];
  habits: HabitItem[];
  supplements: SupplementItem[];
  waterGlasses: number;
  waterGoal: number;
  veggiesWithLunch: boolean;
  meals: MealEntry[];
  sleep: {
    bedtime: string;
    wakeTime: string;
    hours: number;
    exactTimes: boolean;
    inBedBy11: boolean;
    noCaffeineAfter2pm: boolean;
    sameWakeTime: boolean;
  };
  energyToday: number;
  weeklyEnergy: number[]; // Mon-Sun (7)
  weeklySleep: number[]; // Mon-Sun (7) hours
  yearlyWeekEnergies: number[]; // 52 weeks (0-100)
  workoutCompletedDates: string[]; // YYYY-MM-DD[]
  reading: {
    pagesToday: number;
    dailyGoal: number;
    books: BookItem[];
  };
  daysWithout: DaysWithoutItem[];
  events: CalendarEvent[];
  lifeWheel: LifeWheelDimension[];
  focusThisWeekId: string;
  goals: YearGoal[];
  top10: { id: string; title: string; category: string; done: boolean }[];
  visionBoard: VisionCard[];
  journal: JournalEntry[];
  people: LovedPerson[];
  memories: MemoryItem[];
  finances: {
    monthlyBudget: number;
    savingsGoal: number;
    transactions: FinanceTransaction[];
  };
  quickNote: string;
  focusStats: {
    totalSessions: number;
    totalMinutes: number;
    todaySessions: number;
  };
}
