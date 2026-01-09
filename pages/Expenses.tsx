
import React, { useState, useMemo } from 'react';
import { Expense, Category, SavingsGoal } from '../types';
import { ShareIcon, CalendarIcon, TargetIcon, SparklesIcon, SettingsIcon, PlusIcon, WalletIcon, TrashIcon } from '../components/Icons';
import { TransactionRow } from '../components/SharedUI';

type DateRangeFilter = 'all' | 'today' | '7d' | '30d' | 'this_month';

interface ExpensesProps {
  expenses: Expense[];
  savingsGoals: SavingsGoal[];
  budgetStats: any[];
  onManageBudgets: () => void;
  onExport: () => void; // This can now be internal or external
  onEdit: (e: Expense) => void;
  formatCurrency: (v: number) => string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const FilterPill: React.FC<{ 
  active: boolean; 
  onClick: () => void; 
  label: string 
}> = ({ active, onClick, label }) => (
  <button 
    onClick={onClick}
    className={`px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
      active 
        ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200' 
        : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300 hover:text-slate-600'
    }`}
  >
    {label}
  </button>
);

export const Expenses: React.FC<ExpensesProps> = ({ 
  expenses, 
  savingsGoals, 
  budgetStats,
  onManageBudgets,
  onExport, 
  onEdit, 
  formatCurrency, 
  searchQuery, 
  setSearchQuery 
}) => {
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');

  const spendingTransactions = useMemo(() => 
    expenses.filter(e => e.category !== Category.Income && e.category !== Category.Savings),
    [expenses]
  );

  const availableCategories = useMemo(() => {
    return Object.values(Category).filter(c => c !== Category.Income && c !== Category.Savings);
  }, []);

  const subcategories = useMemo(() => {
    const subs = new Set<string>();
    spendingTransactions.forEach(e => {
      // If a category is selected, only show subcategories present in that category
      if (selectedCategory === 'all' || e.category === selectedCategory) {
        if (e.subcategory) subs.add(e.subcategory);
      }
    });
    return Array.from(subs).sort();
  }, [spendingTransactions, selectedCategory]);

  const filtered = useMemo(() => {
    return spendingTransactions.filter(e => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        e.title.toLowerCase().includes(q) || 
        e.note?.toLowerCase().includes(q) ||
        e.vendor?.toLowerCase().includes(q);
      
      const matchesCategory = selectedCategory === 'all' || e.category === selectedCategory;
      const matchesSubcat = selectedSubcategory === 'all' || e.subcategory === selectedSubcategory;
      
      const expDate = new Date(e.date);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      
      let matchesDate = true;
      if (dateRange === 'today') {
        const localToday = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
        matchesDate = e.date === localToday;
      } else if (dateRange === '7d') {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(now.getDate() - 7);
        matchesDate = expDate >= sevenDaysAgo;
      } else if (dateRange === '30d') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        matchesDate = expDate >= thirtyDaysAgo;
      } else if (dateRange === 'this_month') {
        matchesDate = expDate.getMonth() === now.getMonth() && expDate.getFullYear() === now.getFullYear();
      }

      return matchesSearch && matchesCategory && matchesSubcat && matchesDate;
    });
  }, [spendingTransactions, searchQuery, selectedCategory, selectedSubcategory, dateRange]);

  const totalSpending = filtered.reduce((acc, curr) => acc + curr.amount, 0);

  const hasActiveFilters = useMemo(() => {
    return dateRange !== 'all' || selectedCategory !== 'all' || selectedSubcategory !== 'all' || searchQuery !== '';
  }, [dateRange, selectedCategory, selectedSubcategory, searchQuery]);

  const handleResetFilters = () => {
    setDateRange('all');
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setSearchQuery('');
  };

  const handleExportToCsv = () => {
    if (filtered.length === 0) return;

    const headers = ['Date', 'Category', 'Title', 'Amount', 'Vendor', 'Subcategory', 'Note'];
    const rows = filtered.map(e => [
      e.date,
      e.category,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      `"${(e.vendor || '').replace(/"/g, '""')}"`,
      `"${(e.subcategory || '').replace(/"/g, '""')}"`,
      `"${(e.note || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SpendWise_Export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Call the optional prop if provided
    onExport();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Expenditure Ledger</h2>
          <p className="text-slate-500 font-medium">Detailed audit of your consumption flow</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExportToCsv} 
            disabled={filtered.length === 0}
            className="px-6 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-sm text-slate-600 hover:text-indigo-600 flex items-center gap-2 shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShareIcon className="w-4 h-4 rotate-180" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Budget Limit Context Section */}
      {budgetStats.length > 0 && (
        <section className="bg-white p-8 rounded-[44px] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-xs uppercase tracking-widest text-slate-400">Budget Thresholds</h3>
            <button onClick={onManageBudgets} className="text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-1">
              <SettingsIcon className="w-3 h-3" />
              Manage Limits
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {budgetStats.map(b => (
              <div key={b.id} className="p-5 bg-slate-50 rounded-[28px] border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900 text-sm">{b.category}</span>
                  <span className={`text-[10px] font-black uppercase ${b.progress > 100 ? 'text-red-500' : 'text-slate-400'}`}>
                    {Math.round(b.progress)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-white rounded-full overflow-hidden shadow-inner">
                  <div 
                    className={`h-full transition-all duration-1000 ${b.progress > 100 ? 'bg-red-500' : 'bg-indigo-500'}`}
                    style={{ width: `${Math.min(100, b.progress)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                  <span className="text-slate-400">{formatCurrency(b.spent)} used</span>
                  <span className={b.amount - b.spent < 0 ? 'text-red-500' : 'text-emerald-600'}>
                    {b.amount - b.spent < 0 ? 'Limit Exceeded' : `${formatCurrency(b.amount - b.spent)} left`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="bg-white p-8 rounded-[44px] shadow-sm border border-slate-100 space-y-8">
        <div className="flex flex-col gap-6">
          {/* Date Range Filters Pills */}
          <div className="flex flex-col gap-3">
             <div className="flex items-center justify-between px-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Timeline Filter</label>
                {hasActiveFilters && (
                  <button 
                    onClick={handleResetFilters}
                    className="text-[10px] font-black uppercase text-rose-500 tracking-widest hover:underline flex items-center gap-1 animate-in fade-in zoom-in-95"
                  >
                    <TrashIcon className="w-3 h-3" />
                    Clear All Filters
                  </button>
                )}
             </div>
             <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
                <FilterPill label="All Time" active={dateRange === 'all'} onClick={() => setDateRange('all')} />
                <FilterPill label="Today" active={dateRange === 'today'} onClick={() => setDateRange('today')} />
                <FilterPill label="Last 7 Days" active={dateRange === '7d'} onClick={() => setDateRange('7d')} />
                <FilterPill label="Last 30 Days" active={dateRange === '30d'} onClick={() => setDateRange('30d')} />
                <FilterPill label="This Month" active={dateRange === 'this_month'} onClick={() => setDateRange('this_month')} />
             </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-[2] space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Text Search (Title, Note, Vendor)</label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search merchant, item, or notes..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border-none px-6 py-4 rounded-2xl font-medium outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-inner"
                />
              </div>
            </div>
            
            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Main Category</label>
              <div className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 h-[56px] shadow-inner">
                <WalletIcon className="w-4 h-4 text-slate-400 shrink-0" />
                <select 
                  value={selectedCategory} 
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setSelectedSubcategory('all'); // Reset subcat when category changes
                  }}
                  className="bg-transparent border-none font-bold text-sm outline-none text-slate-700 cursor-pointer w-full"
                >
                  <option value="all">All Categories</option>
                  {availableCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Sub-segment</label>
              <div className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-100 h-[56px] shadow-inner">
                <TargetIcon className="w-4 h-4 text-slate-400 shrink-0" />
                <select 
                  value={selectedSubcategory} 
                  onChange={(e) => setSelectedSubcategory(e.target.value)}
                  className="bg-transparent border-none font-bold text-sm outline-none text-slate-700 cursor-pointer w-full"
                >
                  <option value="all">All Sub-categories</option>
                  {subcategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
            Audit count: {filtered.length}
          </p>
          <div className="text-right">
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Outflow</p>
             <p className="text-2xl font-black text-slate-900">{formatCurrency(totalSpending)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[44px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-20 text-center text-slate-400">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                 <SparklesIcon className="w-10 h-10 opacity-20" />
              </div>
              <p className="font-black text-xl mb-2 text-slate-900">No results found</p>
              <p className="text-slate-400 text-sm font-medium mb-6">Try adjusting your filters or search terms.</p>
              <button 
                onClick={handleResetFilters}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest active:scale-95 transition-all shadow-xl"
              >
                Reset Ledger
              </button>
            </div>
          ) : (
            filtered.map(exp => {
              const goal = savingsGoals.find(g => g.id === exp.goalId);
              return (
                <TransactionRow 
                  key={exp.id} 
                  expense={exp} 
                  onClick={onEdit}
                  formatCurrency={formatCurrency}
                  goalTitle={goal?.title}
                  goalColor={goal?.color}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
