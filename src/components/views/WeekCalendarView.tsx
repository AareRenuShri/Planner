import React, { useState } from 'react';
import { CalendarDays, Plus, Trash2, Sparkles } from 'lucide-react';
import { CalendarEvent } from '../../types/planner';
import { getLast7DaysISO, getTodayISO } from '../../data/initialData';
import { parseNaturalEvent } from '../../utils/parseNaturalEvent';

interface WeekCalendarViewProps {
  events: CalendarEvent[];
  accentColor: string;
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 - 21:00
const CAT_COLORS: Record<CalendarEvent['category'], string> = {
  Health: 'rgba(167, 139, 250, 0.38)',
  Work: 'rgba(96, 165, 250, 0.38)',
  Personal: 'rgba(244, 114, 182, 0.38)',
  Social: 'rgba(251, 191, 36, 0.35)',
};

export const WeekCalendarView: React.FC<WeekCalendarViewProps> = ({
  events,
  accentColor,
  onAddEvent,
  onDeleteEvent,
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [quickText, setQuickText] = useState('');
  const [selectedDay, setSelectedDay] = useState(getTodayISO());
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [category, setCategory] = useState<CalendarEvent['category']>('Personal');

  const weekDays = getLast7DaysISO();
  const today = getTodayISO();

  const handleQuickChip = (sample: string) => {
    setQuickText(sample);
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    const parsed = parseNaturalEvent(quickText);
    onAddEvent(parsed);
    setQuickText('');
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      date: selectedDay,
      startTime,
      endTime,
      category,
    });
    setTitle('');
  };

  // Month grid (30-day view around current month)
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  });

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Header & View Switcher (Video 5) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white/12 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">My week</h1>
            <p className="text-xs text-white/55">
              {now.toLocaleDateString([], { month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full glass-card-subtle">
          {(['day', 'week', 'month'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-all cursor-pointer ${
                viewMode === mode
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Natural-Language Quick Add Bar (Video 5) */}
      <div className="glass-card rounded-[24px] p-4 space-y-2.5">
        <form onSubmit={handleQuickSubmit} className="flex gap-2">
          <input
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            placeholder="Type naturally: 'dentist tue 4pm', 'pilates wed 8am'..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-white/35"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Schedule
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {[
            'dentist tue 4pm',
            'pilates thu 8am',
            "mom's birthday sun 6pm",
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleQuickChip(chip)}
              className="px-3 py-1 rounded-full bg-white/8 hover:bg-white/16 border border-white/12 text-[11px] text-white/75 cursor-pointer transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Week Grid View */}
      {viewMode === 'week' && (
        <div className="glass-card rounded-[26px] p-4 overflow-x-auto">
          <div className="min-w-[680px]">
            {/* Day Headers */}
            <div className="grid grid-cols-8 gap-2 pb-3 border-b border-white/10">
              <div className="text-[10px] text-white/40 uppercase tracking-wider self-end">
                Time
              </div>
              {weekDays.map((iso) => {
                const d = new Date(iso + 'T12:00:00');
                const isToday = iso === today;
                return (
                  <button
                    key={iso}
                    onClick={() => {
                      setSelectedDay(iso);
                      setViewMode('day');
                    }}
                    className={`text-center py-1.5 rounded-xl transition-colors cursor-pointer ${
                      isToday ? 'bg-white/15 border border-white/25' : 'hover:bg-white/8'
                    }`}
                  >
                    <p className="text-[10px] uppercase text-white/55">
                      {d.toLocaleDateString([], { weekday: 'short' })}
                    </p>
                    <p className="text-sm font-bold text-white">{d.getDate()}</p>
                  </button>
                );
              })}
            </div>

            {/* Hourly Grid */}
            <div className="divide-y divide-white/[0.06]">
              {HOURS.map((hr) => {
                const hrStr = `${String(hr).padStart(2, '0')}:00`;
                return (
                  <div key={hr} className="grid grid-cols-8 gap-2 min-h-[44px] py-1">
                    <div className="text-[11px] text-white/40 tabular-nums pt-1">
                      {hrStr}
                    </div>
                    {weekDays.map((iso) => {
                      const slotEvents = events.filter((ev) => {
                        const evHr = parseInt(ev.startTime.split(':')[0], 10);
                        return ev.date === iso && evHr === hr;
                      });
                      return (
                        <div key={iso} className="space-y-1">
                          {slotEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="group rounded-xl px-2 py-1.5 border border-white/20 text-[11px] text-white flex items-start justify-between gap-1"
                              style={{ backgroundColor: CAT_COLORS[ev.category] }}
                            >
                              <div className="min-w-0">
                                <p className="font-semibold leading-tight line-clamp-2">{ev.title}</p>
                                <p className="text-[9px] text-white/75 tabular-nums mt-0.5">
                                  {ev.startTime}
                                </p>
                              </div>
                              <button
                                onClick={() => onDeleteEvent(ev.id)}
                                className="opacity-0 group-hover:opacity-100 text-white/70 hover:text-white cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-card rounded-[26px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                Schedule for {selectedDay}
              </h3>
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
              />
            </div>

            {events.filter((e) => e.date === selectedDay).length === 0 ? (
              <p className="text-xs text-white/55 py-6 text-center">
                Nothing scheduled for this day yet. Add an event on the right!
              </p>
            ) : (
              <div className="space-y-2.5">
                {events
                  .filter((e) => e.date === selectedDay)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-white/15"
                      style={{ backgroundColor: CAT_COLORS[ev.category] }}
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{ev.title}</p>
                        <p className="text-xs text-white/75 tabular-nums">
                          {ev.startTime} – {ev.endTime} • {ev.category}
                        </p>
                      </div>
                      <button
                        onClick={() => onDeleteEvent(ev.id)}
                        className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleManualAdd}
            className="lg:col-span-5 glass-card rounded-[26px] p-5 space-y-3 self-start"
          >
            <h3 className="text-sm font-semibold text-white">Add event</h3>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title..."
              className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
              />
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
              className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white"
            >
              <option value="Personal" className="bg-slate-900">Personal</option>
              <option value="Health" className="bg-slate-900">Health</option>
              <option value="Work" className="bg-slate-900">Work</option>
              <option value="Social" className="bg-slate-900">Social</option>
            </select>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add to calendar
            </button>
          </form>
        </div>
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="glass-card rounded-[26px] p-5">
          <div className="grid grid-cols-7 gap-2">
            {monthDays.map((iso) => {
              const dayNum = parseInt(iso.split('-')[2], 10);
              const dayEvents = events.filter((e) => e.date === iso);
              const isToday = iso === today;
              return (
                <button
                  key={iso}
                  onClick={() => {
                    setSelectedDay(iso);
                    setViewMode('day');
                  }}
                  className={`min-h-[76px] p-2 rounded-2xl border text-left transition-all cursor-pointer ${
                    isToday
                      ? 'bg-white/18 border-white/35'
                      : 'bg-white/[0.05] border-white/10 hover:bg-white/10'
                  }`}
                  style={isToday ? { boxShadow: `0 0 18px -6px ${accentColor}` } : undefined}
                >
                  <span className="text-xs font-bold text-white">{dayNum}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-white/15 text-white truncate"
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[9px] text-white/55">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
