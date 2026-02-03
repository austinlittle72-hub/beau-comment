
import React from 'react';
import { SafetyStatus } from '../types';
import { PERSONALITIES } from '../constants';

interface HeaderProps {
  isConnected: boolean;
  isConnecting: boolean;
  onToggle: () => void;
  safetyStatus: SafetyStatus;
  personality: keyof typeof PERSONALITIES;
  onPersonalityChange: (p: keyof typeof PERSONALITIES) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  isConnected, 
  isConnecting, 
  onToggle, 
  safetyStatus, 
  personality, 
  onPersonalityChange 
}) => {
  return (
    <header className="sticky top-0 z-50 glass-panel px-4 py-3 sm:px-6 flex items-center justify-between transition-all">
      <div className="flex items-center space-x-3">
        <div className="bg-orange-600/20 p-2 rounded-xl border border-orange-500/30">
          <span className="text-xl sm:text-2xl drop-shadow-lg">
            {personality === 'BEAU' ? '🤠' : personality === 'BROOKLYN' ? '🗽' : '🐊'}
          </span>
        </div>
        <div className="flex flex-col">
          <h1 className="font-black text-sm sm:text-base leading-none uppercase tracking-tighter text-white">
            {personality} <span className="text-orange-500">AI</span>
          </h1>
          <div className="flex items-center space-x-2 mt-1">
             <div className={`w-1.5 h-1.5 rounded-full ${safetyStatus === SafetyStatus.OK ? 'bg-green-500' : 'bg-red-500'} shadow-[0_0_8px_rgba(34,197,94,0.6)]`}></div>
             <p className="text-[8px] sm:text-[9px] text-slate-400 font-bold tracking-widest uppercase">Companion</p>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Compact Personality Selector for Mobile */}
        {!isConnected && !isConnecting && (
          <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl glass-card">
            {(Object.keys(PERSONALITIES) as Array<keyof typeof PERSONALITIES>).map((p) => (
              <button
                key={p}
                onClick={() => onPersonalityChange(p)}
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[9px] sm:text-[10px] font-black transition-all ${
                  personality === p 
                    ? 'bg-orange-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {p.slice(0, 1)}<span className="hidden sm:inline">{p.slice(1)}</span>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={onToggle}
          disabled={isConnecting}
          className={`btn-premium px-4 sm:px-8 py-2 text-[10px] sm:text-xs font-black transition-all border ${
            isConnected 
              ? 'bg-white/5 text-red-500 border-red-500/50 hover:bg-red-500 hover:text-white' 
              : 'bg-orange-600 text-white border-orange-400 hover:bg-orange-500 shadow-xl shadow-orange-900/40'
          } ${isConnecting ? 'animate-pulse' : ''}`}
        >
          {isConnecting ? 'CONNECTING...' : isConnected ? 'END ROUTE' : 'START ROUTE'}
        </button>
      </div>
    </header>
  );
};

export default Header;
