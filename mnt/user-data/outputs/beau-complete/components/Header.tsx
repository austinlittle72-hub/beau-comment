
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
    <header className="h-16 bg-slate-800 border-b border-slate-700 px-6 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="bg-orange-600 p-2 rounded-lg">
          <span className="text-xl">
            {personality === 'BEAU' ? '🤠' : personality === 'BROOKLYN' ? '🗽' : '🐊'}
          </span>
        </div>
        <div>
          <h1 className="font-bold text-lg leading-none uppercase">{personality}</h1>
          <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Road Companion</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Personality Selector */}
        {!isConnected && !isConnecting && (
          <div className="hidden sm:flex bg-slate-900 border border-slate-700 p-1 rounded-xl">
            {(Object.keys(PERSONALITIES) as Array<keyof typeof PERSONALITIES>).map((p) => (
              <button
                key={p}
                onClick={() => onPersonalityChange(p)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                  personality === p 
                    ? 'bg-orange-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        <div className="h-8 w-px bg-slate-700 mx-2 hidden md:block"></div>

        <div className="hidden md:flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${safetyStatus === SafetyStatus.OK ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
            Safety: {safetyStatus}
          </span>
        </div>

        <button
          onClick={onToggle}
          disabled={isConnecting}
          className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${
            isConnected 
              ? 'bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500 hover:text-white' 
              : 'bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-900/20'
          }`}
        >
          {isConnecting ? 'CONNECTING...' : isConnected ? 'END ROUTE' : 'START ROUTE'}
        </button>
      </div>
    </header>
  );
};

export default Header;
