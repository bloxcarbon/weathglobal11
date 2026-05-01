import React, { useState } from 'react';
import Navbar from './Navbar';
import MarketTicker from './MarketTicker';
import { motion } from 'motion/react';
import { ThemeProvider } from '../context/ThemeContext';
import GlobalSearch from './GlobalSearch';
import CoinRain from './CoinRain';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <ThemeProvider>
      <div className="flex flex-col min-h-screen relative bg-brand-black text-brand-accent transition-colors duration-500" id="app-layout">
        <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        
        {/* Base Grid Layer */}
        <div className="absolute inset-0 pointer-events-none opacity-100 grid-overlay z-0" />
        
        <Navbar onSearchOpen={() => setIsSearchOpen(true)} />
      
      <div className="pt-20">
        <MarketTicker />
      </div>

      <motion.main 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="flex-grow pt-10 relative z-10 text-brand-accent font-sans"
        id="main-content"
      >
        {children}
      </motion.main>
      
      <footer className="h-16 flex items-center justify-between px-12 border-t border-white/5 bg-transparent text-[10px] text-white/30 uppercase tracking-[0.2em] font-medium z-10" id="site-footer">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div>&copy; 2026 SenpaiStudio Collective</div>
          <div className="hidden md:flex gap-8">
            <span>Established 2018</span>
            <span>Tokyo / London / NYC</span>
          </div>
        </div>
      </footer>
    </div>
    </ThemeProvider>
  );
}
