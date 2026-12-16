import React, { useState } from 'react';
import { BookOpen, Heart, Sparkles, Plus, Calendar } from 'lucide-react';
import { JournalEntry, LovedPerson, PlannerState } from '../../types/planner';

interface JournalViewProps {
  state: PlannerState;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'date'>) => void;
  onAddPerson: (person: Omit<LovedPerson, 'id' | 'lastContacted'>) => void;
  onTouchPerson: (id: string) => void;
  onAddMemory: (title: string, description: string, tag: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  state,
  onAddJournal,
  onAddPerson,
  onTouchPerson,
  onAddMemory,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('Grounded');

  const [pName, setPName] = useState('');
  const [pRel, setPRel] = useState('');
  const [pDate, setPDate] = useState('');

  const [memTitle, setMemTitle] = useState('');
  const [memDesc, setMemDesc] = useState('');

  const handleJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onAddJournal({
      title: title.trim(),
      content: content.trim(),
      mood,
      energy: state.energyToday,
    });
    setTitle('');
    setContent('');
  };

  const handlePersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    onAddPerson({
      name: pName.trim(),
      relation: pRel.trim() || 'Friend',
      importantDate: pDate.trim() || undefined,
    });
    setPName('');
    setPRel('');
    setPDate('');
  };

  const handleMemorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim()) return;
    onAddMemory(memTitle.trim(), memDesc.trim(), 'Memory');
    setMemTitle('');
    setMemDesc('');
  };

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Journal & Personal Life</h1>
        <p className="text-xs text-white/55">
          Reflections, people you love, important dates & memories
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Journal Composer & Entries */}
        <div className="lg:col-span-7 space-y-5">
          <form onSubmit={handleJournalSubmit} className="glass-card rounded-[28px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-violet-200" />
                <h2 className="text-sm font-semibold text-white">New reflection</h2>
              </div>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-white"
              >
                {['Grounded', 'Grateful', 'Inspired', 'Warm', 'Reflective'].map((m) => (
                  <option key={m} value={m} className="bg-slate-900">
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Entry title..."
              className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="What's on your mind today?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/40 focus:outline-none resize-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Save entry
            </button>
          </form>

          <div className="space-y-3">
            {state.journal.map((entry) => (
              <div key={entry.id} className="glass-card rounded-[24px] p-5 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-white/55">
                  <span>{entry.date}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/85">
                    {entry.mood} • {entry.energy}% energy
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white">{entry.title}</h3>
                <p className="text-sm text-white/80 leading-relaxed">{entry.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: People I Love + Memories */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glass-card rounded-[26px] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-300" />
              <h3 className="text-sm font-semibold text-white">
                People I Love & Important Dates
              </h3>
            </div>

            <div className="space-y-2">
              {state.people.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {p.name}
                    </p>
                    {p.importantDate && (
                      <p className="text-[10px] text-amber-200/85 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" /> {p.importantDate}
                      </p>
                    )}
                    <p className="text-[10px] text-white/50 mt-0.5">
                      Last connected: {p.lastContacted}
                    </p>
                  </div>
                  <button
                    onClick={() => onTouchPerson(p.id)}
                    className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-[10px] text-white cursor-pointer shrink-0"
                  >
                    Check in
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handlePersonSubmit} className="pt-2 space-y-2 border-t border-white/10">
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Name..."
                  className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40"
                />
                <input
                  value={pRel}
                  onChange={(e) => setPRel(e.target.value)}
                  placeholder="Relation..."
                  className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40"
                />
              </div>
              <div className="flex gap-2">
                <input
                  value={pDate}
                  onChange={(e) => setPDate(e.target.value)}
                  placeholder="Important date (e.g. Dec 20 Birthday)"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-white/20 text-xs font-medium text-white cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>
          </div>

          {/* Memories */}
          <div className="glass-card rounded-[26px] p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-200" />
              <h3 className="text-sm font-semibold text-white">Memories</h3>
            </div>
            <form onSubmit={handleMemorySubmit} className="space-y-2">
              <input
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                placeholder="Capture a favourite moment..."
                className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40"
              />
              <div className="flex gap-2">
                <input
                  value={memDesc}
                  onChange={(e) => setMemDesc(e.target.value)}
                  placeholder="Short note..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-white/20 text-xs font-medium text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-1">
              {state.memories.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-2xl bg-white/[0.06] border border-white/10"
                >
                  <p className="text-xs font-semibold text-white">{m.title}</p>
                  <p className="text-[11px] text-white/65 mt-0.5">{m.description}</p>
                  <p className="text-[10px] text-white/40 mt-1">{m.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
