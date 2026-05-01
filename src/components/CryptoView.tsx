import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Bitcoin, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  PieChart, 
  BarChart3, 
  ArrowUpRight, 
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { assetDataService } from '../services/AssetDataService';
import CoinRain from './CoinRain';

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CryptoErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Crypto Terminal Crash:', error, errorInfo);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[600px] flex flex-col items-center justify-center p-12 text-center bg-brand-accent/5 rounded-3xl border border-rose-500/20">
          <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-6 text-rose-500">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-2xl font-black text-brand-accent uppercase mb-2">Terminal Fatal Error</h2>
          <p className="text-brand-accent/40 text-sm max-w-md mb-8 italic">
            A critical failure occurred in the data virtualization engine. 2026 security protocols have halted the dashboard.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-8 py-3 bg-brand-accent text-brand-black rounded-full font-black uppercase text-xs hover:scale-105 transition-transform"
          >
            <RotateCcw size={16} />
            Reload Market Intelligence
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// --- Skeleton Component ---
const TableSkeleton = () => (
  <div className="animate-pulse">
    {[...Array(10)].map((_, i) => (
      <div key={i} className="grid grid-cols-[60px_1fr_140px_100px_100px_100px_140px_120px] px-8 py-5 border-b border-brand-accent/5 items-center">
        <div className="w-4 h-4 bg-brand-accent/10 rounded" />
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-accent/10 rounded-full" />
          <div className="flex flex-col gap-2">
            <div className="w-24 h-3 bg-brand-accent/10 rounded" />
            <div className="w-12 h-2 bg-brand-accent/10 rounded" />
          </div>
        </div>
        <div className="w-full flex justify-end"><div className="w-20 h-4 bg-brand-accent/10 rounded" /></div>
        <div className="w-full flex justify-end"><div className="w-12 h-3 bg-brand-accent/10 rounded" /></div>
        <div className="w-full flex justify-end"><div className="w-12 h-3 bg-brand-accent/10 rounded" /></div>
        <div className="w-full flex justify-end"><div className="w-12 h-3 bg-brand-accent/10 rounded" /></div>
        <div className="w-full flex justify-end"><div className="w-24 h-3 bg-brand-accent/10 rounded" /></div>
        <div className="flex justify-center"><div className="w-20 h-6 bg-brand-accent/10 rounded" /></div>
      </div>
    ))}
  </div>
);

interface CryptoAsset {
  id: number;
  rank: number;
  name: string;
  symbol: string;
  price: number;
  h1: number;
  h24: number;
  d7: number;
  marketCap: string;
  volume24h: string;
}

