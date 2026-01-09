
import React from 'react';
import { Expense, Category, SavingsGoal } from '../types';
import { TransactionRow } from '../components/SharedUI';

interface SavingsProps {
  expenses: Expense[];
  savingsGoals: SavingsGoal[];
  onEdit: (e: Expense) => void;
  formatCurrency: (v: number) => string;
}

export const Savings: React.FC<SavingsProps> = ({ expenses, savingsGoals, onEdit, formatCurrency }) => {
  const savingsTransactions = expenses.filter(e => e.category === Category.Savings);
  const totalSaved = savingsTransactions.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Capital Growth</h2>
          <p className="text-slate-500 font-medium">Your historical wealth building injections</p>
        </div>
        <div className="bg-indigo-600 px-8 py-4 rounded-[28px] text-white shadow-xl">
           <p className="text-[10px] font-black uppercase opacity-60">Cumulative Savings</p>
           <p className="text-3xl font-black">{formatCurrency(totalSaved)}</p>
        </div>
      </div>

      <div className="bg-white rounded-[44px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b bg-slate-50/50">
           <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Injection History</h3>
        </div>
        <div className="divide-y divide-slate-50">
          {savingsTransactions.length === 0 ? (
            <div className="p-20 text-center text-slate-400">
              <p className="font-black text-xl mb-2">No savings activity</p>
              <p className="text-sm font-medium">Link a transaction to a goal to see it here.</p>
            </div>
          ) : (
            savingsTransactions.map(exp => {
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
