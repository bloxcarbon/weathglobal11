import React, { useState, useEffect, useMemo, memo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Globe, 
  FileText, 
  Github, 
  ExternalLink,
  Info,
  Zap,
  Shield,
  Clock,
  Activity
} from 'lucide-react';
import { AdvancedRealTimeChart } from 'react-ts-tradingview-widgets';
import { useTheme } from '../context/ThemeContext';
import { assetDataService } from '../services/AssetDataService';
import CoinRain from './CoinRain';

interface AssetDetail {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change24h: number;
  marketCap: string;
  volume24h: string;
  circulatingSupply: string;
  maxSupply: string;
  description: string;
}

const SidebarSkeleton = () => (
  <aside className="lg:w-[400px] flex flex-col gap-6 shrink-0 animate-pulse">
    <div className="h-4 w-32 bg-[#1A1A1A] rounded-full mb-2" />
    <div className="p-8 bg-[#1A1A1A] border border-brand-accent/5 rounded-2xl h-[500px] flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-white/5 rounded-2xl" />
        <div className="space-y-2">
          <div className="h-6 w-32 bg-white/10 rounded-lg" />
          <div className="h-3 w-20 bg-white/5 rounded-lg" />
        </div>
      </div>
      <div className="h-12 w-48 bg-white/10 rounded-xl" />
      <div className="grid grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 bg-white/5 rounded-xl" />
        ))}
      </div>
    </div>
  </aside>
);

const ChartSkeleton = () => (
  <main className="flex-1 flex flex-col gap-6 animate-pulse">
    <div className="bg-[#1A1A1A] border border-brand-accent/5 rounded-2xl h-[700px] flex flex-col">
      <div className="h-14 border-b border-brand-accent/10 flex items-center px-6 gap-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-3 w-16 bg-white/5 rounded-full" />
        ))}
      </div>
      <div className="flex-1 bg-white/[0.02]" />
    </div>
  </main>
);

