import React, { useState } from 'react';
import { Pill, Plus, Check } from 'lucide-react';
import { SupplementItem } from '../../types/planner';
import { getTodayISO } from '../../data/initialData';

interface SupplementsWidgetProps {
  supplements: SupplementItem[];
  onToggle: (id: string) => void;
  onAdd: (name: string, dosage: string, time: string) => void;
}

export const SupplementsWidget: React.FC<SupplementsWidgetProps> = ({
  supplements,
  onToggle,
  onAdd,
}) => {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const today = getTodayISO();

  const takenCount = supplements.filter((s) => s.takenDates.includes(today)).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), dosage.trim() || '1 cap', '09:00');
    setName('');
    setDosage('');
    setAdding(false);
  };

  return (
    <div className="glass-card rounded-[26px] p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-violet-400/20 flex items-center justify-center">
            <Pill className="w-4 h-4 text-violet-200" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Supplements</h3>
            <p className="text-[11px] text-white/55">
              {takenCount} of {supplements.length} taken today
            </p>
          </div>
        </div>
        <button
          onClick={() => setAdding(!adding)}
          className="text-xs px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white/85 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>

      {adding && (
        <form onSubmit={handleSubmit} className="mb-3 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Magnesium"
            className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
          <input
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder="400mg"
            className="w-20 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-medium text-white cursor-pointer"
          >
            Save
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {supplements.map((sup) => {
          const taken = sup.takenDates.includes(today);
          return (
            <button
              key={sup.id}
              onClick={() => onToggle(sup.id)}
              className={`relative rounded-2xl p-3 text-left border transition-all duration-200 cursor-pointer active:scale-95 ${
                taken
                  ? 'bg-white/16 border-white/30 shadow-[0_0_20px_rgba(167,139,250,0.22)]'
                  : 'bg-white/[0.06] border-white/10 hover:bg-white/10'
              }`}
            >
              {/* Capsule Graphic */}
              <div className="flex items-center justify-between mb-2">
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center"
                  style={{
                    background: `${sup.color}30`,
                    boxShadow: taken ? `0 0 14px ${sup.color}66` : 'none',
                  }}
                >
                  <Pill className="w-3.5 h-3.5" style={{ color: sup.color }} />
                </div>
                {taken && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/90 text-[9px] font-bold text-slate-900 flex items-center gap-0.5">
                    <Check className="w-2.5 h-2.5 stroke-[3]" /> Done
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-white truncate">{sup.name}</p>
              <p className="text-[10px] text-white/50 truncate">
                {sup.time} • {sup.dosage}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
