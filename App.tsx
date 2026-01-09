
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, Category, AiInsight, Frequency, UserSettings, SavingsGoal, Budget, GoalCategory, User, TransactionTemplate, getCategoryIcon, DefaultCategories } from './types';
import { WalletIcon, TrendingUpIcon, SparklesIcon, SettingsIcon, MagicIcon, TargetIcon, PlusIcon, TrophyIcon, TrashIcon, CalendarIcon, RepeatIcon, EditIcon, CheckIcon, BookmarkIcon, LayoutIcon } from './components/Icons';
import { getFinancialInsights } from './services/geminiService';
import { TabButton, DetailItem, TransactionRow, formatFriendlyDate } from './components/SharedUI';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Expenses } from './pages/Expenses';
import { Savings } from './pages/Savings';
import { Goals } from './pages/Goals';
import { AiAdvisor } from './pages/AiAdvisor';
import { Auth } from './pages/Auth';

const GOAL_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#f43f5e'];
const DEFAULT_SETTINGS: UserSettings = {
  currencySymbol: '$',
  currencyPosition: 'prefix',
  decimalSeparator: '.',
  startingBalance: 0,
  customCategories: [],
};

type TabType = 'dashboard' | 'expenses' | 'savings' | 'goals' | 'ai';
type EntryMode = 'spend' | 'save' | 'income' | 'transfer';
type DeleteTargetType = 'expense' | 'goal' | 'budget' | 'template' | 'all' | 'category';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('spendwise_session');
    if (saved) return JSON.parse(saved);
    // Automatic admin login: default credentials
    return { id: 'admin-001', name: 'Admin User', email: 'admin@admin.com' };
  });

  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  
  // Data State - Scoped to User
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [templates, setTemplates] = useState<TransactionTemplate[]>([]);

  const [insights, setInsights] = useState<AiInsight[]>([]);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  
  const [showForm, setShowForm] = useState(false);
  const [entryMode, setEntryMode] = useState<EntryMode>('spend');
  const [showSettings, setShowSettings] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [viewingGoalDossier, setViewingGoalDossier] = useState<SavingsGoal | null>(null);
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);
  const [isEditingExpense, setIsEditingExpense] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: DeleteTargetType; label: string } | null>(null);

  // Form states
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalBase, setGoalBase] = useState('');
  const [goalColor, setGoalColor] = useState(GOAL_COLORS[0]);
  const [goalCategory, setGoalCategory] = useState<GoalCategory>(GoalCategory.General);
  
  // Custom Category State
  const [newCatName, setNewCatName] = useState('');

  // Expense Create fields
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(Category.Other);
  const [subcategory, setSubcategory] = useState('');
  const [vendor, setVendor] = useState('');
  const [expenseGoalId, setExpenseGoalId] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [endDate, setEndDate] = useState('');

  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState<string>(Category.Other);
  const [editDate, setEditDate] = useState('');
  const [editIsRecurring, setEditIsRecurring] = useState(false);
  const [editFrequency, setEditFrequency] = useState<Frequency>('monthly');
  const [editEndDate, setEditEndDate] = useState('');

  const allCategories = useMemo(() => [...DefaultCategories, ...settings.customCategories], [settings.customCategories]);

  // Load User Data
  useEffect(() => {
    if (currentUser) {
      const uId = currentUser.id;
      setExpenses(JSON.parse(localStorage.getItem(`spendwise_${uId}_expenses`) || '[]'));
      setSavingsGoals(JSON.parse(localStorage.getItem(`spendwise_${uId}_goals`) || '[]'));
      setBudgets(JSON.parse(localStorage.getItem(`spendwise_${uId}_budgets`) || '[]'));
      setTemplates(JSON.parse(localStorage.getItem(`spendwise_${uId}_templates`) || '[]'));
      const savedSettings = localStorage.getItem(`spendwise_${uId}_settings`);
      setSettings(savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS);
    }
  }, [currentUser]);

  // Sync Data
  useEffect(() => {
    if (currentUser) {
      const uId = currentUser.id;
      localStorage.setItem(`spendwise_${uId}_expenses`, JSON.stringify(expenses));
      localStorage.setItem(`spendwise_${uId}_goals`, JSON.stringify(savingsGoals));
      localStorage.setItem(`spendwise_${uId}_budgets`, JSON.stringify(budgets));
      localStorage.setItem(`spendwise_${uId}_templates`, JSON.stringify(templates));
      localStorage.setItem(`spendwise_${uId}_settings`, JSON.stringify(settings));
    }
  }, [expenses, savingsGoals, budgets, templates, settings, currentUser]);

  const handleLogin = (user: User) => {
    localStorage.setItem('spendwise_session', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('spendwise_session');
    setCurrentUser(null);
    setCurrentTab('dashboard');
  };

  const formatCurrency = useCallback((val: number) => {
    const formatted = val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return settings.currencyPosition === 'prefix' ? `${settings.currencySymbol}${formatted}` : `${formatted}${settings.currencySymbol}`;
  }, [settings]);

  const fetchInsights = useCallback(async () => {
    if (expenses.length < 3) return;
    setIsLoadingInsights(true);
    const newInsights = await getFinancialInsights(expenses);
    setInsights(newInsights);
    setIsLoadingInsights(false);
  }, [expenses]);

  useEffect(() => {
    if (expenses.length > 5 && insights.length === 0) fetchInsights();
  }, [expenses, fetchInsights, insights.length]);

  const stats = useMemo(() => {
    const totalSpent = expenses.filter(e => e.category !== Category.Income && e.category !== Category.Savings).reduce((acc, curr) => acc + curr.amount, 0);
    const totalSaved = expenses.filter(e => e.category === Category.Savings).reduce((acc, curr) => acc + curr.amount, 0);
    const totalIncome = expenses.filter(e => e.category === Category.Income).reduce((acc, curr) => acc + curr.amount, 0);
    
    // Liquidity Logic: subtract money that was "transferred" or saved
    const totalLiquidity = settings.startingBalance + totalIncome - totalSpent - totalSaved;
    
    // surplus is what's left after spending and saving (represents unallocated monthly funds)
    const netFlow = totalIncome - totalSpent - totalSaved;
    
    return { totalSpent, totalSaved, totalIncome, netFlow, totalLiquidity };
  }, [expenses, settings.startingBalance]);

  const budgetStats = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return budgets.map(budget => {
      const spent = expenses.filter(e => {
        const d = new Date(e.date);
        return e.category === budget.category && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).reduce((acc, curr) => acc + curr.amount, 0);
      return { ...budget, spent, progress: budget.amount > 0 ? (spent / budget.amount) * 100 : 0 };
    });
  }, [budgets, expenses]);

  const chartData = useMemo(() => {
    const groups = expenses.reduce((acc: any, curr) => {
      const dateKey = curr.date;
      if (!acc[dateKey]) acc[dateKey] = { date: dateKey, spending: 0, saving: 0 };
      if (curr.category === Category.Savings) acc[dateKey].saving += curr.amount;
      else if (curr.category !== Category.Income) acc[dateKey].spending += curr.amount;
      return acc;
    }, {});
    return Object.values(groups).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [expenses]);

  const wealthScore = useMemo(() => {
    if (expenses.length === 0) return 0;
    const incomeWeight = stats.totalIncome > 0 ? Math.min(40, (stats.totalIncome / (stats.totalSpent + 1)) * 20) : 0;
    const savingsWeight = stats.totalSaved > 0 ? Math.min(60, (stats.totalSaved / (stats.totalIncome + 1)) * 100) : 0;
    return Math.round(Math.min(100, 20 + incomeWeight + savingsWeight));
  }, [expenses, stats]);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFloat(goalTarget);
    const baseVal = parseFloat(goalBase) || 0;
    if (editingGoal) {
      setSavingsGoals(prev => prev.map(g => g.id === editingGoal.id ? { ...g, title: goalTitle, targetAmount: targetVal, currentAmount: baseVal, color: goalColor, category: goalCategory } : g));
    } else {
      setSavingsGoals(prev => [...prev, { id: crypto.randomUUID(), title: goalTitle, targetAmount: targetVal, currentAmount: baseVal, color: goalColor, category: goalCategory }]);
    }
    setShowGoalModal(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { id, type } = deleteTarget;
    if (type === 'goal') setSavingsGoals(prev => prev.filter(g => g.id !== id));
    else if (type === 'expense') setExpenses(prev => prev.filter(e => e.id !== id));
    else if (type === 'budget') setBudgets(prev => prev.filter(b => b.id !== id));
    else if (type === 'template') setTemplates(prev => prev.filter(t => t.id !== id));
    else if (type === 'category') setSettings(prev => ({ ...prev, customCategories: prev.customCategories.filter(c => c !== id) }));
    setDeleteTarget(null);
    setViewingExpense(null);
    setViewingGoalDossier(null);
  };

  const openEntryForm = (mode: EntryMode) => {
    setEntryMode(mode);
    setTitle(''); 
    setAmount(''); 
    setSubcategory(''); 
    setVendor(''); 
    setExpenseGoalId(''); 
    setNote('');
    setIsRecurring(false); 
    setEndDate('');
    if (mode === 'save' || mode === 'transfer') {
      setCategory(Category.Savings);
      if (mode === 'transfer') {
        setTitle('Surplus Reinvestment');
        setAmount(Math.max(0, stats.netFlow).toString());
      }
    }
    else if (mode === 'income') setCategory(Category.Income);
    else setCategory(Category.Food);
    setShowForm(true);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;
    const newExp: Expense = { 
      id: crypto.randomUUID(), title, amount: parseFloat(amount), category, 
      subcategory: subcategory || undefined, vendor: vendor || undefined,
      goalId: category === Category.Savings ? expenseGoalId : undefined, 
      note, date, isRecurring, frequency: isRecurring ? frequency : undefined,
      endDate: isRecurring && endDate ? endDate : undefined
    };
    setExpenses(prev => [newExp, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setShowForm(false);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingExpense) return;
    const updated: Expense = {
      ...viewingExpense,
      title: editTitle,
      amount: parseFloat(editAmount),
      category: editCategory,
      date: editDate,
      isRecurring: editIsRecurring,
      frequency: editIsRecurring ? editFrequency : undefined,
      endDate: editIsRecurring && editEndDate ? editEndDate : undefined
    };
    setExpenses(prev => prev.map(exp => exp.id === updated.id ? updated : exp));
    setViewingExpense(null);
    setIsEditingExpense(false);
  };

  const updateCategoryBudget = (cat: string, val: string) => {
    const amt = parseFloat(val);
    if (isNaN(amt)) return;
    const existing = budgets.find(b => b.category === cat);
    if (existing) setBudgets(prev => prev.map(b => b.category === cat ? { ...b, amount: amt } : b));
    else setBudgets(prev => [...prev, { id: crypto.randomUUID(), category: cat, amount: amt }]);
  };

  const addCustomCategory = () => {
    if (!newCatName.trim()) return;
    if (allCategories.includes(newCatName.trim())) return;
    setSettings(prev => ({ ...prev, customCategories: [...prev.customCategories, newCatName.trim()] }));
    setNewCatName('');
  };

  if (!currentUser) return <Auth onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-32 font-inter">
      <header className="bg-white/80 backdrop-blur-3xl border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-900 rounded-[18px] flex items-center justify-center text-white shadow-2xl">
              <WalletIcon className="w-7 h-7" />
            </div>
            <h1 className="font-black text-2xl tracking-tighter hidden sm:block">SpendWise</h1>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Available Balance</span>
                <span className={`text-sm font-black ${stats.totalLiquidity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {formatCurrency(stats.totalLiquidity)}
                </span>
             </div>
             <button onClick={() => setShowSettings(true)} className="p-3.5 bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-2xl transition-all">
                <SettingsIcon className="w-6 h-6" />
             </button>
             <div className="h-10 w-[1px] bg-slate-200 mx-2"></div>
             <div className="flex items-center gap-2">
               <button onClick={() => openEntryForm('spend')} className="bg-white border border-slate-200 text-slate-900 px-5 py-3 rounded-[20px] font-black text-xs uppercase transition-all shadow-sm hover:border-indigo-500 active:scale-95">Spend</button>
               <button onClick={() => openEntryForm('income')} className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-5 py-3 rounded-[20px] font-black text-xs uppercase transition-all shadow-sm hover:bg-emerald-100 active:scale-95">Income</button>
               <button onClick={() => openEntryForm('save')} className="bg-indigo-600 text-white px-5 py-3 rounded-[20px] font-black text-xs uppercase transition-all shadow-xl hover:bg-indigo-700 active:scale-95">Save</button>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-10 pb-16">
        {currentTab === 'dashboard' && <Dashboard stats={stats} wealthScore={wealthScore} chartData={chartData} insights={insights} formatCurrency={formatCurrency} onDeepDive={() => setCurrentTab('ai')} budgetStats={budgetStats} onManageBudgets={() => setShowBudgetModal(true)} savingsGoals={savingsGoals} expenses={expenses} onTransferSurplus={() => openEntryForm('transfer')} />}
        {currentTab === 'expenses' && <Expenses expenses={expenses} savingsGoals={savingsGoals} budgetStats={budgetStats} onManageBudgets={() => setShowBudgetModal(true)} onExport={() => {}} onEdit={(e) => {setViewingExpense(e); setIsEditingExpense(false);}} formatCurrency={formatCurrency} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}
        {currentTab === 'savings' && <Savings expenses={expenses} savingsGoals={savingsGoals} onEdit={(e) => {setViewingExpense(e); setIsEditingExpense(false);}} formatCurrency={formatCurrency} />}
        {currentTab === 'goals' && <Goals goals={savingsGoals} expenses={expenses} onAddGoal={() => {setEditingGoal(null); setShowGoalModal(true);}} onEditGoal={(g) => {setEditingGoal(g); setGoalTitle(g.title); setGoalTarget(g.targetAmount.toString()); setGoalBase(g.currentAmount.toString()); setGoalColor(g.color); setGoalCategory(g.category || GoalCategory.General); setShowGoalModal(true);}} onDeleteGoal={(id) => setDeleteTarget({id, type: 'goal', label: 'Goal'})} onViewLedger={(g) => setViewingGoalDossier(g)} formatCurrency={formatCurrency} />}
        {currentTab === 'ai' && <AiAdvisor expenses={expenses} formatCurrency={formatCurrency} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-3xl border-t border-slate-200 z-40 h-24 shadow-2xl">
        <div className="max-w-2xl mx-auto h-full px-8 flex items-center justify-between">
          <TabButton active={currentTab === 'dashboard'} onClick={() => setCurrentTab('dashboard')} icon={<TrendingUpIcon className="w-6 h-6" />} label="Trends" />
          <TabButton active={currentTab === 'expenses'} onClick={() => setCurrentTab('expenses')} icon={<WalletIcon className="w-6 h-6" />} label="Expenses" />
          <TabButton active={currentTab === 'savings'} onClick={() => setCurrentTab('savings')} icon={<TargetIcon className="w-6 h-6" />} label="Savings" />
          {/* FIXED: syntax error setCurrentTab('goals') */}
          <TabButton active={currentTab === 'goals'} onClick={() => setCurrentTab('goals')} icon={<MagicIcon className="w-6 h-6" />} label="Goals" />
          <TabButton active={currentTab === 'ai'} onClick={() => setCurrentTab('ai')} icon={<SparklesIcon className="w-6 h-6" />} label="AI Lab" />
        </div>
      </nav>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[120] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in" onClick={() => setShowSettings(false)}></div>
          <div className="bg-white w-full max-w-md h-full relative z-10 shadow-2xl animate-in slide-in-from-right flex flex-col p-10">
            <div className="flex items-center justify-between mb-12">
               <h2 className="text-3xl font-black tracking-tighter text-slate-900">Configuration</h2>
               <button onClick={() => setShowSettings(false)} className="text-slate-400 text-2xl">✕</button>
            </div>
            <div className="space-y-10 flex-1 overflow-y-auto hide-scrollbar">
               <section className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Financial Identity</h3>
                  <div className="p-6 bg-slate-50 rounded-[28px] border border-slate-100 space-y-4">
                     <div>
                        <p className="text-sm font-black text-slate-900">{currentUser.name}</p>
                        <p className="text-[10px] text-slate-500 font-bold">{currentUser.email}</p>
                     </div>
                     <button onClick={handleLogout} className="w-full py-4 bg-white border border-slate-200 text-rose-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-rose-50 transition-all">Logout</button>
                  </div>
               </section>

               <section className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Custom Categories</h3>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                       <input 
                         type="text" 
                         placeholder="New label..." 
                         value={newCatName}
                         onChange={(e) => setNewCatName(e.target.value)}
                         className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 font-bold text-xs outline-none" 
                       />
                       <button onClick={addCustomCategory} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {settings.customCategories.map(cat => (
                        <div key={cat} className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center gap-2 group">
                          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{cat}</span>
                          <button onClick={() => setDeleteTarget({id: cat, type: 'category', label: cat})} className="text-rose-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-3 h-3" /></button>
                        </div>
                      ))}
                    </div>
                  </div>
               </section>

               <section className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Budgets</h3>
                  <div className="space-y-3">
                    {budgets.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No limits set. Manage budgets from the Trends or Expenses tab.</p>
                    ) : (
                      budgets.map(b => (
                        <div key={b.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                           <div className="flex items-center gap-3">
                              <span className="text-lg">{getCategoryIcon(b.category)}</span>
                              <p className="text-xs font-black text-slate-900 uppercase">{b.category}</p>
                           </div>
                           <p className="text-xs font-black text-indigo-600">{formatCurrency(b.amount)}</p>
                        </div>
                      ))
                    )}
                  </div>
               </section>
            </div>
          </div>
        </div>
      )}

      {/* Threshold Architect Modal */}
      {showBudgetModal && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowBudgetModal(false)}></div>
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg relative z-10 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95">
             <div className="p-10 border-b bg-slate-50 flex items-center justify-between shrink-0">
                <div>
                   <h3 className="text-2xl font-black tracking-tighter">Budget Architect</h3>
                   <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Monthly consumption limits</p>
                </div>
                <button onClick={() => setShowBudgetModal(false)} className="text-slate-400">✕</button>
             </div>
             <div className="flex-1 overflow-y-auto p-10 space-y-4 hide-scrollbar">
                {allCategories.filter(c => c !== Category.Income && c !== Category.Savings).map(cat => {
                   const budget = budgets.find(b => b.category === cat);
                   return (
                     <div key={cat} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-[24px] gap-4">
                        <div className="flex items-center gap-3 shrink-0">
                           <span className="text-xl">{getCategoryIcon(cat)}</span>
                           <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{cat}</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{settings.currencySymbol}</span>
                           <input 
                              type="number" 
                              value={budget?.amount || ''} 
                              onChange={(e) => updateCategoryBudget(cat, e.target.value)}
                              placeholder="0" 
                              className="w-24 px-3 py-2 bg-white border border-slate-200 rounded-xl font-black text-xs outline-none focus:ring-2 focus:ring-indigo-500/20"
                           />
                        </div>
                     </div>
                   );
                })}
             </div>
             <div className="p-10 border-t bg-slate-50 shrink-0">
                <button onClick={() => setShowBudgetModal(false)} className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black uppercase text-xs tracking-widest shadow-xl shadow-indigo-100 active:scale-95 transition-all">
                  Finalize Thresholds
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Entry Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowForm(false)}></div>
          <div className="bg-white rounded-[48px] shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-in slide-in-from-bottom-12 flex flex-col max-h-[90vh]">
            <div className={`p-10 border-b flex justify-between items-center shrink-0 ${entryMode === 'save' || entryMode === 'transfer' ? 'bg-indigo-50/50' : entryMode === 'income' ? 'bg-emerald-50/50' : 'bg-[#fafafa]'}`}>
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                {entryMode === 'spend' ? 'Record Spend' : entryMode === 'save' ? 'Commit Saving' : entryMode === 'transfer' ? 'Transfer Surplus' : 'New Income'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-slate-400 text-xl font-black">✕</button>
            </div>

            <div className="overflow-y-auto hide-scrollbar p-10 space-y-8 flex-1">
              <form onSubmit={handleAddExpense} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Entry Description</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={entryMode === 'income' ? 'Salary, Freelance, etc.' : 'Merchant name...'} className="w-full px-6 py-5 bg-slate-50 border rounded-[28px] font-black text-xl outline-none" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Amount</label>
                    <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full px-6 py-4 bg-slate-50 border rounded-[24px] font-black outline-none" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border rounded-[24px] font-black outline-none" required />
                  </div>
                </div>

                {entryMode === 'spend' && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Category</label>
                      <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border rounded-[24px] font-bold outline-none">
                        {allCategories.filter(c => c !== Category.Income && c !== Category.Savings).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                  </div>
                )}

                {(entryMode === 'save' || entryMode === 'transfer') && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-indigo-600 ml-4">Assign to Wealth Goal</label>
                    <select value={expenseGoalId} onChange={(e) => setExpenseGoalId(e.target.value)} className="w-full px-6 py-4 bg-indigo-50 border-indigo-100 border rounded-[24px] font-black outline-none" required>
                      <option value="">Select objective...</option>
                      {savingsGoals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
                    </select>
                  </div>
                )}

                <div className="flex gap-4">
                  <button type="submit" className={`flex-1 py-6 rounded-[28px] font-black uppercase text-lg shadow-2xl active:scale-95 transition-all ${entryMode === 'save' || entryMode === 'transfer' ? 'bg-indigo-600 text-white shadow-indigo-200' : entryMode === 'income' ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-slate-900 text-white shadow-slate-200'}`}>
                    {entryMode === 'save' || entryMode === 'transfer' ? 'Commit Transfer' : entryMode === 'income' ? 'Confirm Inflow' : 'Record Transaction'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl animate-in fade-in" onClick={() => setDeleteTarget(null)}></div>
          <div className="bg-white rounded-[48px] shadow-2xl w-full max-sm relative z-10 overflow-hidden p-10 text-center space-y-6">
             <h3 className="text-2xl font-black">Confirm Deletion</h3>
             <p className="text-slate-500 font-medium">Remove "{deleteTarget.label}"?</p>
             <div className="flex flex-col gap-3">
               <button onClick={handleConfirmDelete} className="w-full py-5 bg-rose-600 text-white rounded-[24px] font-black uppercase text-xs">Confirm</button>
               <button onClick={() => setDeleteTarget(null)} className="w-full py-5 bg-slate-50 text-slate-400 rounded-[24px] font-black uppercase text-xs">Cancel</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
