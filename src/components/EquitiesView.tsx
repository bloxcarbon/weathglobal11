import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, BarChart3, PieChart, Activity, Globe } from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function EquitiesView() {
  const sectors = [
    { name: 'Technology', performance: '+2.8%', stocks: ['NVDA', 'AAPL', 'MSFT'], color: 'text-purple-500' },
    { name: 'Finance', performance: '+0.5%', stocks: ['JPM', 'GS', 'BAC'], color: 'text-blue-500' },
    { name: 'Energy', performance: '-1.2%', stocks: ['XOM', 'CVX', 'SHEL'], color: 'text-orange-500' },
    { name: 'Healthcare', performance: '+0.2%', stocks: ['LLY', 'UNH', 'JNJ'], color: 'text-emerald-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-12 py-20">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="mb-16"
      >
        <span className="text-[10px] font-mono text-brand-accent/40 tracking-[0.3em] uppercase mb-4 block">
          Global Equity Markets
        </span>
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-display text-brand-accent mb-6">
          Equity <br/> <span className="text-stroke text-transparent">Powerhouse</span>
        </h1>
        <p className="text-brand-accent/50 max-w-2xl text-lg leading-relaxed">
          The heartbeat of global commerce. Real-time insights into market capitalization, sector rotation, and corporate dominance.
        </p>
      </motion.div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {sectors.map((sector) => (
          <motion.div 
            key={sector.name}
            variants={item}
            className="group p-8 bg-brand-accent/5 border border-brand-accent/10 rounded-2xl hover:bg-brand-accent/10 transition-all cursor-pointer"
          >
            <div className="flex justify-between items-start mb-8">
              <div className={`w-12 h-12 bg-brand-accent/5 rounded-xl flex items-center justify-center ${sector.color}`}>
                <PieChart size={24} />
              </div>
              <span className={`text-xs font-mono font-bold ${sector.performance.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
                {sector.performance}
              </span>
            </div>
            <h3 className="text-2xl font-black text-brand-accent mb-1 tracking-tight">{sector.name}</h3>
            <div className="flex gap-2 mb-6">
              {sector.stocks.map(s => (
                <span key={s} className="text-[9px] font-mono bg-brand-accent/5 px-2 py-0.5 rounded border border-brand-accent/10 text-brand-accent/60">
                  {s}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 text-emerald-500">
              <TrendingUp size={14} />
              <span className="text-[10px] uppercase font-black tracking-widest">Bullish Momentum</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
