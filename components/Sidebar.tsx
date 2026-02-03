
import React from 'react';
import { StoreObservation, PodcastSegment } from '../types';

interface SidebarProps {
  observations: StoreObservation[];
  segments: PodcastSegment[];
  onFlag: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ observations, segments, searchQuery, onSearchChange }) => {
  return (
    <aside className="hidden lg:flex flex-col w-80 bg-slate-800/30 border-r border-slate-700/50 p-4 space-y-6 overflow-y-auto">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Retail Intelligence</h3>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search chain or town..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-orange-500/50 transition"
          />
          <svg className="absolute right-3 top-2.5 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="space-y-3">
          {observations.length === 0 ? (
            <p className="text-xs text-slate-600 italic">
              {searchQuery ? "No matching observations." : "No stores logged yet today."}
            </p>
          ) : (
            observations.map(obs => (
              <div key={obs.id} className="bg-slate-800 p-3 rounded-lg border border-slate-700 hover:border-slate-600 transition group">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-bold text-orange-400">{obs.chain}</span>
                  <span className="text-[10px] text-slate-500">{new Date(obs.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">{obs.town}</p>
                <div className="flex mt-2 space-x-2">
                  <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-slate-400 group-hover:bg-slate-600">Cond: {obs.condition}/5</span>
                  <span className="text-[10px] bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded">EAS Validated</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Podcast Draft</h3>
        <div className="space-y-3">
          {segments.length === 0 ? (
            <p className="text-xs text-slate-600 italic">Flag moments during the drive.</p>
          ) : (
            segments.map(seg => (
              <div key={seg.id} className="bg-slate-800 p-3 rounded-lg border-l-2 border-orange-500">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-[10px] font-bold text-orange-500 uppercase">{seg.type}</span>
                  <span className="text-[10px] text-slate-500">• {new Date(seg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-xs text-slate-200 line-clamp-3 italic">"{seg.content}"</p>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
