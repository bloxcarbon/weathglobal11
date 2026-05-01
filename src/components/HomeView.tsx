import React from 'react';
import { motion } from 'motion/react';

export default function HomeView() {
  return (
    <main className="flex-1 flex flex-col justify-center px-12 pt-16 relative overflow-hidden" id="main-view">
      {/* Animated Background Blobs */}
      <motion.div 
        animate={{
          x: [0, 50, -20, 0],
          y: [0, -30, 40, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute top-1/4 -right-20 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none z-0"
      />
      <motion.div 
        animate={{
          x: [0, -40, 60, 0],
          y: [0, 50, -40, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute bottom-1/4 -left-20 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0"
      />

      <div className="max-w-6xl relative mx-auto w-full z-10 py-20 text-center flex flex-col items-center">
        
        <div className="flex flex-col gap-4 mb-8 items-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 text-[10px] font-mono text-brand-accent/40 tracking-[0.3em] uppercase mb-4"
            id="tag-brand-name"
          >
            Presented by <span className="text-brand-accent font-bold drop-shadow-[0_0_8px_var(--text-primary)]">GlobalWealth</span>
          </motion.span>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
            className="text-[50px] md:text-[90px] font-black leading-[0.9] tracking-tighter uppercase font-display text-brand-accent"
            id="hero-title"
          >
            Building the Future <br/>
            Of <span className="text-stroke text-transparent">Digital</span> <br/>
            Prosperity.
          </motion.h1>
        </div>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-lg md:text-xl text-brand-accent/50 max-w-2xl leading-relaxed mb-12"
          id="hero-paragraph"
        >
          GlobalWealth is redefining the intersection of finance, data, and interactive media. Join the evolution of modern wealth intelligence.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-6 mb-20"
          id="hero-cta"
        >
          <motion.button 
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="px-10 py-5 bg-brand-accent text-brand-black font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-[0_0_20px_var(--border-color)] rounded-sm"
            id="btn-primary"
          >
            Explore Markets
          </motion.button>
          <button 
            className="px-10 py-5 border border-brand-accent/10 bg-brand-accent/5 text-brand-accent font-bold text-xs uppercase tracking-widest hover:bg-brand-accent/10 transition-all rounded-sm"
            id="btn-secondary"
          >
            About the Platform
          </button>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-6" id="release-cards">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="group relative w-full md:w-[320px] h-44 bg-brand-accent/5 border border-brand-accent/10 rounded-xl p-6 flex flex-col justify-between hover:bg-brand-accent/10 transition-all cursor-pointer"
            id="card-latest-release"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase tracking-widest text-brand-accent/40 font-mono">Market Analysis</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1 tracking-tight text-brand-accent">Wealth Report</h3>
              <p className="text-xs text-brand-accent/40 leading-snug">Global distribution trends and emerging economy insights.</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="group relative w-full md:w-[320px] h-44 bg-brand-accent/5 border border-brand-accent/10 rounded-xl p-6 flex flex-col justify-between hover:bg-brand-accent/10 transition-all cursor-pointer"
            id="card-studio-log"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase tracking-widest text-brand-accent/40 font-mono">Real-Time Data</span>
              <span className="text-[10px] text-brand-accent/40 font-mono">LIVE</span>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1 tracking-tight text-brand-accent">Billionaire Index</h3>
              <p className="text-xs text-brand-accent/40 leading-snug">Tracking the net worth of the world's most influential figures.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
