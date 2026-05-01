import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface Asset {
  symbol: string;
  name: string;
  price: string;
  changePercentage: string;
}

interface MarketData {
  assets: Asset[];
  lastUpdated: string;
}

export default function MarketTicker() {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const location = useLocation();

  const fetchData = async () => {
    try {
      const response = await fetch('/api/market-data');
      if (!response.ok) throw new Error('Failed to fetch');
      const result = await response.json();
      setData(result);
      setError(false);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const tickerInterval = setInterval(fetchData, 60000); 
    
    // Clock interval
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(tickerInterval);
      clearInterval(clockInterval);
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-16 bg-brand-black border-y border-brand-accent/10">
        <RefreshCw size={14} className="animate-spin text-brand-accent/40 mr-3" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-brand-accent/40 font-mono font-bold">Loading Market Data...</span>
      </div>
    );
  }

  if (error) return null;

  // Filter assets based on route
  const getFilteredAssets = () => {
    if (!data?.assets) return [];
    const path = location.pathname;

    if (path === '/crypto') {
      // Prioritize symbols that look like crypto or have USD in name (if sanitized, they might just be symbol)
      // The server sanitizes them, but let's assume we can filter by some heuristic or just show specific ones
      return data.assets.filter(a => ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'TRX', 'DOT', 'LINK', 'MATIC'].includes(a.symbol));
    }
    
    if (path === '/billionaires') {
      // For billionaires, user asked to show 'Net Worth Gainers/Losers'
      // We'll mock this for the view
      return [
        { symbol: 'ELON', name: 'Elon Musk', price: '+$2.1B', changePercentage: 'Rank 1' },
        { symbol: 'JEFF', name: 'Jeff Bezos', price: '-$0.4B', changePercentage: 'Rank 2' },
        { symbol: 'BERNARD', name: 'Bernard Arnault', price: '+$1.2B', changePercentage: 'Rank 3' },
        { symbol: 'MARK', name: 'Mark Zuckerberg', price: '+$4.5B', changePercentage: 'Rank 4' },
      ];
    }

    if (path === '/equities') {
      return data.assets.filter(a => !['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'DOGE', 'TRX', 'DOT', 'LINK', 'MATIC', 'EURUSD', 'JPY', 'GBPUSD', 'AUDUSD', 'CL', 'GC', 'SI'].includes(a.symbol));
    }

    return data.assets;
  };

  const filteredAssets = getFilteredAssets();

  // Formatting for clock
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const cityName = timeZone.split('/').pop()?.replace('_', ' ') || 'Local Time';

  const timeStr = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(currentTime);

  return (
    <div className="relative border-y border-brand-accent/10 bg-brand-black/40 backdrop-blur-xl z-40 overflow-hidden h-16 group" id="market-ticker">
      <div className="flex items-center h-full max-w-full">
        {/* Ticker Label - Fixed */}
        <div className="bg-brand-black px-8 h-full flex flex-col justify-center shrink-0 border-r border-brand-accent/10 z-50 relative shadow-[20px_0_40px_var(--bg-primary)]">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
            <span className="text-[11px] font-mono uppercase tracking-[0.4em] font-black text-brand-accent whitespace-nowrap leading-tight">Live Market Pulse</span>
          </div>
          <span className="text-[9px] font-mono text-brand-accent/50 font-bold whitespace-nowrap uppercase tracking-wider leading-none">
            {cityName} • {timeStr}
          </span>
        </div>

        {/* Gradient Mask for fade effect */}
        <div className="absolute inset-0 pointer-events-none z-30 flex justify-between">
          <div className="w-48 h-full bg-gradient-to-r from-brand-black via-brand-black/40 to-transparent" />
          <div className="w-48 h-full bg-gradient-to-l from-brand-black via-brand-black/40 to-transparent" />
        </div>

        {/* Scrolling Container */}
        <div className="flex-1 h-full overflow-hidden relative z-10">
          {filteredAssets.length > 0 ? (
            <div 
              className="flex items-center absolute whitespace-nowrap h-full animate-ticker will-change-transform"
            >
              {[0, 1].map((setIndex) => (
                <div key={setIndex} className="flex items-center">
                  {filteredAssets.map((asset, idx) => {
                    const isNegative = asset.changePercentage.startsWith('-');
                    const isBillionaire = location.pathname === '/billionaires';
                    
                    return (
                      <div 
                        key={`${asset.symbol}-${setIndex}-${idx}`} 
                        className="flex items-center gap-6 px-10 h-full border-r border-brand-accent/5 min-w-[220px]"
                      >
                        <div className="flex flex-col justify-center">
                          <span className="text-[9px] font-mono text-brand-accent/30 font-black uppercase tracking-widest leading-none mb-1.5 block">
                            {asset.name}
                          </span>
                          <div className="flex items-baseline gap-3 leading-none">
                            <span className={`text-base font-black font-display text-brand-accent tracking-tight leading-none ${isBillionaire && asset.price.startsWith('+') ? 'text-emerald-500' : isBillionaire && asset.price.startsWith('-') ? 'text-rose-500' : ''}`}>
                              {isBillionaire ? asset.price : `$${asset.price}`}
                            </span>
                            <span className={`text-[11px] font-mono font-black flex items-center gap-0.5 px-2 py-0.5 rounded-sm leading-none transition-all duration-500 ${
                              isNegative || (!isBillionaire && false /* just filler */)
                                ? 'text-rose-500 bg-rose-500/5 shadow-[0_0_15px_rgba(244,63,94,0.15)]' 
                                : 'text-emerald-400 bg-emerald-400/5 shadow-[0_0_15px_rgba(52,211,153,0.15)]'
                            }`}>
                              {isNegative ? <TrendingDown size={11} className="stroke-[4]" /> : <TrendingUp size={11} className="stroke-[4]" />}
                              {asset.changePercentage}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center px-12 h-full">
              <span className="text-[10px] font-mono text-brand-accent/20 uppercase tracking-[0.2em] font-bold">Initializing data stream...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
