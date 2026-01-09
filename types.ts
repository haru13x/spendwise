
export const DefaultCategories = [
  'Food',
  'Transport',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Health',
  'Income',
  'Savings',
  'Other'
];

export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Shopping = 'Shopping',
  Entertainment = 'Entertainment',
  Utilities = 'Utilities',
  Health = 'Health',
  Income = 'Income',
  Savings = 'Savings',
  Other = 'Other'
}

export enum GoalCategory {
  General = 'General',
  Housing = 'Housing',
  Travel = 'Travel',
  Vehicle = 'Vehicle',
  Education = 'Education',
  Emergency = 'Emergency',
  Retirement = 'Retirement'
}

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
}

export interface UserSettings {
  currencySymbol: string;
  currencyPosition: 'prefix' | 'suffix';
  decimalSeparator: '.' | ',';
  startingBalance: number;
  customCategories: string[];
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  subcategory?: string;
  vendor?: string;
  date: string;
  note?: string;
  isRecurring?: boolean;
  frequency?: Frequency;
  endDate?: string;
  goalId?: string; 
  parentId?: string; 
}

export interface TransactionTemplate {
  id: string;
  title: string;
  amount: number;
  category: string;
  subcategory?: string;
  vendor?: string;
  note?: string;
  icon?: string;
}

export interface Budget {
  id: string;
  category: string;
  amount: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  category?: GoalCategory;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  color: string;
}

export interface AiInsight {
  type: 'saving' | 'warning' | 'tip' | 'praise';
  message: string;
}

export interface MinimizationAction {
  title: string;
  description: string;
  estimatedMonthlySaving: number;
  impact: 'low' | 'medium' | 'high';
  category: string;
}

export interface MinimizationPlan {
  summary: string;
  actions: MinimizationAction[];
  totalPotentialSaving: number;
}

export const getCategoryColor = (cat: string) => {
  switch (cat) {
    case 'Food': return 'bg-orange-50 text-orange-500';
    case 'Shopping': return 'bg-pink-50 text-pink-500';
    case 'Savings': return 'bg-indigo-50 text-indigo-600';
    case 'Income': return 'bg-emerald-50 text-emerald-500';
    case 'Transport': return 'bg-blue-50 text-blue-500';
    case 'Entertainment': return 'bg-purple-50 text-purple-500';
    case 'Health': return 'bg-rose-50 text-rose-500';
    case 'Utilities': return 'bg-amber-50 text-amber-500';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getCategoryIcon = (cat: string) => {
  switch (cat) {
    case 'Food': return '🍔';
    case 'Shopping': return '🛍️';
    case 'Savings': return '💰';
    case 'Income': return '💵';
    case 'Transport': return '🚗';
    case 'Entertainment': return '🎬';
    case 'Utilities': return '⚡';
    case 'Health': return '🏥';
    default: return '📦';
  }
};
