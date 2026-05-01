import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, TrendingUp, TrendingDown, Users, FileText, Command } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  type: 'Asset' | 'Billionaire' | 'Page';
  id: string;
  name: string;
  symbol?: string;
  price?: string;
  change?: string;
  up?: boolean;
  rank?: string;
  value?: string;
  url?: string;
}

export default function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const assetCache = useRef<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Load cache once when component mounts or search opens
  useEffect(() => {
    const warmCache = async () => {
      if (assetCache.current.length > 0) return;
      try {
        const response = await fetch('/api/crypto/listings?start=1&limit=500');
        const data = await response.json();
        assetCache.current = (data.assets || []).map((a: any) => ({
          type: 'Asset' as const,
          id: a.symbol,
          name: a.name,
          symbol: a.symbol,
          price: `$${a.price.toLocaleString()}`,
          change: `${a.h24 >= 0 ? '+' : ''}${a.h24.toFixed(2)}%`,
          up: a.h24 >= 0,
          url: `/crypto/${a.symbol.toLowerCase()}`
        }));
      } catch (e) {
        console.error("Cache warming failed", e);
      }
    };
    if (isOpen) warmCache();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    // Instant Local Search - Lag Free
    const staticResults: SearchResult[] = [
      { type: 'Page', id: 'CRYPTO', name: 'Crypto Terminal v4.6', url: '/crypto' },
      { type: 'Page', id: 'EQUITIES', name: 'Global Equities', url: '/equities' },
      { type: 'Page', id: 'BILLIONAIRES', name: 'Billionaires - Titans of Capital', url: '/billionaires' },
    ].filter(r => r.name.toLowerCase().includes(trimmed)) as SearchResult[];

    const billionaireResults: SearchResult[] = [
      { id: 'ELON', name: 'Elon Musk', rank: '#1', value: '$210B' },
      { id: 'JEFF', name: 'Jeff Bezos', rank: '#2', value: '$198B' },
      { id: 'BERNARD', name: 'Bernard Arnault', rank: '#3', value: '$189B' },
      { id: 'MARK', name: 'Mark Zuckerberg', rank: '#4', value: '$178B' },
      { id: 'LARRY', name: 'Larry Ellison', rank: '#5', value: '$155B' },
    ].filter(b => b.name.toLowerCase().includes(trimmed))
     .map(b => ({ ...b, type: 'Billionaire' as const, url: '/billionaires' }));

    const assetResults = assetCache.current
      .filter(a => a.name.toLowerCase().includes(trimmed) || a.symbol?.toLowerCase().includes(trimmed))
      .slice(0, 8);

    setResults([...assetResults, ...billionaireResults, ...staticResults]);
  }, [query]);

  const handleSelect = (url: string) => {
    navigate(url);
    onClose();
    setQuery('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-brand-black/80 backdrop-blur-md"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="w-full max-w-2xl bg-brand-dark border border-brand-accent/10 rounded-xl shadow-2xl overflow-hidden relative z-10"
          >
            <div className="flex items-center px-6 py-4 border-b border-brand-accent/10">
              <Search className={`w-5 h-5 ${searching ? 'text-brand-accent animate-pulse' : 'text-brand-accent/40'}`} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search assets, billionaires, or pages (Cmd+K)"
                className="flex-1 bg-transparent border-none outline-none px-4 text-brand-accent placeholder:text-brand-accent/20 font-sans"
              />
              <button onClick={onClose} className="p-1 hover:bg-brand-accent/5 rounded-md transition-colors">
                <X className="w-5 h-5 text-brand-accent/40" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 no-scrollbar">
              {query === '' ? (
                <div className="p-4 text-center">
                  <p className="text-brand-accent/40 text-[11px] uppercase tracking-widest font-bold">Recent Searches</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {['NVDA', 'BTC', 'ETH', 'SOL', 'Billionaires'].map(tag => (
                      <button 
                        key={tag}
                        onClick={() => setQuery(tag)}
                        className="px-3 py-1.5 bg-brand-accent/5 rounded-full text-[10px] uppercase font-bold tracking-wider hover:bg-brand-accent/10 transition-colors text-brand-accent"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-1">
                  {results.map((item, idx) => (
                    <button
                      key={`${item.id}-${idx}`}
                      onClick={() => handleSelect(item.url || '/')}
                      className="w-full flex items-center gap-4 p-3 hover:bg-brand-accent/5 rounded-lg transition-colors group text-left"
                    >
                      <div className="w-10 h-10 bg-brand-accent/5 rounded flex items-center justify-center shrink-0">
                        {item.type === 'Asset' && <TrendingUp className={`w-5 h-5 ${item.up ? 'text-emerald-500' : 'text-rose-500'}`} />}
                        {item.type === 'Billionaire' && <Users className="w-5 h-5 text-blue-500" />}
                        {item.type === 'Page' && <FileText className="w-5 h-5 text-purple-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-brand-accent font-bold uppercase text-xs tracking-wider">{item.name}</span>
                          <span className="text-[10px] text-brand-accent/20 uppercase font-black tracking-[0.2em]">{item.type}</span>
                        </div>
                        {item.type === 'Asset' && (
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-brand-accent/60">{item.price}</span>
                            <span className={`text-[10px] font-mono ${item.up ? 'text-emerald-500' : 'text-rose-500'}`}>{item.change}</span>
                          </div>
                        )}
                        {item.type === 'Billionaire' && (
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-brand-accent/60">Rank {item.rank}</span>
                            <span className="text-[10px] font-mono text-emerald-500">{item.value}</span>
                          </div>
                        )}
                      </div>
                      <Command className="w-4 h-4 text-brand-accent/10 group-hover:text-brand-accent/40" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-brand-accent/40 text-sm italic">No records found for "{query}"</p>
                </div>
              )}
            </div>
            
            <div className="px-6 py-3 border-t border-brand-accent/10 flex items-center justify-between text-[9px] uppercase font-black tracking-widest text-brand-accent/20">
              <div className="flex gap-4">
                <span><kbd className="bg-brand-accent/5 px-1.5 py-0.5 rounded border border-brand-accent/10 mr-1 opacity-50">↑↓</kbd> Navigate</span>
                <span><kbd className="bg-brand-accent/5 px-1.5 py-0.5 rounded border border-brand-accent/10 mr-1 opacity-50">↵</kbd> Select</span>
              </div>
              <span>Results: {results.length}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
