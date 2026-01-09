
import React from 'react';
import { Category, Expense, getCategoryColor, getCategoryIcon } from '../types';
// Fixed: Added missing CheckIcon to the imports from ./Icons
import { RepeatIcon, CalendarIcon, TargetIcon, CheckIcon } from './Icons';

export const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center gap-1.5 transition-all flex-1 ${active ? 'text-indigo-600 scale-110' : 'text-slate-400 opacity-60'}`}>
    {icon}
    <span className="text-[9px] font-black uppercase tracking-[0.2em]">{label}</span>
  </button>
);

export const formatFriendlyDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (target.getTime() === today.getTime()) return 'Today';
  if (target.getTime() === yesterday.getTime()) return 'Yesterday';

  return date.toLocaleDateString(undefined, { 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });
};

export const DetailItem: React.FC<{ label: string; value: string; icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="bg-slate-50 p-5 rounded-[24px] border border-slate-100 flex flex-col gap-2">
    <div className="flex items-center gap-2 text-slate-400">
      {icon}
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </div>
    <p className="font-bold text-slate-900 truncate">{value}</p>
  </div>
);

export const StatCard: React.FC<{ label: string; value: string; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 group transition-all hover:shadow-2xl">
    <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center mb-8 ${color} transition-transform group-hover:scale-110`}>
      {icon}
    </div>
    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">{label}</p>
    <p className="text-3xl font-black text-slate-900 tracking-tighter leading-none">{value}</p>
  </div>
);

export const TransactionRow: React.FC<{ 
  expense: Expense; 
  onClick: (e: Expense) => void; 
  formatCurrency: (v: number) => string; 
  goalTitle?: string;
  goalColor?: string;
}> = ({ expense, onClick, formatCurrency, goalTitle, goalColor }) => {
  const isRecurring = expense.isRecurring || expense.parentId;
  const isSavings = expense.category === Category.Savings;

  return (
    <div 
      onClick={() => onClick(expense)}
      className={`p-6 flex items-center justify-between hover:bg-slate-50 transition-all group cursor-pointer border-b border-slate-50 last:border-0 relative ${expense.isRecurring ? 'border-l-4 border-l-indigo-500' : ''}`}
    >
      <div className="flex items-center gap-5">
        <div className="relative">
          <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center text-3xl shadow-sm transition-transform group-hover:scale-105 ${getCategoryColor(expense.category)} ${expense.isRecurring ? 'ring-2 ring-indigo-500/20' : ''}`}>
            {getCategoryIcon(expense.category)}
          </div>
          {/* Subtle Recurrence Overlay */}
          {isRecurring && (
            <div className="absolute -bottom-1 -right-1 bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg scale-90">
              <RepeatIcon className="w-3 h-3" />
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-black text-slate-900 text-lg leading-tight group-hover:text-indigo-600 transition-colors">
              {expense.title}
            </p>
            {expense.vendor && (
              <span className="text-[10px] font-black uppercase text-indigo-500 tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md">
                {expense.vendor}
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Category and Goal Badges */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/50">
                <span className="text-[11px] leading-none">{getCategoryIcon(expense.category)}</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{expense.category}</span>
              </div>
              
              {expense.subcategory && (
                <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                   <span className="text-[9px] font-bold text-slate-500">{expense.subcategory}</span>
                </div>
              )}
              
              {/* Linked Goal Refined Badge */}
              {goalTitle && (
                <div 
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest shadow-sm"
                  style={{ 
                    backgroundColor: goalColor ? `${goalColor}10` : '#6366f110', 
                    borderColor: goalColor ? `${goalColor}30` : '#6366f130',
                    color: goalColor || '#6366f1'
                  }}
                >
                  <TargetIcon className="w-2.5 h-2.5" />
                  <span>{goalTitle}</span>
                </div>
              )}

              {/* Special Savings/Income Visual */}
              {isSavings && (
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 text-[8px] font-black uppercase tracking-widest">
                  {/* Fixed: Used imported CheckIcon */}
                  <CheckIcon className="w-2.5 h-2.5" />
                  Growth Injection
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-1 text-slate-400">
              <CalendarIcon className="w-3 h-3 opacity-60" />
              <span className="text-[10px] font-bold text-slate-500">
                {formatFriendlyDate(expense.date)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-right">
        <p className={`font-black text-xl tracking-tight transition-transform group-hover:scale-105 ${expense.category === Category.Income ? 'text-emerald-600' : isSavings ? 'text-indigo-600' : 'text-slate-900'}`}>
          {expense.category === Category.Income ? '+' : '-'}{formatCurrency(expense.amount)}
        </p>
        {isRecurring && (
           <p className="text-[8px] font-black uppercase text-indigo-400 tracking-tighter mt-0.5">Automated Cycle</p>
        )}
      </div>
    </div>
  );
};
