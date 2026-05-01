import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const COIN_COLORS = {
  BTC: '#f7931a',
  ETH: '#627eea',
  SOL: '#14f195',
  DOGE: '#c2a633'
};

const COIN_SYMBOLS = ['₿', 'Ξ', 'S', 'Ð'];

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
}

export default function CoinRain() {
  const shouldReduceMotion = useReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const particles = useMemo(() => {
    const count = isMobile ? 8 : 25; 

    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * -20, // Negative delay to start mid-animation
      duration: 15 + Math.random() * 15,
      size: 50 + Math.random() * 60,
      opacity: 0.6 + Math.random() * 0.4, // Very visible
      symbol: COIN_SYMBOLS[Math.floor(Math.random() * COIN_SYMBOLS.length)],
      color: Object.values(COIN_COLORS)[Math.floor(Math.random() * 4)],
      spin: (Math.random() - 0.5) * 1440,
    }));
  }, [isMobile]);

  if (shouldReduceMotion) return null;

  return (
    <div 
      className="absolute inset-0 pointer-events-none overflow-hidden select-none w-full h-full min-h-screen"
      style={{ zIndex: 1 }} // Between grid (0) and content (2+)
    >
      {/* Mobile Static Fallback Glow */}
      {isMobile && (
        <div className="absolute inset-0 bg-gradient-to-br from-brand-black via-brand-dark/50 to-brand-black opacity-80 z-0">
           <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] bg-brand-accent/10 blur-[120px] rounded-full" />
           <div className="absolute bottom-[20%] right-[20%] w-[60%] h-[60%] bg-brand-accent/10 blur-[120px] rounded-full" />
        </div>
      )}

      {!isMobile && particles.map((p) => (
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
           className="flex items-center justify-center rounded-full border-2 border-white/20 bg-black/40 backdrop-blur-[2px] shadow-[0_0_15px_rgba(255,255,255,0.1)]"
        >
          <div 
            style={{ 
              color: p.color,
              fontSize: p.size * 0.55,
              textShadow: `0 0 ${20 * (p.size / 60)}px ${p.color}`,
              transform: 'translate3d(0, 0, 0)', 
            }}
            className="font-black font-display leading-none"
          >
            {p.symbol}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
