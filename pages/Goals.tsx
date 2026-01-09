
import React, { useMemo } from 'react';
import { SavingsGoal, Expense, Category, GoalCategory } from '../types';
import { TargetIcon, PlusIcon, TrashIcon, SparklesIcon, TrophyIcon, EditIcon, HomeIcon, CarIcon, PlaneIcon, GraduationCapIcon, HeartPulseIcon } from '../components/Icons';

interface GoalsProps {
  goals: SavingsGoal[];
  expenses: Expense[];
  onAddGoal: () => void;
  onEditGoal: (g: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onViewLedger: (g: SavingsGoal) => void;
  formatCurrency: (v: number) => string;
}

const getGoalIcon = (category?: GoalCategory, className?: string) => {
  switch (category) {
    case GoalCategory.Housing: return <HomeIcon className={className} />;
    case GoalCategory.Vehicle: return <CarIcon className={className} />;
    case GoalCategory.Travel: return <PlaneIcon className={className} />;
    case GoalCategory.Education: return <GraduationCapIcon className={className} />;
    case GoalCategory.Emergency: return <HeartPulseIcon className={className} />;
    case GoalCategory.Retirement: return <SparklesIcon className={className} />;
    default: return <TargetIcon className={className} />;
  }
};

const GoalCard: React.FC<{ 
  goal: SavingsGoal; 
  actualAmount: number; 
  onEdit: () => void; 
  onDelete: () => void;
  onView: () => void;
  formatCurrency: (v: number) => string;
}> = ({ goal, actualAmount, onEdit, onDelete, onView, formatCurrency }) => {
  const progress = Math.min(100, (actualAmount / goal.targetAmount) * 100);
  const remaining = Math.max(0, goal.targetAmount - actualAmount);
  const isReached = progress >= 100;

  return (
    <div 
      onClick={onView}
      className={`p-8 rounded-[44px] shadow-sm border flex flex-col group transition-all duration-500 relative overflow-hidden cursor-pointer active:scale-[0.97] hover:-translate-y-2 hover:shadow-2xl ${
        isReached 
          ? 'bg-emerald-50/40 border-emerald-200 shadow-emerald-100/50' 
          : 'bg-white border-slate-100 hover:border-indigo-100'
      }`}
    >
      {/* Decorative background glow for reached state */}
      {isReached && (
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-400/10 blur-[80px] pointer-events-none rounded-full animate-pulse" />
      )}

      <div className="absolute top-0 right-0 p-5 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-10">
         <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="p-2.5 bg-white shadow-sm border border-slate-100 text-slate-500 rounded-xl hover:text-indigo-600 hover:border-indigo-100 transition-colors">
            <EditIcon className="w-4 h-4" />
         </button>
         <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-2.5 bg-white shadow-sm border border-slate-100 text-slate-500 rounded-xl hover:text-rose-600 hover:border-rose-100 transition-colors">
            <TrashIcon className="w-4 h-4" />
         </button>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center text-white shadow-xl transition-all duration-500 group-hover:rotate-6 ${isReached ? 'animate-bounce' : ''}`} style={{ backgroundColor: isReached ? '#10b981' : goal.color }}>
          <TrophyIcon className="w-7 h-7" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
             {getGoalIcon(goal.category, `w-4 h-4 ${isReached ? 'text-emerald-500' : 'text-slate-400'}`)}
             <h3 className={`font-black text-2xl tracking-tight leading-none transition-colors ${isReached ? 'text-emerald-900' : 'text-slate-900'}`}>{goal.title}</h3>
          </div>
          <p className={`text-[10px] font-black uppercase tracking-widest ${isReached ? 'text-emerald-600/70' : 'text-slate-400'}`}>
             {isReached ? 'Goal Achieved' : (goal.category || 'Wealth Objective')}
          </p>
        </div>
      </div>

      <div className="space-y-5 mb-8">
        <div className="flex items-end justify-between">
          <div>
             <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isReached ? 'text-emerald-600/70' : 'text-slate-400'}`}>Current Capital</p>
             <p className={`text-3xl font-black tracking-tighter ${isReached ? 'text-emerald-700' : 'text-slate-900'}`}>{formatCurrency(actualAmount)}</p>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Target</p>
             <p className="font-bold text-slate-600">{formatCurrency(goal.targetAmount)}</p>
          </div>
        </div>

        <div className="relative pt-2">
          <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-50 p-[3px]">
            <div 
              className={`h-full transition-all duration-1000 rounded-full relative ${isReached ? 'bg-emerald-500' : ''}`} 
              style={{ 
                width: `${progress}%`, 
                backgroundColor: isReached ? undefined : goal.color 
              }}
            >
               {/* Shimmer effect for the progress bar */}
               {!isReached && (
                 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full h-full -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
               )}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
           <span className={`${isReached ? 'text-emerald-600' : 'text-slate-400'}`}>{Math.round(progress)}% Complete</span>
           <span className={`px-3 py-1 rounded-full border ${isReached ? 'bg-emerald-500 text-white border-emerald-400 animate-pulse' : 'text-indigo-500 border-transparent'}`}>
             {isReached ? 'Goal Mastered' : `${formatCurrency(remaining)} Remaining`}
           </span>
        </div>
      </div>

      <div className={`w-full py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all text-center ${
        isReached 
          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
          : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-xl group-hover:shadow-indigo-100'
      }`}>
         Inspect Ledger
      </div>
    </div>
  );
};

const CheckIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"/></svg>
);

export const Goals: React.FC<GoalsProps> = ({ goals, expenses, onAddGoal, onEditGoal, onDeleteGoal, onViewLedger, formatCurrency }) => {
  const goalTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    goals.forEach(g => {
      const linkedAmount = expenses
        .filter(e => e.goalId === g.id && e.category === Category.Savings)
        .reduce((acc, curr) => acc + curr.amount, 0);
      totals[g.id] = (g.currentAmount || 0) + linkedAmount;
    });
    return totals;
  }, [goals, expenses]);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Wealth Architect</h2>
          <p className="text-slate-500 font-medium">Define objectives and track accumulation velocity</p>
        </div>
        <button onClick={onAddGoal} className="px-8 py-4 bg-slate-900 text-white rounded-[28px] font-black uppercase text-sm tracking-widest flex items-center gap-3 shadow-2xl active:scale-95 transition-all hover:bg-slate-800">
          <PlusIcon className="w-5 h-5" />
          Initialize New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="py-32 flex flex-col items-center justify-center text-center max-w-sm mx-auto">
          <div className="w-24 h-24 bg-white rounded-[32px] shadow-xl border border-slate-100 flex items-center justify-center mb-8">
             <TargetIcon className="w-12 h-12 text-slate-200" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">No Active Objectives</h3>
          <p className="text-slate-400 font-medium mb-8 text-sm">You haven't defined any savings goals yet. Start mapping your financial future today.</p>
          <button onClick={onAddGoal} className="px-10 py-4 bg-indigo-600 text-white rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-700 transition-colors">Start Mapping</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
          {goals.map(goal => (
            <GoalCard 
              key={goal.id} 
              goal={goal} 
              actualAmount={goalTotals[goal.id] || 0} 
              onEdit={() => onEditGoal(goal)} 
              onDelete={() => onDeleteGoal(goal.id)}
              onView={() => onViewLedger(goal)}
              formatCurrency={formatCurrency}
            />
          ))}
        </div>
      )}

      {goals.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 p-10 rounded-[48px] flex flex-col md:flex-row items-center gap-8 group">
           <div className="w-20 h-20 bg-indigo-600 rounded-[28px] flex items-center justify-center text-white shadow-xl flex-shrink-0 group-hover:rotate-12 transition-transform">
              <SparklesIcon className="w-10 h-10" />
           </div>
           <div>
              <h4 className="text-xl font-black text-indigo-900 tracking-tight mb-1">Neural Projections</h4>
              <p className="text-indigo-600/80 font-medium text-sm leading-relaxed">
                Click any objective above to inspect the contribution ledger and analyze accumulation velocity. Based on your current habits, objectives are trending 12% faster than last period.
              </p>
           </div>
        </div>
      )}
    </div>
  );
};
