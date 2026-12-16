import React, { useState } from 'react';
import {
  Wallet,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Plus,
  Trash2,
  Edit3,
  Check,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { FinanceTransaction, PlannerState } from '../../types/planner';
import { getTodayISO } from '../../data/initialData';

interface FinanceViewProps {
  finances: PlannerState['finances'];
  accentColor: string;
  onAddTransaction: (tx: Omit<FinanceTransaction, 'id' | 'date'> & { date?: string }) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateAllowance: (amount: number) => void;
  onUpdateSavingsGoal: (goal: number) => void;
}

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Self-care', 'Study', 'Savings', 'Allowance', 'Other'];

function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString([], { month: 'short', year: 'numeric' });
}

function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const FinanceView: React.FC<FinanceViewProps> = ({
  finances,
  accentColor,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateAllowance,
  onUpdateSavingsGoal,
}) => {
  const currentMonth = getTodayISO().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<FinanceTransaction['type']>('expense');
  const [category, setCategory] = useState('Food');
  const [txDate, setTxDate] = useState(getTodayISO());
  const [filter, setFilter] = useState<'all' | 'expense' | 'savings' | 'income'>('all');

  const [editingAllowance, setEditingAllowance] = useState(false);
  const [allowanceDraft, setAllowanceDraft] = useState(String(finances.monthlyBudget));
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(finances.savingsGoal));

  const monthTx = finances.transactions.filter((t) =>
    t.date.startsWith(selectedMonth)
  );

  const totalSpent = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((a, b) => a + b.amount, 0);

  const monthSaved = monthTx
    .filter((t) => t.type === 'savings')
    .reduce((a, b) => a + b.amount, 0);

  const totalSavedAllTime = finances.transactions
    .filter((t) => t.type === 'savings')
    .reduce((a, b) => a + b.amount, 0);

  const extraIncome = monthTx
    .filter((t) => t.type === 'income' && t.category !== 'Allowance')
    .reduce((a, b) => a + b.amount, 0);

  const effectivePool = finances.monthlyBudget + extraIncome;
  const remaining = effectivePool - totalSpent - monthSaved;
  const spentPct = Math.min(
    100,
    Math.round(((totalSpent + monthSaved) / Math.max(1, effectivePool)) * 100)
  );
  const savingsPct = Math.min(
    100,
    Math.round((totalSavedAllTime / Math.max(1, finances.savingsGoal)) * 100)
  );

  const last6Months = Array.from({ length: 6 }, (_, i) =>
    shiftMonth(currentMonth, i - 5)
  ).map((ym) => {
    const txs = finances.transactions.filter((t) => t.date.startsWith(ym));
    const spent = txs
      .filter((t) => t.type === 'expense')
      .reduce((a, b) => a + b.amount, 0);
    const saved = txs
      .filter((t) => t.type === 'savings')
      .reduce((a, b) => a + b.amount, 0);
    return {
      ym,
      label: formatMonthLabel(ym).split(' ')[0],
      spent,
      saved,
    };
  });

  const maxChartVal = Math.max(
    finances.monthlyBudget,
    ...last6Months.map((m) => m.spent + m.saved),
    500
  );

  const categoryTotals = CATEGORIES.map((cat) => ({
    cat,
    total: monthTx
      .filter((t) => t.type === 'expense' && t.category === cat)
      .reduce((a, b) => a + b.amount, 0),
  })).filter((c) => c.total > 0);

  const handleMonthChange = (ym: string) => {
    setSelectedMonth(ym);
    if (ym === currentMonth) {
      setTxDate(getTodayISO());
    } else {
      setTxDate(`${ym}-01`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!title.trim() || isNaN(val) || val <= 0) return;
    onAddTransaction({
      title: title.trim(),
      amount: val,
      type,
      category: type === 'savings' ? 'Savings' : category,
      date: txDate,
    });
    setTitle('');
    setAmount('');
  };

  const filteredTx = monthTx.filter((t) =>
    filter === 'all' ? true : t.type === filter
  );

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Header + Month Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl accent-pill border flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Finances & Monthly Logs</h1>
            <p className="text-xs text-white/55">
              Track how much you spend and save every month in ₹
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-full glass-card-subtle">
          <button
            onClick={() => handleMonthChange(shiftMonth(selectedMonth, -1))}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/75 hover:text-white cursor-pointer"
            title="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-2 text-xs font-semibold text-white min-w-[96px] justify-center">
            <Calendar className="w-3.5 h-3.5 text-white/65" />
            <span>{formatMonthLabel(selectedMonth)}</span>
          </div>
          <button
            onClick={() => handleMonthChange(shiftMonth(selectedMonth, 1))}
            className="p-1.5 rounded-full hover:bg-white/15 text-white/75 hover:text-white cursor-pointer"
            title="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Monthly Allowance Card */}
        <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-semibold">
              {formatMonthLabel(selectedMonth)} Allowance
            </span>
            <button
              onClick={() => {
                setAllowanceDraft(String(finances.monthlyBudget));
                setEditingAllowance(!editingAllowance);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/55 hover:text-white cursor-pointer"
              title="Edit monthly allowance"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>

          {editingAllowance ? (
            <div className="flex gap-2 my-3">
              <input
                type="number"
                value={allowanceDraft}
                onChange={(e) => setAllowanceDraft(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/25 text-sm text-white focus:outline-none"
              />
              <button
                onClick={() => {
                  const n = parseFloat(allowanceDraft);
                  if (!isNaN(n) && n >= 0) onUpdateAllowance(n);
                  setEditingAllowance(false);
                }}
                className="px-3 py-1.5 rounded-xl accent-pill border text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="my-3">
              <p className="text-3xl font-bold text-white tabular-nums">
                ₹{remaining.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-white/60 mt-0.5 tabular-nums">
                left of ₹{finances.monthlyBudget.toLocaleString('en-IN')} • ₹
                {totalSpent.toLocaleString('en-IN')} spent
              </p>
            </div>
          )}

          <div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${spentPct}%`, backgroundColor: accentColor }}
              />
            </div>
            <p className="text-[11px] text-white/50 mt-1.5 tabular-nums">
              {spentPct}% allocated this month
            </p>
          </div>
        </div>

        {/* Savings Tracker Card */}
        <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <PiggyBank className="w-4 h-4 text-emerald-200" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-semibold">
                My Savings
              </span>
            </div>
            <button
              onClick={() => {
                setGoalDraft(String(finances.savingsGoal));
                setEditingGoal(!editingGoal);
              }}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/55 hover:text-white cursor-pointer"
              title="Edit savings goal"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          </div>

          {editingGoal ? (
            <div className="flex gap-2 my-3">
              <input
                type="number"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 border border-white/25 text-sm text-white focus:outline-none"
              />
              <button
                onClick={() => {
                  const n = parseFloat(goalDraft);
                  if (!isNaN(n) && n >= 100) onUpdateSavingsGoal(n);
                  setEditingGoal(false);
                }}
                className="px-3 py-1.5 rounded-xl accent-pill border text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="my-3">
              <p className="text-3xl font-bold text-emerald-200 tabular-nums">
                ₹{totalSavedAllTime.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-white/60 mt-0.5 tabular-nums">
                ₹{monthSaved.toLocaleString('en-IN')} in {formatMonthLabel(selectedMonth)} • Goal ₹
                {finances.savingsGoal.toLocaleString('en-IN')} ({savingsPct}%)
              </p>
            </div>
          )}

          <div className="flex gap-2">
            {[100, 250, 500].map((amt) => (
              <button
                key={amt}
                onClick={() =>
                  onAddTransaction({
                    title: `Quick save ₹${amt}`,
                    amount: amt,
                    type: 'savings',
                    category: 'Savings',
                    date: txDate,
                  })
                }
                className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-medium text-white cursor-pointer transition-colors"
              >
                +₹{amt}
              </button>
            ))}
          </div>
        </div>

        {/* Monthly Spending History Bar Chart (6 Months) */}
        <div className="glass-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-semibold">
              Monthly Spending Logs
            </span>
            <span className="text-[10px] text-white/45">Tap a month</span>
          </div>

          <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
            {last6Months.map((m) => {
              const hPct = Math.max(8, Math.round((m.spent / maxChartVal) * 100));
              const isSelected = m.ym === selectedMonth;
              return (
                <button
                  key={m.ym}
                  onClick={() => handleMonthChange(m.ym)}
                  className="flex flex-col items-center gap-1 h-full justify-end cursor-pointer group"
                >
                  <span className="text-[9px] text-white/65 tabular-nums">
                    {m.spent > 0 ? `₹${m.spent}` : '—'}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        isSelected ? 'ring-1 ring-white/70' : 'opacity-65 group-hover:opacity-100'
                      }`}
                      style={{
                        height: `${hPct}%`,
                        background: isSelected
                          ? accentColor
                          : 'rgba(255,255,255,0.28)',
                      }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-medium ${
                      isSelected ? 'text-white' : 'text-white/50'
                    }`}
                  >
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Breakdown + Log Form + Monthly Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="glass-card rounded-[26px] p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-white">Log spending or saving</h3>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/[0.06] border border-white/10">
              {[
                { id: 'expense' as const, label: 'Spending' },
                { id: 'savings' as const, label: 'Savings' },
                { id: 'income' as const, label: 'Income' },
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setType(t.id)}
                  className={`py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    type === t.id ? 'accent-pill border text-white' : 'text-white/55 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What was it for? (e.g. Metro, Coffee, SIP)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="₹"
                className="px-3 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={type === 'savings'}
                className="px-2.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-white disabled:opacity-50"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900">
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="px-2 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[11px] text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl accent-pill border text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add entry
            </button>
          </form>

          <div className="glass-card rounded-[26px] p-5">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 font-semibold block mb-3">
              {formatMonthLabel(selectedMonth)} Breakdown
            </span>
            {categoryTotals.length === 0 ? (
              <p className="text-xs text-white/50">No expenses logged for this month.</p>
            ) : (
              <div className="space-y-2.5">
                {categoryTotals.map((item) => {
                  const pct = Math.round((item.total / Math.max(1, totalSpent)) * 100);
                  return (
                    <div key={item.cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-white/85">{item.cat}</span>
                        <span className="text-white/65 tabular-nums">
                          ₹{item.total.toLocaleString('en-IN')} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: accentColor }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Transaction List */}
        <div className="lg:col-span-7 glass-card rounded-[26px] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              {formatMonthLabel(selectedMonth)} logs ({filteredTx.length})
            </h3>
            <div className="flex gap-1 p-1 rounded-full bg-white/[0.06]">
              {(['all', 'expense', 'savings', 'income'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-[11px] capitalize cursor-pointer ${
                    filter === f ? 'bg-white/20 text-white' : 'text-white/55 hover:text-white'
                  }`}
                >
                  {f === 'expense' ? 'Spendings' : f}
                </button>
              ))}
            </div>
          </div>

          {filteredTx.length === 0 ? (
            <p className="text-xs text-white/50 py-10 text-center">
              No entries for {formatMonthLabel(selectedMonth)} yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {filteredTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.06] border border-white/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'expense'
                          ? 'bg-rose-400/20 text-rose-200'
                          : tx.type === 'savings'
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-sky-400/20 text-sky-200'
                      }`}
                    >
                      {tx.type === 'expense' ? (
                        <TrendingDown className="w-4 h-4" />
                      ) : tx.type === 'savings' ? (
                        <PiggyBank className="w-4 h-4" />
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{tx.title}</p>
                      <p className="text-[10px] text-white/50">
                        {tx.category} • {tx.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-sm font-bold tabular-nums ${
                        tx.type === 'expense'
                          ? 'text-rose-200'
                          : tx.type === 'savings'
                          ? 'text-emerald-200'
                          : 'text-sky-200'
                      }`}
                    >
                      {tx.type === 'expense' ? '−' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => onDeleteTransaction(tx.id)}
                      className="p-1 text-white/30 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
