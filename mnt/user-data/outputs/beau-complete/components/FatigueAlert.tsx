
import React from 'react';
import { SafetyStatus } from '../types';

interface FatigueAlertProps {
  status: SafetyStatus;
}

const FatigueAlert: React.FC<FatigueAlertProps> = ({ status }) => {
  const isDanger = status === SafetyStatus.DANGER;
  
  return (
    <div className={`mt-auto p-4 rounded-2xl border flex items-center space-x-4 ${
      isDanger ? 'bg-red-500/20 border-red-500/50 text-red-200' : 'bg-orange-500/20 border-orange-500/50 text-orange-200'
    }`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${isDanger ? 'bg-red-500 text-white animate-bounce' : 'bg-orange-500 text-white animate-pulse'}`}>
        ⚠️
      </div>
      <div>
        <h4 className="font-bold">{isDanger ? 'CRITICAL FATIGUE WARNING' : 'BREAK REMINDER'}</h4>
        <p className="text-sm opacity-90">
          {isDanger 
            ? "You've been driving for over 6 hours. Pull over at the next safe exit. Non-negotiable." 
            : "It's been a long stretch. Beau suggests a 15-minute walk at the next gas station."}
        </p>
      </div>
      <button className="ml-auto bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition">
        I'M STOPPING
      </button>
    </div>
  );
};

export default FatigueAlert;
