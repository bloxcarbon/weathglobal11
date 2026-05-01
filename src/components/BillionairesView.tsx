import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  MapPin, 
  Briefcase, 
  Info, 
  X, 
  ChevronRight,
  Globe,
  Wallet,
  Users,
  Zap,
  Clock
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import WealthRain from './WealthRain';
import { billionaireService, Billionaire, FALLBACK_DATA } from '../services/BillionaireService';

const ImageWithFallback = ({ src, alt, name, className, size = 'md' }: { src: string, alt: string, name: string, className?: string, size?: 'sm' | 'md' | 'lg' }) => {
  const [error, setError] = useState(false);
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2);
  
  if (error || !src) {
    const sizeClasses = {
      sm: 'text-[10px]',
      md: 'text-4xl',
      lg: 'text-6xl'
    };
    return (
      <div className={`w-full h-full flex items-center justify-center font-black text-brand-accent bg-brand-black border border-brand-accent/20 rounded-inherit shadow-[0_0_15px_rgba(212,175,55,0.1)] ${sizeClasses[size]} ${className}`}>
        {initials}
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={`w-full h-full object-cover transition-opacity duration-300 ${className}`} 
      onError={() => setError(true)}
    />
  );
};

export default function BillionairesView() {
  const [billionaires, setBillionaires] = useState<Billionaire[]>([]);
  const [winners, setWinners] = useState<Billionaire[]>([]);
  const [losers, setLosers] = useState<Billionaire[]>([]);
  const [selectedBillionaire, setSelectedBillionaire] = useState<Billionaire | null>(null);
  const [loading, setLoading] = useState(true);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [systemLogs, setSystemLogs] = useState<string[]>(['INITIALIZING NEURAL LINK...', 'ESTABLISHING HANDSHAKE WITH FORBES RTB...']);
  const [profileLoading, setProfileLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState<'All' | 'Women' | 'Self-Made' | 'Oldest'>('All');
  const [visibleCount, setVisibleCount] = useState(100);

  // Initial Fetch
  useEffect(() => {
    let progressInterval: any;
    const fetchData = async () => {
      setLoading(true);
      setProgress(0);
      setSystemLogs(prev => [...prev, 'QUANTUM DECRYPTION ACTIVE...', 'BYPASSING CORS RESTRICTIONS...']);
      
      progressInterval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + (Math.random() * 10) : prev));
      }, 200);

      try {
        const params: any = {};
        if (category === 'Women') params.gender = 'F';
        if (category === 'Self-Made') params.selfMade = true;
        if (category === 'Oldest') params.sort = 'age';

        const [list, win, lose] = await Promise.all([
          billionaireService.getBillionaires(params),
          billionaireService.getMovers('winner'),
          billionaireService.getMovers('loser')
        ]);
        setBillionaires(list);
        setWinners(win);
        setLosers(lose);
        setIsReconnecting(list.length === 0);
        setProgress(100);
        setSystemLogs(prev => [...prev, 'UPLINK STABLE. WELCOME, TITAN.']);
      } catch (err: any) {
        console.log('Retrying Connection...');
        setSystemLogs(prev => [...prev, 'CONNECTION TIMEOUT. EMULATING NEURAL STREAM...']);
        setIsReconnecting(true);
      } finally {
        if (progressInterval) clearInterval(progressInterval);
        setTimeout(() => setLoading(false), 800);
      }
    };
    fetchData();

    // Real-Time Update: Every 1 hour
    const hourInterval = setInterval(fetchData, 3600000); 

    return () => {
      if (hourInterval) clearInterval(hourInterval);
      if (progressInterval) clearInterval(progressInterval);
    };
  }, [category]);

  const handleSelectBillionaire = async (b: Billionaire) => {
    setSelectedBillionaire({ ...b }); 
    setProfileLoading(true);
    try {
      const details = await billionaireService.getBillionaireProfile(b.uri);
      setSelectedBillionaire(prev => prev ? { ...prev, ...details } : null);
    } catch (err) {
      console.error('Failed to load profile details');
    } finally {
      setProfileLoading(false);
    }
  };

  const filteredBillionaires = useMemo(() => {
    let list = [...billionaires];

    // Search (Client-side search on current list)
    if (searchTerm) {
      list = list.filter(b => 
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.industry.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category Logic is now handled by API refetch, 
    // but we'll keep a client-side sort for 'Oldest' just in case the sort param from API is different
    if (category === 'Oldest') {
      list = list.sort((a, b) => (b.age || 0) - (a.age || 0));
    }

    return list;
  }, [billionaires, searchTerm, category]);

  const displayedBillionaires = useMemo(() => {
    return filteredBillionaires.slice(0, visibleCount);
  }, [filteredBillionaires, visibleCount]);

  const formatCurrency = (val: number) => `$${val.toFixed(1)} B`;
  const formatChange = (val: number) => {
    const abs = Math.abs(val);
    const sign = val >= 0 ? '+' : '-';
    const displayVal = val ? abs.toFixed(1) : '0.0';
    return `${sign}$${displayVal} B`;
  };

  return (
    <div className="relative min-h-screen bg-brand-black overflow-hidden pt-24 pb-32">
      {/* Wealth Rain Background */}
      <WealthRain />

      {/* Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05] grid-overlay z-0" />

      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <div className="flex items-center gap-4 mb-4">
            <span className="text-[10px] font-black text-brand-accent/40 tracking-[0.4em] uppercase block">
              GLOBAL WEALTH INDEX
            </span>
            {isReconnecting && (
              <div className="flex items-center gap-2 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">System Reconnecting...</span>
              </div>
            )}
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-display text-brand-accent mb-6 leading-none">
            TITANS OF <br/> <span className="text-stroke text-transparent">CAPITAL</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center gap-6 mt-12 justify-between">
            <p className="text-brand-accent/50 max-w-2xl text-lg leading-relaxed">
              Monitoring the concentration of sovereign wealth. Real-time intelligence on the world's most influential capital allocators.
            </p>
            <div className="relative w-full md:w-80">
              <input 
                type="text" 
                placeholder="Search Titans..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1a1a1a]/40 border border-brand-accent/10 rounded-xl py-3 px-6 text-[11px] uppercase tracking-widest font-black text-brand-accent focus:outline-none focus:border-brand-accent/40 backdrop-blur-md"
              />
            </div>
          </div>

          {/* Intelligence Filters */}
          <div className="mt-12 flex flex-wrap gap-4 items-center border-b border-brand-accent/10 pb-8">
            <span className="text-[10px] font-black text-brand-accent/30 tracking-[0.2em] uppercase mr-4 flex items-center gap-2">
              <Zap size={14} className="text-brand-accent" /> Filter Intelligence:
            </span>
            {[
              { id: 'All', icon: Globe },
              { id: 'Women', icon: Users },
              { id: 'Self-Made', icon: Wallet },
              { id: 'Oldest', icon: Clock }
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => {
                  setCategory(btn.id as any);
                  setVisibleCount(25);
                }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-full border text-[10px] font-black uppercase tracking-widest transition-all ${
                  category === btn.id 
                    ? 'bg-brand-accent border-brand-accent text-brand-black shadow-[0_0_20px_rgba(212,175,55,0.3)]' 
                    : 'bg-transparent border-brand-accent/20 text-brand-accent/60 hover:bg-brand-accent/5'
                }`}
              >
                <btn.icon size={12} />
                {btn.id}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Winners & Losers Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <div className="flex flex-col items-center mb-8">
            <h3 className="text-3xl font-serif italic text-white mb-2">Today's Winners and Losers</h3>
            <span className="text-[11px] font-black uppercase tracking-widest text-brand-accent/40">Reflects changes since 5pm EST of prior trading day</span>
          </div>

          <div className="flex flex-nowrap justify-center gap-4 md:gap-10 overflow-x-auto pb-4 scrollbar-hide px-4 lg:overflow-visible lg:flex-wrap">
            {/* Top 5 Winners */}
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={`win-skel-${i}`} className="flex-shrink-0 w-32 h-44 bg-white/5 rounded-xl animate-pulse" />
              ))
            ) : (
              winners.map((b) => (
                <motion.div 
                  key={`win-${b.uri}`}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleSelectBillionaire(b)}
                  className="flex-shrink-0 w-32 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-32 h-32 relative mb-3 overflow-hidden rounded-sm bg-brand-accent/5 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500">
                    <ImageWithFallback 
                      src={b.image} 
                      alt={b.name} 
                      name={b.name}
                      size="md"
                    />
                    <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-brand-black/80 backdrop-blur-md rounded border border-white/10 flex items-center gap-2">
                      <TrendingUp size={10} className="text-emerald-500" />
                      <span className="text-[10px] font-black text-white">${(b.dailyChange || 0).toFixed(1)}B</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-brand-accent/70 text-center uppercase tracking-tighter leading-tight line-clamp-2">{b.name}</span>
                </motion.div>
              ))
            )}
          </div>

          <div className="flex flex-nowrap justify-center gap-4 md:gap-10 overflow-x-auto mt-8 pb-4 scrollbar-hide px-4 lg:overflow-visible lg:flex-wrap">
            {/* Top 5 Losers */}
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={`lose-skel-${i}`} className="flex-shrink-0 w-32 h-44 bg-white/5 rounded-xl animate-pulse" />
              ))
            ) : (
              losers.map((b) => (
                <motion.div 
                  key={`lose-${b.uri}`}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleSelectBillionaire(b)}
                  className="flex-shrink-0 w-32 flex flex-col items-center group cursor-pointer"
                >
                  <div className="w-32 h-32 relative mb-3 overflow-hidden rounded-sm bg-brand-accent/5 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500">
                    <ImageWithFallback 
                      src={b.image} 
                      alt={b.name} 
                      name={b.name}
                      size="md"
                    />
                    <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-brand-black/80 backdrop-blur-md rounded border border-white/10 flex items-center gap-2">
                      <TrendingDown size={10} className="text-rose-500" />
                      <span className="text-[10px] font-black text-white">-${Math.abs(b.dailyChange || 0).toFixed(1)}B</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-brand-accent/70 text-center uppercase tracking-tighter leading-tight line-clamp-2">{b.name}</span>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Billionaires Table */}
        <div className="bg-[#1a1a1a]/70 border border-brand-accent/10 rounded-3xl overflow-hidden backdrop-blur-2xl shadow-2xl relative min-h-[400px]">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-brand-black/90 backdrop-blur-xl z-[50]">
              <div className="w-full max-w-md space-y-8 text-center">
                <div className="relative h-32 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-2 border-dashed border-brand-accent/10 rounded-full"
                  />
                  <Zap size={48} className="text-brand-accent animate-pulse relative z-10" />
                </div>

                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-xl font-black text-brand-accent tracking-[.4em] uppercase">Decrypting Titans</h2>
                    <div className="h-6 overflow-hidden text-[9px] font-mono text-brand-accent/40 uppercase tracking-[.2em] flex flex-col items-center">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={systemLogs[systemLogs.length - 1]}
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -10, opacity: 0 }}
                        >
                          {systemLogs[systemLogs.length - 1]}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-brand-accent shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                      />
                    </div>
                    <div className="flex justify-between text-[8px] font-black font-mono text-brand-accent/30 tracking-widest uppercase">
                      <span>Status: Secure</span>
                      <span>Link: {Math.round(progress)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-brand-accent/5">
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30 text-center w-20">Rank</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30">Name</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30">Net Worth</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30">Age</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30">Source</th>
                    <th className="p-6 text-[10px] font-black uppercase tracking-widest text-brand-accent/30">Country</th>
                    <th className="p-6 text-center w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {displayedBillionaires.map((b) => (
                      <motion.tr 
                        key={b.uri}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => handleSelectBillionaire(b)}
                        className="group cursor-pointer hover:bg-brand-accent/5 transition-colors border-b border-brand-accent/5"
                      >
                        <td className="p-6 text-center">
                          <span className="text-xl font-black text-brand-accent/20 group-hover:text-brand-accent transition-colors">#{b.rank}</span>
                        </td>
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full overflow-hidden border border-brand-accent/20 bg-brand-accent/5 flex items-center justify-center">
                              <ImageWithFallback 
                                src={b.image} 
                                alt={b.name} 
                                name={b.name}
                                size="sm"
                              />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-lg font-black text-white group-hover:text-brand-accent transition-colors">{b.name}</span>
                              <span className="text-[10px] font-mono text-brand-accent/40 uppercase tracking-widest">{b.industry}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="flex flex-col">
                            <span className="text-xl font-black text-brand-accent">${b.netWorth.toFixed(1)} B</span>
                            <div className="flex items-center gap-3">
                              <div className={`flex items-center gap-1 text-[11px] font-black ${b.dailyChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {b.dailyChange >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {formatChange(b.dailyChange)}
                              </div>
                              {b.dailyChangeInPercent !== undefined && (
                                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/5 ${b.dailyChangeInPercent >= 0 ? 'text-emerald-500/60' : 'text-rose-500/60'}`}>
                                  {b.dailyChangeInPercent > 0 ? '+' : ''}{b.dailyChangeInPercent.toFixed(2)}%
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-6 text-brand-accent/60 font-mono">{b.age || '--'}</td>
                        <td className="p-6 text-brand-accent/60 font-mono tracking-tight">{b.source}</td>
                        <td className="p-6">
                          <div className="flex items-center gap-2 text-brand-accent/60">
                            <Globe size={14} className="opacity-40" />
                            <span className="font-mono text-xs">{b.country}</span>
                          </div>
                        </td>
                        <td className="p-6 text-brand-accent/20">
                          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>

              {visibleCount < filteredBillionaires.length && (
                <div className="p-12 flex flex-col md:flex-row items-center justify-center gap-6 border-t border-brand-accent/5">
                  <button
                    onClick={() => setVisibleCount(prev => prev + 100)}
                    className="px-12 py-4 bg-brand-accent/5 border border-brand-accent/20 rounded-full text-[11px] font-black uppercase tracking-[0.3em] text-brand-accent hover:bg-brand-accent/10 hover:border-brand-accent/40 transition-all"
                  >
                    Load 100 More Titans
                  </button>
                  <button
                    onClick={() => setVisibleCount(filteredBillionaires.length)}
                    className="px-8 py-3 bg-brand-accent/10 border border-brand-accent/40 rounded-full text-[11px] font-black uppercase tracking-[0.3em] text-brand-accent hover:bg-brand-accent hover:text-brand-black transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                  >
                    Decrypt Full Record ({filteredBillionaires.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Side Panel Bio */}
      <AnimatePresence>
        {selectedBillionaire && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBillionaire(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full md:w-[600px] bg-brand-black border-l border-brand-accent/10 z-[101] shadow-2xl flex flex-col"
            >
              <div className="relative h-72 w-full overflow-hidden bg-brand-accent/5">
                <ImageWithFallback 
                  src={selectedBillionaire.image || ''} 
                  alt={selectedBillionaire.name || ''} 
                  name={selectedBillionaire.name || ''}
                  size="lg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/20 to-transparent" />
                <button 
                  onClick={() => setSelectedBillionaire(null)}
                  className="absolute top-6 right-6 p-3 bg-brand-black/40 backdrop-blur-md rounded-xl border border-white/10 text-white hover:bg-brand-black/60 transition-all z-20"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-8 left-8">
                  <span className="text-[10px] font-black text-brand-accent/60 tracking-[0.3em] uppercase mb-1 block">Live Intelligence Profile</span>
                  <h2 className="text-4xl font-black text-white">{selectedBillionaire.name}</h2>
                </div>
                {profileLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-brand-black/40 backdrop-blur-sm">
                    <div className="w-8 h-8 border-2 border-brand-accent border-t-transparent animate-spin rounded-full" />
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-12">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-brand-accent/5 rounded-2xl border border-brand-accent/10 relative overflow-hidden">
                    <div className="absolute top-4 right-4 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-black text-emerald-500/80 uppercase tracking-widest">Live</span>
                    </div>
                    <span className="text-[9px] uppercase font-black text-brand-accent/30 tracking-widest block mb-2">Net Worth</span>
                    <div className="text-3xl font-black text-brand-accent">{formatCurrency(selectedBillionaire.netWorth)}</div>
                    <div className={`text-xs font-black mt-1 ${selectedBillionaire.lastChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {formatChange(selectedBillionaire.lastChange)}
                    </div>
                  </div>
                  <div className="p-6 bg-brand-accent/5 rounded-2xl border border-brand-accent/10">
                    <span className="text-[9px] uppercase font-black text-brand-accent/30 tracking-widest block mb-2">Rank</span>
                    <div className="text-3xl font-black text-brand-accent">#{selectedBillionaire.rank}</div>
                    <span className="text-[9px] font-mono text-brand-accent/40 uppercase tracking-widest">Global Richest List</span>
                  </div>
                </div>

                {/* Wealth Chart */}
                {selectedBillionaire.history && (
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-brand-accent/30 tracking-[0.2em] flex items-center gap-2">
                      <TrendingUp size={12} /> Wealth Trajectory
                    </h4>
                    <div className="h-64 w-full bg-brand-accent/5 rounded-2xl border border-brand-accent/10 p-6">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={selectedBillionaire.history}>
                          <defs>
                            <linearGradient id="wealthGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#d4af37" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#wealthGradient)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Bio Section */}
                {selectedBillionaire.bio && (
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-brand-accent/30 tracking-[0.2em] flex items-center gap-2">
                      <Info size={12} /> Executive Summary
                    </h4>
                    <p className="text-brand-accent/70 leading-relaxed text-lg italic">
                      "{selectedBillionaire.bio}"
                    </p>
                  </div>
                )}

                {/* Investments */}
                {selectedBillionaire.investments && selectedBillionaire.investments.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-brand-accent/30 tracking-[0.2em] flex items-center gap-2">
                      <Wallet size={12} /> Core Holdings
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {selectedBillionaire.investments.slice(0, 10).map((inv, i) => (
                        <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-xl text-brand-accent/80 font-mono text-sm flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                          {inv}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                  <div className="grid grid-cols-2 gap-8 pt-8 border-t border-brand-accent/10">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-black text-brand-accent/20 tracking-widest block">Source of Wealth</span>
                      <div className="flex items-center gap-2 text-brand-accent/60">
                        <Briefcase size={12} />
                        <span className="text-xs uppercase tracking-widest font-black">{selectedBillionaire.source}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-black text-brand-accent/20 tracking-widest block">Industry Sector</span>
                      <div className="flex items-center gap-2 text-brand-accent/60">
                        <Globe size={12} />
                        <span className="text-xs uppercase tracking-widest font-black">{selectedBillionaire.industry}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-4">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-black text-brand-accent/20 tracking-widest block">Primary Jurisdiction</span>
                      <div className="flex items-center gap-2 text-brand-accent/60">
                        <MapPin size={12} />
                        <span className="text-xs uppercase tracking-widest font-black">{selectedBillionaire.country}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-black text-brand-accent/20 tracking-widest block">Biological Age</span>
                      <div className="flex items-center gap-2 text-brand-accent/60">
                        <span className="text-xs uppercase tracking-widest font-black tracking-widest font-mono">{selectedBillionaire.age} YEARS</span>
                      </div>
                    </div>
                  </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
