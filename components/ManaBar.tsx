import React from 'react';
import { MAX_CONTEXT_TOKENS } from '../types';

interface ManaBarProps {
  current: number; // Current tokens used
}

export const ManaBar: React.FC<ManaBarProps> = ({ current }) => {
  // Available Mana = Max - Current Used
  // If current > max, we are out of mana (0)
  const available = Math.max(0, MAX_CONTEXT_TOKENS - current);
  const percentage = Math.min(100, (available / MAX_CONTEXT_TOKENS) * 100);
  
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  return (
    <div className="w-full flex flex-col gap-1 mb-2 select-none group relative">
      <div className="flex justify-between items-end px-1">
        <span className="text-[10px] font-bold tracking-widest text-cyan-400 uppercase fantasy-font glow-text">
          Context Mana
        </span>
        <span className="text-[10px] font-mono text-cyan-200 opacity-80">
          {formatNumber(available)} / {formatNumber(MAX_CONTEXT_TOKENS)}
        </span>
      </div>
      
      {/* Container */}
      <div className="relative h-3 w-full bg-slate-950 rounded-sm border border-slate-700 overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
        
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-20 z-0" 
             style={{ 
               backgroundImage: 'linear-gradient(90deg, transparent 95%, rgba(6, 182, 212, 0.3) 95%)', 
               backgroundSize: '20px 100%' 
             }}>
        </div>

        {/* The Mana Fluid */}
        <div 
          className="absolute top-0 left-0 h-full transition-all duration-700 ease-out flex items-center bg-gradient-to-r from-blue-900 via-cyan-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
          style={{ width: `${percentage}%` }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
        </div>
      </div>
      
      {/* Decorative corners */}
      <div className="absolute -left-1 -bottom-1 w-2 h-2 border-l border-b border-cyan-700/50"></div>
      <div className="absolute -right-1 -bottom-1 w-2 h-2 border-r border-b border-cyan-700/50"></div>
    </div>
  );
};