function CryptoTable() {
  const [activeFilter, setActiveFilter] = useState<'top' | 'trending' | 'gainers'>('top');
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState<CryptoAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [totalAssets, setTotalAssets] = useState(21348);
  const [currentPage, setCurrentPage] = useState(1);
  const [flashPrices, setFlashPrices] = useState<Record<string, 'up' | 'down' | null>>({});
  const [hoveredSparkline, setHoveredSparkline] = useState<{id: string, x: number, y: number, high: number, low: number} | null>(null);
  const navigate = useNavigate();

  const [searchResults, setSearchResults] = useState<CryptoAsset[] | null>(null);

  const fullDataCache = useRef<CryptoAsset[]>([]);

  const fetchListings = async (page: number, isInitial: boolean = false) => {
    if (isInitial) setLoading(true);
    else setIsRefreshing(true);

    try {
      const start = (page - 1) * 100 + 1;
      const response = await fetch(`/api/crypto/listings?start=${start}&limit=100`);
      if (!response.ok) throw new Error('API Sync Error');
      const result = await response.json();
      
      if (!result || !Array.isArray(result.assets)) {
        throw new Error('Malformed Data Structure');
      }

      // SWR Strategy: Always show best available data
      setData(prev => {
        const newData = result.assets;
        if (!prev || prev.length === 0) return newData;
        
        newData.forEach((asset: CryptoAsset) => {
          const old = prev.find(p => p.id === asset.id);
          if (old && old.price !== asset.price) {
            const dir = asset.price > old.price ? 'up' : 'down';
            setFlashPrices(f => ({ ...f, [asset.symbol]: dir }));
            setTimeout(() => setFlashPrices(f => ({ ...f, [asset.symbol]: null })), 800);
          }
        });
        return newData;
      });
      
      setTotalAssets(result.total || 5000);

      // Background warm the search cache if not done
      if (fullDataCache.current.length === 0) {
        fetch('/api/crypto/listings?start=1&limit=1000')
          .then(res => res.json())
          .then(res => { if (res.assets) fullDataCache.current = res.assets; })
          .catch(() => {});
      }
    } catch (e) {
      console.error("Listing Fetch Failed", e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    if (!term) {
      setSearchResults(null);
      return;
    }
    
    if (term.length > 1) {
      // Instant local search from cache
      const matches = fullDataCache.current.filter((a: any) => 
        a.name.toLowerCase().includes(term.toLowerCase()) || 
        a.symbol.toLowerCase().includes(term.toLowerCase())
      ).slice(0, 100);
      
      setSearchResults(matches.length > 0 ? matches : null);
    }
  };

  useEffect(() => {
    if (!searchTerm) {
      fetchListings(currentPage, true);
    }
    const interval = setInterval(() => {
      if (!searchTerm) fetchListings(currentPage, false);
    }, 150000); // 2.5 minutes interval for regular updates
    return () => clearInterval(interval);
  }, [currentPage, searchTerm]);

  const filteredData = useMemo(() => {
    if (searchResults) return searchResults;
    if (!Array.isArray(data)) return [];
    let list = [...data];
    if (activeFilter === 'gainers') list.sort((a, b) => b.h24 - a.h24);
    if (activeFilter === 'trending') list.sort((a, b) => {
      const valA = parseFloat(String(a.volume24h).replace(/,/g, '')) || 0;
      const valB = parseFloat(String(b.volume24h).replace(/,/g, '')) || 0;
      return valB - valA;
    });
    return list;
  }, [data, searchResults, activeFilter]);

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: filteredData.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 70,
    overscan: 10,
  });

  const handleRowClick = (symbol: string) => {
    navigate(`/crypto/${symbol.toLowerCase()}`);
  };

  const Sparkline = ({ id, isNegative }: { id: number, isNegative: boolean }) => {
    if (!id) return <div className="w-[80px] h-[1px] bg-white/10" />;
    const timestamp = Math.floor(Date.now() / 60000);
    return (
      <div className="w-[140px] flex justify-center items-center py-2 h-[40px]">
        <img 
          src={`https://s3.coinmarketcap.com/generated/sparklines/otc/7d/USD/${id}.svg?t=${timestamp}`}
          alt="Trend"
          loading="lazy"
          referrerPolicy="no-referrer"
          style={{ 
            filter: isNegative ? 'hue-rotate(300deg) brightness(1.2)' : 'none',
            minWidth: '100px',
            height: '30px'
          }}
          className="object-contain opal-sparkline opacity-90 group-hover:opacity-100 transition-opacity"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            if (target.parentElement) {
              const fallback = document.createElement('div');
              fallback.style.width = '80px';
              fallback.style.height = '1px';
              fallback.style.backgroundColor = 'rgba(255,255,255,0.1)';
              target.parentElement.appendChild(fallback);
            }
          }}
        />
      </div>
    );
  };

  const formatCurrency = (val: number) => {
    if (typeof val !== 'number') return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: val < 1 ? 4 : 2,
      maximumFractionDigits: val < 1 ? 6 : 2,
    }).format(val);
  };

  const formatMarketCap = (valStr: string | undefined) => {
    if (!valStr) return '0.00';
    const val = parseFloat(String(valStr).replace(/,/g, ''));
    if (isNaN(val)) return '0.00';
    if (val >= 1e12) return (val / 1e12).toFixed(2) + 'T';
    if (val >= 1e9) return (val / 1e9).toFixed(2) + 'B';
    if (val >= 1e6) return (val / 1e6).toFixed(2) + 'M';
    return val.toLocaleString();
  };

  return (
    <div className="max-w-[1440px] w-[95%] mx-auto px-6 md:px-12 py-20 pb-32 relative z-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="w-8 h-[1px] bg-brand-accent/20" />
            <span className="text-[10px] font-mono text-brand-accent/40 tracking-[0.3em] uppercase">Global Market Index</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-display text-brand-accent leading-[0.85]">
            Crypto <br/> <span className="text-stroke text-transparent">Sovereign</span>
          </h1>
        </motion.div>
        
        <div className="flex bg-brand-accent/5 p-1 rounded-full border border-brand-accent/10 backdrop-blur-xl">
          {(['top', 'trending', 'gainers'] as const).map(f => (
            <button 
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-6 py-2 text-[9px] uppercase font-black tracking-widest rounded-full transition-all ${
                activeFilter === f ? 'bg-brand-accent text-brand-black shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'text-brand-accent/40 hover:text-brand-accent'
              }`}
            >
              {f === 'top' ? 'Top 100' : f === 'trending' ? 'Hot' : 'Gainers'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { label: 'Network Dominance', val: '54.2%', sub: 'BTC vs Altcoins', icon: <ShieldCheck className="text-brand-accent" size={18} /> },
          { label: 'Real-Time Volume', val: '$112.4B', sub: '24h Global Exchange', icon: <Activity className="text-purple-500" size={18} /> },
          { label: 'Fast-ACK Status', val: 'Active', sub: 'Sub-second Latency', icon: <Zap className="text-emerald-500" size={18} /> },
        ].map((s, i) => (
          <div key={i} className="p-8 bg-[#1a1a1a]/70 border border-brand-accent/10 rounded-2xl flex items-center gap-6 group hover:border-brand-accent/20 transition-all backdrop-blur-md">
            <div className="p-4 bg-brand-accent/5 rounded-xl border border-brand-accent/10">{s.icon}</div>
            <div>
              <div className="text-[9px] uppercase font-black tracking-widest text-brand-accent/30 mb-1">{s.label}</div>
              <div className="text-3xl font-black text-brand-accent font-display uppercase tracking-tight">{s.val}</div>
              <div className="text-[10px] text-brand-accent/20 italic">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Terminal Table */}
      <div className="bg-[#1a1a1a]/70 border border-brand-accent/10 rounded-3xl overflow-hidden backdrop-blur-2xl shadow-2xl flex flex-col relative z-20">
        <div className="p-8 border-b border-brand-accent/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
            <span className="text-brand-accent">Terminal v4.0</span>
            {isRefreshing && <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-ping" />}
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-emerald-500">{isRefreshing ? 'Syncing...' : 'System Live'}</span>
          </div>
          <div className="relative group flex-1 max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-accent/30 group-focus-within:text-brand-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search Assets..." 
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-[#1a1a1a]/40 border border-brand-accent/10 rounded-xl py-3 pl-12 pr-6 text-[11px] uppercase tracking-widest font-black text-brand-accent placeholder:text-brand-accent/20 focus:outline-none focus:border-brand-accent/40 backdrop-blur-sm"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[1240px]">
            {/* Table Header */}
            <div className="grid grid-cols-[60px_1fr_140px_100px_100px_100px_140px_140px] px-8 py-5 border-b border-brand-accent/10 text-[9px] uppercase font-black tracking-[0.25em] text-brand-accent/30">
              <span>#</span>
              <span>Asset</span>
              <span className="text-right">Price (USD)</span>
              <span className="text-right">1h %</span>
              <span className="text-right">24h %</span>
              <span className="text-right">7d %</span>
              <span className="text-right">Market Cap</span>
              <span className="text-center">7D Trend</span>
            </div>

            {/* Virtualized List Container */}
            <div 
              ref={parentRef} 
              className="h-[650px] overflow-auto relative custom-scrollbar scroll-smooth will-change-transform"
            >
              {loading && data.length === 0 ? (
                <TableSkeleton />
              ) : (
                <div 
                  style={{ height: `${rowVirtualizer.getTotalSize()}px`, width: '100%', position: 'relative' }}
                >
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const asset = filteredData[virtualRow.index];
                    if (!asset) return null;
                    const flash = flashPrices[asset.symbol];
                    
                    return (
                      <div
                        key={virtualRow.key}
                        data-index={virtualRow.index}
                        onMouseEnter={() => assetDataService.prefetch(asset.symbol)}
                        onClick={() => handleRowClick(asset.symbol)}
                        className={`absolute top-0 left-0 w-full grid grid-cols-[60px_1fr_140px_100px_100px_100px_140px_140px] px-8 border-b border-brand-accent/5 items-center hover:bg-white/[0.02] transition-colors cursor-pointer group`}
                        style={{ height: `70px`, transform: `translateY(${virtualRow.start}px)` }}
                      >
                        <span className="text-[10px] font-mono text-brand-accent/30">{asset.rank}</span>
                        
                        <div className="flex items-center gap-4">
                          <div className="relative w-10 h-10 group-hover:scale-110 transition-transform duration-500 flex items-center justify-center">
                            <div className="absolute inset-0 bg-brand-accent/20 rounded-full blur-[10px] opacity-0 group-hover:opacity-40 transition-opacity" />
                            <img 
                              src={`https://s2.coinmarketcap.com/static/img/coins/64x64/${asset.id}.png`}
                              alt={asset.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://s2.coinmarketcap.com/static/img/coins/64x64/1.png';
                              }}
                              className="w-full h-full object-contain filter brightness-110 relative z-10"
                              loading="lazy"
                            />
                          </div>
                          <div>
                            <div className="text-[13px] font-black text-brand-accent uppercase tracking-tighter group-hover:text-white transition-colors">{asset.name}</div>
                            <div className="text-[9px] font-mono text-brand-accent/40 font-bold uppercase tracking-widest">{asset.symbol}</div>
                          </div>
                        </div>

                        <div className={`text-right font-display font-black text-sm transition-all duration-300 relative ${
                          flash === 'up' ? 'text-emerald-400 scale-105' : 
                          flash === 'down' ? 'text-rose-400 scale-105' : 'text-brand-accent group-hover:text-white'
                        }`}>
                          {formatCurrency(asset.price)}
                          {flash && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 0.2, scale: 1.2 }}
                              exit={{ opacity: 0 }}
                              className={`absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full blur-xl ${flash === 'up' ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            />
                          )}
                        </div>

                        <div className={`text-right font-mono text-[10px] font-bold ${(asset.h1 || 0) < 0 ? 'text-[#FF4444]' : 'text-[#00FF88]'}`}>
                          {(asset.h1 || 0) < 0 ? '' : '+'}{(asset.h1 || 0).toFixed(2)}%
                        </div>
                        <div className={`text-right font-mono text-[10px] font-bold ${(asset.h24 || 0) < 0 ? 'text-[#FF4444]' : 'text-[#00FF88]'}`}>
                          {(asset.h24 || 0) < 0 ? '' : '+'}{(asset.h24 || 0).toFixed(2)}%
                        </div>
                        <div className={`text-right font-mono text-[10px] font-bold ${(asset.d7 || 0) < 0 ? 'text-[#FF4444]' : 'text-[#00FF88]'}`}>
                          {(asset.d7 || 0) < 0 ? '' : '+'}{(asset.d7 || 0).toFixed(2)}%
                        </div>

                        <div className="text-right font-mono text-[10px] font-black text-brand-accent/50 tracking-tighter">
                          ${formatMarketCap(asset.marketCap)}
                        </div>

                        <div className="flex justify-center">
                          <Sparkline id={asset.id} isNegative={(asset.d7 || 0) < 0} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Minimalist Pagination & Footer */}
        <div className="p-8 border-t border-brand-accent/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-[9px] uppercase font-black tracking-widest text-brand-accent/20">
            SCANNING {totalAssets.toLocaleString()} DIGITAL ASSETS // SHOWING PAGE {currentPage}
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#1a1a1a]/40 border border-brand-accent/10 text-brand-accent/40 hover:bg-brand-accent/10 hover:text-brand-accent transition-all backdrop-blur-sm"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: 5 }, (_, i) => {
              const p = Math.max(1, Math.min(currentPage - 2, (totalAssets / 100) - 4)) + i;
              if (p <= 0) return null;
              return (
                <button 
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-10 h-10 flex items-center justify-center rounded-xl text-[10px] font-black transition-all border ${
                    currentPage === p ? 'bg-brand-accent text-brand-black border-brand-accent' : 'bg-transparent text-brand-accent/40 border-brand-accent/10 hover:border-brand-accent/30'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button 
              onClick={() => setCurrentPage(p => Math.min(Math.floor(totalAssets / 100), p + 1))}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#1a1a1a]/40 border border-brand-accent/10 text-brand-accent/40 hover:bg-brand-accent/10 hover:text-brand-accent transition-all backdrop-blur-sm"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="flex items-center gap-4 text-[10px] text-brand-accent/40">
            <span className="uppercase font-black tracking-[0.2em]">Source:</span>
            <img src="https://coinmarketcap.com/apple-touch-icon.png" className="w-4 h-4 grayscale opacity-30" alt="CMC" />
            <span className="font-mono">PRO-Tier API Connected</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hoveredSparkline && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{ position: 'fixed', left: hoveredSparkline.x + 20, top: hoveredSparkline.y - 40 }}
            className="z-[100] pointer-events-none p-4 bg-brand-black/95 border border-brand-accent/20 rounded-2xl shadow-2xl backdrop-blur-xl min-w-[140px]"
          >
            <div className="text-[9px] uppercase font-black tracking-widest text-brand-accent/40 mb-3">7D Momentum Hub</div>
            <div className="flex justify-between gap-4">
              <div>
                <div className="text-[8px] uppercase font-black text-emerald-500 tracking-widest mb-1">Max</div>
                <div className="text-xs font-black text-brand-accent">${hoveredSparkline.high.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[8px] uppercase font-black text-rose-500 tracking-widest mb-1">Min</div>
                <div className="text-xs font-black text-brand-accent">${hoveredSparkline.low.toLocaleString()}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CryptoView() {
  return (
    <CryptoErrorBoundary>
      <div className="relative overflow-hidden w-full">
        <CoinRain />
        <CryptoTable />
      </div>
    </CryptoErrorBoundary>
  );
}
