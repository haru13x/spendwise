
import React, { useState } from 'react';
import { User } from '../types';
import { WalletIcon, SparklesIcon, MagicIcon } from '../components/Icons';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users: User[] = JSON.parse(localStorage.getItem('spendwise_users') || '[]');

    if (isLogin) {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid credentials. Try again or register.');
      }
    } else {
      if (users.some(u => u.email === email)) {
        setError('This email is already registered.');
        return;
      }
      const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
        password
      };
      localStorage.setItem('spendwise_users', JSON.stringify([...users, newUser]));
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden font-inter">
      {/* Branding Section */}
      <div className="bg-slate-900 md:w-1/2 p-12 flex flex-col justify-between text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent"></div>
        
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-14 h-14 bg-white rounded-[22px] flex items-center justify-center text-slate-900 shadow-2xl">
            <WalletIcon className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter">SpendWise</h1>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight">
            Design your <br />
            <span className="text-indigo-400">financial future.</span>
          </h2>
          <p className="text-slate-400 text-lg font-medium max-w-md leading-relaxed">
            Elite-tier expense auditing, neural insights, and wealth trajectory mapping—all in one secure vault.
          </p>
          <div className="flex gap-4 pt-4">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
              <SparklesIcon className="w-4 h-4 text-indigo-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">AI Driven</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
              <MagicIcon className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">Wealth Focused</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-12">
          <p className="text-slate-500 text-xs font-black uppercase tracking-[0.3em]">
            © 2025 SpendWise Systems
          </p>
        </div>
      </div>

      {/* Form Section */}
      <div className="md:w-1/2 bg-white flex items-center justify-center p-8 md:p-24 relative">
        <div className="max-w-md w-full space-y-12">
          <div>
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h3>
            <p className="text-slate-400 font-medium">
              {isLogin 
                ? 'Resume your financial intelligence journey.' 
                : 'Join the next generation of wealth builders.'}
            </p>
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm font-bold animate-in fade-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[24px] font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all"
                  required
                />
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Email Protocol</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[24px] font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-4">Secret Key</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[24px] font-bold outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all"
                required
              />
            </div>

            <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-[28px] font-black uppercase text-sm tracking-widest shadow-2xl active:scale-95 transition-all hover:bg-indigo-600">
              {isLogin ? 'Initialize Session' : 'Register Protocol'}
            </button>
          </form>

          <div className="text-center pt-8">
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-slate-400 text-sm font-bold hover:text-indigo-600 transition-colors"
            >
              {isLogin 
                ? "Don't have an account? Create one" 
                : "Already a member? Securely login"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
