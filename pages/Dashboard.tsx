
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts';
import { StatCard } from '../components/SharedUI';
import { 
  TrendingUpIcon, 
  WalletIcon, 
  TrophyIcon, 
  SparklesIcon, 
  MagicIcon, 
  TrashIcon, 
  CheckIcon,
  TargetIcon,
  SettingsIcon,
  PlusIcon,
  CalendarIcon
} from '../components/Icons';
import { AiInsight, Category } from '../types';

interface DashboardProps {
  stats: any;
  wealthScore: number;
  chartData: any[];
  insights: AiInsight[];
  formatCurrency: (v: number) => string;
  onDeepDive: () => void;
  budgetStats: any[];
  onManageBudgets: () => void;
  savingsGoals: any[];
  expenses: any[];
  onTransferSurplus: () => void;
}

const InsightCard: React.FC<{ insight: AiInsight }> = ({ insight }) => {
  const getStyles = () => {
    switch (insight.type) {
      case 'saving':
        return {
          bg: 'bg-emerald-50',
          border: 'border-emerald-100',
          iconBg: 'bg-emerald-500',
          text: 'text-emerald-900',
          label: 'Savings Opportunity',
          Icon: WalletIcon
        };
      case 'warning':
        return {
          bg: 'bg-rose-50',
          border: 'border-rose-100',
          iconBg: 'bg-rose-500',
          text: 'text-rose-900',
          label: 'Critical Alert',
          Icon: TrashIcon
        };
      case 'praise':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-100',
          iconBg: 'bg-amber-500',
          text: 'text-amber-900',
          label: 'Milestone Reached',
          Icon: TrophyIcon
        };
      case 'tip':
      default:
        return {
          bg: 'bg-indigo-50',
          border: 'border-indigo-100',
          iconBg: 'bg-indigo-500',
          text: 'text-indigo-900',
          label: 'Smart Tip',
          Icon: MagicIcon
        };
    }
  };

  const style = getStyles();

  return (
    <div className={`p-6 rounded-[32px] border ${style.bg} ${style.border} flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:shadow-md flex-1 min-w-[300px]`}>
      <div className={`w-12 h-12 rounded-2xl ${style.iconBg} flex items-center justify-center text-white shadow-lg shrink-0`}>
        <style.Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className={`text-[10px] font-black uppercase tracking-widest opacity-60 ${style.text}`}>
            {style.label}
          </span>
        </div>
        <p className={`font-bold text-sm leading-relaxed ${style.text}`}>
          {insight.message}
        </p>
      </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  stats, 
  wealthScore, 
  chartData, 
  insights, 
  formatCurrency, 
  onDeepDive, 
  budgetStats, 
  onManageBudgets,
  savingsGoals,
  expenses,
  onTransferSurplus
}) => {
  const peakPerformance = useMemo(() => {
    if (chartData.length === 0) return null;
    const sortedBySpend = [...chartData].sort((a, b) => b.spending - a.spending);
    const sortedBySave = [...chartData].sort((a, b) => b.saving - a.saving);
    const validSpending = [...chartData].filter(d => d.spending > 0);
    const lowestSpend = validSpending.length > 0 ? [...validSpending].sort((a, b) => a.spending - b.spending)[0] : null;

    return {
      highestSpend: sortedBySpend[0],
      highestSave: sortedBySave[0],
      lowestSpend: lowestSpend
    };
  }, [chartData]);

  const goalPerformance = useMemo(() => {
    return savingsGoals.map(goal => {
      const contributions = expenses
        .filter(e => e.goalId === goal.id && e.category === Category.Savings)
        .reduce((acc, curr) => acc + curr.amount, 0);
      
      const total = (goal.currentAmount || 0) + contributions;
      const progress = (total / goal.targetAmount) * 100;
      
      return { ...goal, contributions, total, progress };
    });
  }, [savingsGoals, expenses]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Cash Flow Intelligence Header */}
      <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100">
        <div className="flex flex-col lg:flex-row gap-8 items-center">
           <div className="flex-1 space-y-4">
              <div>
                <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">Cash Flow Intelligence</h3>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Net Monthly Surplus</h2>
              </div>
              <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-md">
                This month, you've generated a surplus of <span className="text-indigo-600 font-black">{formatCurrency(stats.netFlow)}</span>. 
                Your inflow is trending <span className="text-emerald-600 font-black">{Math.round((stats.totalIncome / (stats.totalSpent + 1)) * 100)}%</span> relative to consumption.
              </p>
              {stats.netFlow > 0 && (
                <button onClick={onTransferSurplus} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2">
                   <TargetIcon className="w-4 h-4" /> Transfer Surplus to Goal
                </button>
              )}
           </div>
           <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full lg:w-auto">
              <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col items-center text-center">
                 <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Total Inflow</span>
                 <span className="text-xl font-black text-emerald-600">{formatCurrency(stats.totalIncome)}</span>
              </div>
              <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col items-center text-center">
                 <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Total Outflow</span>
                 <span className="text-xl font-black text-rose-600">{formatCurrency(stats.totalSpent)}</span>
              </div>
              <div className={`p-6 rounded-[32px] border col-span-2 sm:col-span-1 flex flex-col items-center text-center transition-all ${stats.netFlow >= 0 ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 border-indigo-500' : 'bg-rose-600 text-white shadow-xl shadow-rose-100 border-rose-500'}`}>
                 <span className="text-[9px] font-black uppercase opacity-60 tracking-widest mb-2">Monthly Net</span>
                 <span className="text-xl font-black">{formatCurrency(stats.netFlow)}</span>
              </div>
           </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 p-8 rounded-[40px] shadow-2xl text-white flex flex-col justify-between relative overflow-hidden group">
           <TrophyIcon className="absolute top-0 right-0 p-8 opacity-20 w-24 h-24 group-hover:scale-110 transition-transform" />
           <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Wealth Score</p>
              <p className="text-5xl font-black tracking-tighter mb-4">{wealthScore}</p>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${wealthScore}%` }}></div>
              </div>
           </div>
        </div>
        <StatCard label="Account Balance" value={formatCurrency(stats.totalLiquidity)} icon={<WalletIcon className="text-emerald-600" />} color="bg-emerald-50" />
        <StatCard label="Monthly Savings" value={formatCurrency(stats.totalSaved)} icon={<TargetIcon className="text-indigo-600" />} color="bg-indigo-50" />
        <StatCard label="Savings Rate" value={`${Math.round((stats.totalSaved / (stats.totalIncome + 1)) * 100)}%`} icon={<TrendingUpIcon className="text-indigo-600" />} color="bg-indigo-50" />
      </div>

      <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 space-y-8">
        <div className="flex items-center justify-between">
           <div>
             <h3 className="font-black text-2xl tracking-tight text-slate-900">Neural Insights Feed</h3>
             <p className="text-slate-400 text-sm font-medium">Strategic intelligence curated by Gemini AI</p>
           </div>
           <button onClick={onDeepDive} className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 transition-all flex items-center gap-2">
             <SparklesIcon className="w-4 h-4 text-indigo-400" /> AI Analyst
           </button>
        </div>
        <div className="flex flex-col md:flex-row gap-4 overflow-x-auto pb-2 hide-scrollbar">
          {insights.length === 0 ? (
            <div className="flex-1 p-12 flex flex-col items-center justify-center text-center text-slate-400 gap-4 border-2 border-dashed border-slate-100 rounded-[32px]">
              <MagicIcon className="w-10 h-10 opacity-30" />
              <p className="text-sm font-bold">Awaiting data to calibrate neural insights...</p>
            </div>
          ) : (
            insights.map((insight, idx) => (
              <InsightCard key={idx} insight={insight} />
            ))
          )}
        </div>
      </section>

      <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-4">
          <div>
            <h3 className="font-black text-3xl tracking-tight text-slate-900">Capital Flow Dynamics</h3>
            <p className="text-slate-400 text-sm font-medium">Tracking high/low consumption and accumulation peaks</p>
          </div>
          <div className="flex items-center gap-3 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-100">
             <div className="flex items-center gap-2 pr-3 border-r border-slate-200">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Spending</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Savings</span>
             </div>
          </div>
        </div>

        <div className="h-[400px] w-full relative group/chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 40, right: 30, left: 10, bottom: 20 }}>
              <defs>
                <linearGradient id="colorSpendFull" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSaveFull" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} padding={{ left: 20, right: 20 }} tickFormatter={(d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#cbd5e1', fontSize: 10, fontWeight: 700}} tickFormatter={(v) => `$${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v}`} />
              <Tooltip cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }} contentStyle={{ borderRadius: '28px', border: '1px solid #f1f5f9', boxShadow: '0 30px 60px -12px rgba(0,0,0,0.12)', padding: '24px', backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }} formatter={(value: any) => [formatCurrency(value), '']} />
              <Area type="monotone" dataKey="spending" stroke="#ef4444" strokeWidth={5} fillOpacity={1} fill="url(#colorSpendFull)" dot={false} activeDot={{ r: 10, strokeWidth: 4, stroke: '#fff', fill: '#ef4444' }} />
              <Area type="monotone" dataKey="saving" stroke="#6366f1" strokeWidth={5} fillOpacity={1} fill="url(#colorSaveFull)" dot={false} activeDot={{ r: 10, strokeWidth: 4, stroke: '#fff', fill: '#6366f1' }} />
              
              {/* Highlight Highest Spend */}
              {peakPerformance?.highestSpend && peakPerformance.highestSpend.spending > 0 && (
                 <ReferenceDot x={peakPerformance.highestSpend.date} y={peakPerformance.highestSpend.spending} r={8} fill="#ef4444" stroke="#fff" strokeWidth={4} label={{ position: 'top', value: 'High', fill: '#ef4444', fontSize: 10, fontWeight: '900', className: 'uppercase tracking-[0.2em]' }} />
              )}
              {/* Highlight Lowest Spend (of non-zero days) */}
              {peakPerformance?.lowestSpend && peakPerformance.lowestSpend.spending > 0 && (
                 <ReferenceDot x={peakPerformance.lowestSpend.date} y={peakPerformance.lowestSpend.spending} r={8} fill="#ef4444" stroke="#fff" strokeWidth={4} label={{ position: 'bottom', value: 'Low', fill: '#ef4444', fontSize: 10, fontWeight: '900', className: 'uppercase tracking-[0.2em]' }} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-black text-2xl tracking-tight text-slate-900">Budget Thresholds</h3>
                <p className="text-slate-400 text-sm font-medium">Tracking consumption against monthly limits</p>
              </div>
              <button onClick={onManageBudgets} className="px-5 py-2.5 bg-slate-50 text-slate-400 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all shadow-sm border border-slate-100 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <PlusIcon className="w-4 h-4" /> Manage All
              </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {budgetStats.length === 0 ? (
              <div className="col-span-full py-16 flex flex-col items-center justify-center text-center text-slate-400 opacity-40 border-2 border-dashed border-slate-100 rounded-[40px]">
                <TargetIcon className="w-10 h-10 mb-4" />
                <p className="text-sm font-bold">No active budgets configured.</p>
              </div>
            ) : (
              budgetStats.map(b => (
                <div key={b.id} className="space-y-4 p-8 bg-slate-50 rounded-[40px] border border-slate-100 hover:bg-white transition-colors group">
                  <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest">
                    <span className="text-slate-900 flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-indigo-400"></div> {b.category}
                    </span>
                    <span className={b.progress > 100 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}>
                      {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-white rounded-full overflow-hidden shadow-inner border border-slate-100">
                    <div className={`h-full transition-all duration-1000 rounded-full ${b.progress > 90 ? 'bg-rose-500' : b.progress > 70 ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, b.progress)}%` }}></div>
                  </div>
                </div>
              ))
            )}
          </div>
      </section>

      <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-8">
           <h3 className="font-black text-2xl tracking-tight text-slate-900">Wealth Distribution</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {goalPerformance.length === 0 ? (
             <div className="col-span-full py-16 flex flex-col items-center justify-center text-center opacity-30 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
               <TargetIcon className="w-12 h-12 mb-4" />
               <p className="text-sm font-bold">No active wealth objectives detected.</p>
             </div>
           ) : (
             goalPerformance.map(goal => (
               <div key={goal.id} className="p-8 bg-slate-50 rounded-[40px] border border-slate-100 group hover:shadow-xl transition-all hover:bg-white">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-[18px] flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110" style={{ backgroundColor: goal.color }}>
                      <TrophyIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-black text-slate-900 tracking-tight">{goal.title}</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase">
                       <span className="text-slate-500 font-black">{formatCurrency(goal.total)} Saved</span>
                       <span className="text-indigo-600 font-black">{Math.round(goal.progress)}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-white rounded-full overflow-hidden shadow-inner border border-slate-100">
                      <div className="h-full transition-all duration-1000 rounded-full" style={{ width: `${Math.min(100, goal.progress)}%`, backgroundColor: goal.color }}></div>
                    </div>
                  </div>
               </div>
             ))
           )}
        </div>
      </section>
    </div>
  );
};
