
import React, { useState, useEffect, useRef } from 'react';
import { Expense, Category, MinimizationPlan, MinimizationAction } from '../types';
import { getMinimizationPlan, getSubscriptionAudit, askAiAssistant } from '../services/geminiService';
import { SparklesIcon, MagicIcon, TrendingUpIcon, TrashIcon, CheckIcon, WalletIcon } from '../components/Icons';

interface AiAdvisorProps {
  expenses: Expense[];
  formatCurrency: (v: number) => string;
}

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({ expenses, formatCurrency }) => {
  const [minimizationPlan, setMinimizationPlan] = useState<MinimizationPlan | null>(null);
  const [subscriptions, setSubscriptions] = useState<MinimizationAction[]>([]);
  const [isAuditing, setIsAuditing] = useState(false);
  const [isCheckingSubs, setIsCheckingSubs] = useState(false);
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'ai', text: "Hello! I'm your SpendWise AI strategist. I've analyzed your transaction flow. Would you like a deep-tissue expense audit or a subscription review today?" }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isThinking]);

  const runFullAudit = async () => {
    if (expenses.length < 5) return;
    setIsAuditing(true);
    const plan = await getMinimizationPlan(expenses);
    setMinimizationPlan(plan);
    setIsAuditing(false);
  };

  const runSubAudit = async () => {
    setIsCheckingSubs(true);
    const subs = await getSubscriptionAudit(expenses);
    setSubscriptions(subs);
    setIsCheckingSubs(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isThinking) return;

    const userText = userInput;
    setUserInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userText }]);
    setIsThinking(true);

    const aiResponse = await askAiAssistant(expenses, userText);
    setChatHistory(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsThinking(false);
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">Neural Mode Active</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">AI Financial Lab</h2>
          <p className="text-slate-500 font-medium">Strategic optimization and interactive financial intelligence</p>
        </div>
        <div className="flex gap-3">
           <button onClick={runFullAudit} disabled={isAuditing} className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center gap-2 disabled:opacity-50 transition-all active:scale-95">
             <MagicIcon className={`w-4 h-4 ${isAuditing ? 'animate-spin' : ''}`} />
             {isAuditing ? 'Auditing...' : 'Strategic Audit'}
           </button>
           <button onClick={runSubAudit} disabled={isCheckingSubs} className="px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-black uppercase text-xs tracking-widest shadow-sm flex items-center gap-2 disabled:opacity-50 transition-all active:scale-95">
             <TrendingUpIcon className={`w-4 h-4 rotate-180 ${isCheckingSubs ? 'animate-pulse' : ''}`} />
             Subscription Review
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-10">
          {/* Minimization Plan Section */}
          <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 h-fit">
            <div className="flex items-center justify-between mb-8">
               <h3 className="font-black text-2xl tracking-tight text-slate-900">Minimization Strategy</h3>
               {minimizationPlan && (
                 <div className="bg-emerald-50 text-emerald-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                   Potential: {formatCurrency(minimizationPlan.totalPotentialSaving)}/mo
                 </div>
               )}
            </div>

            {!minimizationPlan ? (
              <div className="py-20 text-center flex flex-col items-center gap-6 opacity-40">
                <MagicIcon className="w-16 h-16 text-slate-300" />
                <p className="text-sm font-bold max-w-xs mx-auto">Trigger a Strategic Audit to generate a neural-mapped path to reduce monthly burn.</p>
                {expenses.length < 5 && <p className="text-[10px] text-rose-500 uppercase font-black">Requires 5+ transactions</p>}
              </div>
            ) : (
              <div className="space-y-8">
                 <div className="p-6 bg-slate-50 rounded-[32px] border italic text-slate-600 text-sm leading-relaxed">
                   "{minimizationPlan.summary}"
                 </div>
                 <div className="space-y-4">
                    {minimizationPlan.actions.map((action, i) => (
                      <div key={i} className="flex items-start gap-4 p-5 bg-white border border-slate-100 rounded-[28px] hover:shadow-md transition-shadow">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          action.impact === 'high' ? 'bg-rose-50 text-rose-500' : 
                          action.impact === 'medium' ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-blue-500'
                        }`}>
                          <TrashIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                             <h4 className="font-black text-slate-900 text-sm">{action.title}</h4>
                             <span className="text-[10px] font-black text-emerald-600">+{formatCurrency(action.estimatedMonthlySaving)}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{action.description}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </section>

          {/* Subscription Section */}
          <section className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100">
            <h3 className="font-black text-2xl tracking-tight text-slate-900 mb-8">Subscription Bloat Audit</h3>
            {subscriptions.length === 0 && !isCheckingSubs ? (
              <div className="py-12 text-center opacity-40">
                <p className="text-sm font-bold">Review detected recurring commitments.</p>
              </div>
            ) : isCheckingSubs ? (
              <div className="py-12 flex flex-col items-center gap-4 text-slate-400">
                 <div className="w-8 h-8 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                 <span className="text-[10px] font-black uppercase tracking-widest">Scanning transactions...</span>
              </div>
            ) : (
              <div className="space-y-3">
                {subscriptions.map((sub, i) => (
                   <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                          <WalletIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{sub.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{sub.category}</p>
                        </div>
                      </div>
                      <span className="font-black text-xs text-slate-900">{formatCurrency(sub.estimatedMonthlySaving)}/mo</span>
                   </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Chat Analyst Section */}
        <div className="bg-slate-900 rounded-[56px] shadow-2xl flex flex-col h-[800px] sticky top-28 overflow-hidden">
           <div className="p-8 border-b border-white/10 flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-[18px] flex items-center justify-center text-indigo-400">
                 <SparklesIcon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-white font-black text-xl tracking-tight">Interactive Analyst</h3>
                <p className="text-slate-400 text-xs font-medium">Ask questions about your data</p>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-8 space-y-6 hide-scrollbar bg-slate-900">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-6 rounded-[32px] text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-lg font-bold' 
                      : 'bg-white/5 text-slate-300 rounded-tl-lg border border-white/5'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isThinking && (
                <div className="flex justify-start">
                   <div className="bg-white/5 p-6 rounded-[32px] rounded-tl-lg border border-white/5 flex gap-2">
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200"></div>
                   </div>
                </div>
              )}
              <div ref={chatEndRef} />
           </div>

           <div className="p-8 bg-slate-800/50 border-t border-white/5">
              <form onSubmit={handleSendMessage} className="relative">
                <input 
                  type="text" 
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Ask about spending patterns..." 
                  className="w-full bg-slate-900/80 text-white border border-white/10 px-6 py-5 rounded-[28px] pr-20 outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium placeholder:text-slate-600"
                />
                <button type="submit" disabled={isThinking} className="absolute right-3 top-3 bottom-3 px-6 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-indigo-500 transition-colors disabled:opacity-50">
                  Send
                </button>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
};