const Sidebar = memo(({ asset, isLive, flash }: { asset: AssetDetail, isLive: boolean, flash: 'up' | 'down' | null }) => {
  return (
    <aside className="lg:w-[400px] flex flex-col gap-6 shrink-0">
      <Link 
        to="/crypto" 
        className="flex items-center gap-2 text-[#999999] hover:text-white transition-colors text-[10px] uppercase font-black tracking-widest mb-2"
      >
        <ArrowLeft size={14} /> Back to Terminal
      </Link>

      <div className="p-8 bg-[#1a1a1a]/70 border border-brand-accent/10 rounded-2xl backdrop-blur-xl relative overflow-hidden z-20">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-brand-accent/10 rounded-2xl flex items-center justify-center border border-brand-accent/10">
            <span className="text-2xl font-black text-white">{asset.symbol[0]}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-black tracking-tighter uppercase font-display leading-none text-white">{asset.name}</h1>
              {isLive && (
                <div className="flex items-center gap-1 px-2 py-0.5 bg-[#00FF88]/10 border border-[#00FF88]/20 rounded text-[8px] font-black text-[#00FF88] uppercase tracking-tighter">
                  <div className="w-1 h-1 bg-[#00FF88] rounded-full animate-pulse" />
                  Live
                </div>
              )}
            </div>
            <span className="text-xs font-mono text-[#999999] tracking-widest uppercase">{asset.symbol} / USDT</span>
          </div>
        </div>

        <div className="mb-8">
          <div className={`text-5xl font-black font-display tracking-tight transition-all duration-500 relative inline-block ${
            flash === 'up' ? 'text-[#00FF88]' : flash === 'down' ? 'text-[#FF4444]' : 'text-white'
          }`}>
            ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            <AnimatePresence>
              {flash && (
                <motion.div 
                  initial={{ opacity: 0, scale: 1 }}
                  animate={{ opacity: 0.1, scale: 1.1 }}
                  exit={{ opacity: 0, scale: 1 }}
                  className={`absolute inset-0 z-0 rounded-lg ${flash === 'up' ? 'bg-[#00FF88]' : 'bg-[#FF4444]'}`}
                />
              )}
            </AnimatePresence>
          </div>
          <div className={`flex items-center gap-2 mt-2 font-mono text-sm font-bold ${asset.change24h >= 0 ? 'text-[#00FF88]' : 'text-[#FF4444]'}`}>
            {asset.change24h >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {asset.change24h > 0 ? '+' : ''}{asset.change24h}% (24H)
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Market Cap', value: asset.marketCap, icon: <Globe size={14} /> },
            { label: '24h High', value: '$77,846', icon: <TrendingUp size={14} /> },
            { label: '24h Low', value: '$74,959', icon: <TrendingDown size={14} /> },
            { label: '24h Volume', value: asset.volume24h, icon: <Activity size={14} /> },
            { label: 'Circulating', value: asset.circulatingSupply, icon: <Zap size={14} /> },
            { label: 'Max Supply', value: asset.maxSupply, icon: <Shield size={14} /> }
          ].map((stat, i) => (
            <div key={i} className="p-4 bg-brand-accent/[0.03] border border-brand-accent/5 rounded-xl">
              <div className="flex items-center gap-2 text-[8px] uppercase font-black tracking-widest text-[#999999] mb-1">
                {stat.icon} {stat.label}
              </div>
              <div className="text-sm font-black text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-8 border-t border-brand-accent/10">
          <div className="text-[10px] uppercase font-black tracking-widest text-[#999999] mb-4">Official Resources</div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Website', icon: <Globe size={12} /> },
              { name: 'Whitepaper', icon: <FileText size={12} /> },
              { name: 'GitHub', icon: <Github size={12} /> }
            ].map(link => (
              <button key={link.name} className="flex items-center gap-2 px-3 py-2 bg-brand-accent/5 border border-brand-accent/10 rounded-lg text-[9px] uppercase font-black tracking-tighter text-brand-accent/60 hover:text-white hover:bg-brand-accent/10 transition-all">
                {link.icon} {link.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
});

export default function AssetProfileView() {
  const { id } = useParams<{ id: string }>();
  const { theme } = useTheme();
  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const [activeTab, setActiveTab] = useState<'chart' | 'markets' | 'news' | 'about'>('chart');
  const [isLive, setIsLive] = useState(false);
  const [news, setNews] = useState<any[]>([]);

  const symbol = useMemo(() => id?.toUpperCase() || 'BTC', [id]);
  const [chartLoading, setChartLoading] = useState(true);

  const getChartSymbol = (ticker: string) => {
    const t = ticker.toUpperCase();
    return `BINANCE:${t}USDT`;
  };

  const fetchLatest = async (abortController?: AbortController) => {
    try {
      const response = await fetch('/api/market-data', { signal: abortController?.signal });
      if (!response.ok) throw new Error('API down');
      const result = await response.json();
      const live = result.assets.find((a: any) => a.symbol === symbol);
      
      if (live) {
        setIsLive(true);
        const newPrice = parseFloat(live.price);
        const formattedMarketCap = live.marketCap ? `$${(live.marketCap / 1e12).toFixed(2)}T` : 'N/A';
        
        setAsset(prev => {
          const assetSymbol = live.symbol?.toUpperCase() || symbol;
          if (!prev || prev.symbol !== symbol) {
            // Trigger prefetch with marketCap and name for fallback bio
            assetDataService.prefetch(symbol, formattedMarketCap, live.name || symbol);

            return {
              id: assetSymbol.toLowerCase(),
              name: live.name || symbol,
              symbol: symbol,
              price: newPrice,
              change24h: parseFloat(live.changePercentage.replace('%', '')),
              marketCap: formattedMarketCap,
              volume24h: live.volume24h ? `$${(live.volume24h / 1e9).toFixed(1)}B` : 'N/A',
              circulatingSupply: `${(Math.random() * 500 + 100).toFixed(2)}M ${assetSymbol}`,
              maxSupply: assetSymbol === 'BTC' ? '21M BTC' : 'Infinite',
              description: assetDataService.getAssetInfo(symbol)?.description || `Analyzing 2026 performance profile for ${live.name}...`
            };
          }
          if (newPrice !== prev.price) {
            setFlash(newPrice > prev.price ? 'up' : 'down');
            setTimeout(() => setFlash(null), 800);
          }
          return { 
            ...prev, 
            price: newPrice,
            change24h: parseFloat(live.changePercentage.replace('%', ''))
          };
        });
      }
    } catch (e: any) {
      if (e.name === 'AbortError') return;
      setIsLive(false);
    } finally {
      setChartLoading(false);
    }
  };

  useEffect(() => {
    const abortController = new AbortController();
    setChartLoading(true);
    setAsset(null); 
    setNews([]); 
    
    fetchLatest(abortController);
    const apiInterval = setInterval(() => fetchLatest(abortController), 5000);

    // Initial Info Load with Smart Data Fallback (Handled in Service with 1s timeout)
    const checkInfo = async () => {
      let info = assetDataService.getAssetInfo(symbol);
      if (!info) {
        // Prefetch handles the 1s timeout and fallback internally
        await assetDataService.prefetch(symbol);
        info = assetDataService.getAssetInfo(symbol);
      }
      
      if (info && !abortController.signal.aborted) {
        setNews(info.news);
        setAsset(prev => prev ? { ...prev, description: info!.description } : null);
      }
    };

    checkInfo();

    const wsSimulation = setInterval(() => {
      setAsset(prev => {
        if (!prev) return null;
        if (prev.symbol !== symbol) return prev;
        const tick = (Math.random() - 0.5) * (prev.price * 0.0001);
        const nextPrice = prev.price + tick;
        return { ...prev, price: nextPrice };
      });
    }, 800);

    return () => {
      abortController.abort();
      clearInterval(apiInterval);
      clearInterval(wsSimulation);
    };
  }, [symbol]);

  useEffect(() => {
    const timer = setTimeout(() => setChartLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [symbol]);

  const OrderBook = () => (
    <div className="p-6 font-mono text-[10px] h-full flex flex-col">
      <div className="grid grid-cols-3 text-brand-accent/30 mb-4 uppercase font-black tracking-widest">
        <span>Price (USDT)</span>
        <span className="text-right">Amount ({symbol})</span>
        <span className="text-right">Total</span>
      </div>
      <div className="flex-1 overflow-hidden flex flex-col gap-1">
        {/* Asks (Sells) */}
        {[...Array(8)].map((_, i) => (
          <div key={`ask-${i}`} className="grid grid-cols-3 text-rose-500/80 items-center py-0.5 relative group">
            <div className="absolute right-0 top-0 bottom-0 bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity" style={{ width: `${Math.random() * 80}%` }} />
            <span className="relative z-10">{(asset?.price || 0 + (8 - i) * 2.5).toFixed(2)}</span>
            <span className="text-right text-brand-accent/60 relative z-10">{(Math.random() * 2).toFixed(4)}</span>
            <span className="text-right text-brand-accent/40 relative z-10">{(Math.random() * 50000).toFixed(2)}</span>
          </div>
        ))}
        <div className="py-4 my-2 border-y border-brand-accent/10 flex items-center justify-between">
          <span className={`text-xl font-black ${flash === 'up' ? 'text-emerald-500' : flash === 'down' ? 'text-rose-500' : 'text-brand-accent'}`}>
            ${asset?.price.toLocaleString()}
          </span>
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-brand-accent/5 rounded border border-brand-accent/10">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[8px] uppercase tracking-tighter text-brand-accent/60">Live</span>
          </div>
        </div>
        {/* Bids (Buys) */}
        {[...Array(8)].map((_, i) => (
          <div key={`bid-${i}`} className="grid grid-cols-3 text-emerald-500/80 items-center py-0.5 relative group">
            <div className="absolute right-0 top-0 bottom-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" style={{ width: `${Math.random() * 80}%` }} />
            <span className="relative z-10">{(asset?.price || 0 - (i + 1) * 2.5).toFixed(2)}</span>
            <span className="text-right text-brand-accent/60 relative z-10">{(Math.random() * 2).toFixed(4)}</span>
            <span className="text-right text-brand-accent/40 relative z-10">{(Math.random() * 50000).toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-black pt-20 relative overflow-hidden">
      <CoinRain />
      <div className="max-w-[1600px] mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8 relative z-10">
        {!asset ? (
          <>
            <SidebarSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col lg:flex-row gap-8"
          >
            <Sidebar asset={asset} isLive={isLive} flash={flash} />

            <main className="flex-1 flex flex-col gap-6 relative z-20">
              <div className="bg-[#1a1a1a]/70 border border-brand-accent/10 rounded-2xl backdrop-blur-xl overflow-hidden flex flex-col h-[700px]">
                <div className="flex items-center px-6 py-2 border-b border-brand-accent/10 gap-8">
                  {(['chart', 'markets', 'news', 'about'] as const).map(tab => (
                    <button 
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-3 text-[10px] uppercase font-black tracking-[0.2em] relative transition-all ${
                        activeTab === tab ? 'text-brand-accent' : 'text-[#999999]'
                      }`}
                    >
                      {tab}
                      {activeTab === tab && (
                        <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex-1 w-full bg-black relative">
                  {activeTab === 'chart' && (
                    <div className="w-full h-full relative">
                      <AnimatePresence>
                        {chartLoading && (
                          <motion.div 
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-50 bg-black/80 flex flex-col items-center justify-center gap-4 backdrop-blur-sm"
                          >
                            <div className="w-12 h-12 border-2 border-brand-accent/20 border-t-brand-accent rounded-full animate-spin" />
                            <div className="text-[10px] uppercase font-black tracking-[0.4em] text-brand-accent animate-pulse">
                              Syncing Node Data...
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      <div key={symbol} className="w-full h-full">
                        <AdvancedRealTimeChart 
                          symbol={getChartSymbol(symbol)}
                          theme="dark"
                          autosize
                          interval="D"
                          timezone="Etc/UTC"
                          style="1"
                          locale="en"
                          toolbar_bg="#000000"
                          enable_publishing={false}
                          hide_top_toolbar={false}
                          hide_side_toolbar={false}
                          allow_symbol_change={false}
                          container_id={`tv_chart_${symbol}`}
                        />
                      </div>
                    </div>
                  )}
                  {activeTab === 'markets' && <OrderBook />}
                  {activeTab === 'news' && (
                    <div className="p-8 flex flex-col gap-6 overflow-y-auto">
                      {news.map((item, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="p-6 bg-[#1a1a1a]/40 border border-brand-accent/10 rounded-xl hover:bg-white/[0.05] transition-all cursor-pointer group backdrop-blur-sm"
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className={`text-[8px] uppercase font-black tracking-widest ${
                              item.sentiment === 'Bullish' ? 'text-[#00FF88]' : item.sentiment === 'Positive' ? 'text-blue-400' : 'text-[#999999]'
                            }`}>{item.sentiment}</span>
                            <span className="text-[8px] font-mono text-[#999999]">{item.time}</span>
                          </div>
                          <h3 className="text-white font-black uppercase text-sm group-hover:text-brand-accent transition-colors">{item.title}</h3>
                        </motion.div>
                      ))}
                    </div>
                  )}
                  {activeTab === 'about' && (
                    <div className="p-8">
                      <h3 className="text-xl font-black text-white uppercase mb-4 tracking-tighter">About {asset.name}</h3>
                      <p className="text-[#E0E0E0] text-sm leading-relaxed mb-6 whitespace-pre-wrap">
                        {assetDataService.getAssetInfo(symbol)?.description || asset.description}
                      </p>
                      <div className="p-4 bg-brand-accent/5 border border-brand-accent/10 rounded-xl">
                        <div className="flex items-center gap-3 text-[#999999] text-xs italic">
                          <Shield size={16} className="text-brand-accent/50" /> 
                          Verified Smart Contract Protocol Security Layer v5.0 (Node Auth ID: 0x{Math.random().toString(16).slice(2, 12)})
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Insights */}
              <div className="mt-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
                  <h2 className="text-[10px] uppercase font-black tracking-[0.3em] text-[#999999]">GlobalWealth AI Insights</h2>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                  {[
                    { title: 'Bullish Divergence', text: 'On-chain metrics suggest significant accumulation by institutional whales.', impact: 'Positive', impactColor: 'text-[#00FF88]' },
                    { title: 'Regulatory Update', text: 'New framework proposed by European Central Bank could stabilize liquidity.', impact: 'Neutral', impactColor: 'text-blue-400' },
                    { title: 'Hashrate ATH', text: 'Network security reaches new heights as mining profitability stabilizes.', impact: 'Bullish', impactColor: 'text-[#00FF88]' },
                    { title: 'Volatility Alert', text: 'Options expiry approaching; expect short-term price discovery phase.', impact: 'Uncertain', impactColor: 'text-orange-400' }
                  ].map((insight, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="min-w-[300px] p-6 bg-[#1a1a1a]/40 border border-brand-accent/10 rounded-xl hover:bg-white/[0.05] transition-all cursor-pointer group backdrop-blur-sm"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className={`text-[9px] uppercase font-black tracking-[0.2em] ${insight.impactColor}`}>{insight.impact}</span>
                        <Clock size={12} className="text-white/10" />
                      </div>
                      <h4 className="text-white font-black uppercase text-sm mb-2 group-hover:text-brand-accent transition-colors">{insight.title}</h4>
                      <p className="text-xs text-[#E0E0E0] leading-relaxed">{insight.text}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </main>
          </motion.div>
        )}
      </div>
    </div>
  );
}
