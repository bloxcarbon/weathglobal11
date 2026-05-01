import React, { useMemo, useEffect, useState, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const WEALTH_COLORS = {
  DOLLAR: '#22c55e', // emerald-500
  GOLD: '#f59e0b',   // amber-500
  UP: '#10b981',     // emerald-400
};

const WEALTH_SYMBOLS = ['$', '₸', '₿', '▲', '◆'];

interface ParticleData {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  opacity: number;
  symbol: string;
  color: string;
  blur: number;
  spin: number;
  isGold?: boolean;
}

export default function WealthRain() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const shouldReduceMotion = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  useEffect(() => {
    if (!window.IntersectionObserver) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const particles = useMemo(() => {
    const count = isMobile ? 8 : 25;

    return Array.from({ length: count }).map((_, i) => {
      const isGoldBar = Math.random() > 0.8;
      return {
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * -20,
        duration: 15 + Math.random() * 15,
        size: 40 + Math.random() * 50,
        opacity: 0.4 + Math.random() * 0.4,
        symbol: isGoldBar ? '' : WEALTH_SYMBOLS[Math.floor(Math.random() * WEALTH_SYMBOLS.length)],
        color: isGoldBar ? WEALTH_COLORS.GOLD : (Math.random() > 0.5 ? WEALTH_COLORS.DOLLAR : WEALTH_COLORS.UP),
        blur: Math.random() > 0.8 ? 2 : 0,
        spin: (Math.random() - 0.5) * 720,
        isGold: isGoldBar
      };
    });
  }, [isMobile]);

  if (shouldReduceMotion) return null;

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden select-none w-full h-full min-h-screen"
      style={{ zIndex: 1 }}
    >
      {/* Mobile Static Fallback Glow */}
      {isMobile && (
        <div className="absolute inset-0 bg-gradient-to-br from-brand-black via-brand-dark/50 to-brand-black opacity-80 z-0">
           <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] bg-emerald-500/10 blur-[120px] rounded-full" />
           <div className="absolute bottom-[20%] right-[20%] w-[60%] h-[60%] bg-amber-500/10 blur-[120px] rounded-full" />
        </div>
      )}

      {isVisible && !isMobile && particles.map((p) => (
        <motion.div
           key={p.id}
           style={{
             position: 'absolute',
             left: `${p.x}%`,
             width: p.size,
             height: p.size,
             willChange: 'transform',
           }}
           initial={{ top: '-15%', rotate: 0, opacity: 0 }}
           animate={{
             top: '115%',
             rotate: p.spin,
             opacity: [0, p.opacity, p.opacity, 0],
           }}
           transition={{
             duration: p.duration,
             repeat: Infinity,
             delay: p.delay,
             ease: 'linear',
           }}
           className="flex items-center justify-center rounded-sm border border-white/10 bg-black/30 backdrop-blur-[1px]"
        >
          {p.isGold ? (
            <div 
              style={{ 
                width: '70%', 
                height: '30%', 
                backgroundColor: p.color,
                boxShadow: `0 0 20px ${p.color}88`,
                borderRadius: '2px',
                transform: 'rotate(-45deg)'
              }} 
            />
          ) : (
            <div 
              style={{ 
                color: p.color,
                fontSize: p.size * 0.6,
                textShadow: `0 0 ${15 * (p.size / 60)}px ${p.color}`,
                transform: 'translate3d(0, 0, 0)', 
              }}
              className="font-black font-display leading-none"
            >
              {p.symbol}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
