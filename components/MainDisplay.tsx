import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import CameraFeed from './CameraFeed';
import YouTubeReactionMode from './YouTubeReactionMode';

interface MainDisplayProps {
  isConnected: boolean;
  transcript: string[];
  personality: string;
  onAddObs: (chain: string, town: string) => void;
  onFlag: (type: 'insight' | 'quote' | 'pattern' | 'funny') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

interface RecordedFile {
  url: string;
  label: string;
  timestamp: number;
  tags: string;
}

const COVERED_STORES = [
  'T.J. Maxx', 'Marshalls', 'HomeGoods', 'Ross', 'Michaels',
  'Sephora', 'Ulta Beauty', 'CVS', 'Walgreens', 'Kohl\'s',
  'Dollar General', 'Family Dollar', 'Dollar Tree'
];

const PREDEFINED_TAGS = [
  'Traffic Vol', 'Stock Alert', 'Store Condition', 'Clearance Find',
  'Safety Concern', 'Customer Service', 'Trend Spotted', 'Regional Oddity'
];

const MainDisplay: React.FC<MainDisplayProps> = ({
  isConnected,
  transcript,
  personality,
  onAddObs,
  onFlag,
  searchQuery,
  onSearchChange
}) => {
  const [activeTab, setActiveTab] = useState<'ROAD' | 'WATCH' | 'INTEL'>('ROAD');
  const [cameraActive, setCameraActive] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recNotes, setRecNotes] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [recordedFiles, setRecordedFiles] = useState<RecordedFile[]>([]);

  const scrollAnchorRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const currentStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript]);

  const handleStreamReady = useCallback((stream: MediaStream | null) => {
    currentStreamRef.current = stream;
  }, []);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const startRecording = async () => {
    if (!currentStreamRef.current) return;
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mixedStream = new MediaStream([...currentStreamRef.current.getVideoTracks(), ...audioStream.getAudioTracks()]);
      chunksRef.current = [];
      const recorder = new MediaRecorder(mixedStream, { mimeType: 'video/webm;codecs=vp8,opus' });

      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = () => {
        const combinedTags = [...selectedTags, recNotes].filter(Boolean).join(' | ');
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedFiles(prev => [{ url, label: 'ROAD_LOG', timestamp: Date.now(), tags: combinedTags }, ...prev]);
        audioStream.getTracks().forEach(track => track.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const exportFile = (file: RecordedFile) => {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = `BeauLog-${new Date(file.timestamp).getTime()}.webm`;
    a.click();
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* Tab Navigation - Fixed at bottom for mobile reach */}
      <div className="md:static fixed bottom-4 left-4 right-4 z-40">
        <div className="glass-panel p-2 rounded-2xl flex items-center justify-around shadow-2xl border-white/10">
          {[
            { id: 'ROAD', label: 'Monitor', icon: '🛣️' },
            { id: 'WATCH', label: 'Reactions', icon: '📺' },
            { id: 'INTEL', label: 'Intel Log', icon: '📝' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex flex-col items-center py-2 rounded-xl transition-all ${activeTab === tab.id ? 'bg-orange-600/20 text-orange-400' : 'text-slate-500'
                }`}
            >
              <span className="text-xl mb-1">{tab.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 md:pb-4 space-y-4 px-1">

        {/* ROAD MONITOR TAB */}
        {activeTab === 'ROAD' && (
          <div className="space-y-4 animate-slide-up">
            {/* Camera View */}
            <div className="relative aspect-video sm:aspect-square md:aspect-video bg-black rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl group">
              <CameraFeed facingMode="environment" active={isConnected && cameraActive} label="ROAD" onStreamReady={handleStreamReady} />
              <div className="absolute top-6 left-6 px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-white/10">
                <p className="text-[10px] font-black text-white tracking-[0.2em] uppercase">Road Monitor</p>
              </div>

              <button
                onClick={() => setCameraActive(!cameraActive)}
                className="absolute bottom-6 right-6 p-4 bg-black/60 rounded-2xl border border-white/10 text-white shadow-xl opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {cameraActive ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  )}
                </svg>
              </button>
            </div>

            {/* Transcription Feed */}
            <div className="glass-panel rounded-[2.5rem] p-6 min-h-[300px] flex flex-col border-white/5 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-orange-500 font-black uppercase tracking-[0.2em] text-xs">Live Interaction</h3>
                {isConnected && (
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-safety-green rounded-full animate-pulse shadow-[0_0_8px_var(--safety-green)]"></div>
                    <span className="text-[10px] text-safety-green font-black uppercase">Active</span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                {transcript.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50 space-y-4">
                    <div className="text-4xl">🎙️</div>
                    <p className="text-xs font-bold uppercase tracking-widest">Connect to start conversation</p>
                  </div>
                ) : (
                  transcript.map((line, i) => {
                    const [speaker, ...rest] = line.split(': ');
                    const isUser = speaker === 'Driver';
                    return (
                      <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[90%] md:max-w-[75%] px-5 py-3 rounded-[1.4rem] ${isUser ? 'bg-orange-600 text-white rounded-tr-none' : 'bg-slate-800/80 text-white border border-white/5 rounded-tl-none'
                          } shadow-lg`}>
                          {!isUser && <span className="text-[9px] font-black text-orange-400 uppercase tracking-widest block mb-1">{speaker}</span>}
                          <p className="text-sm font-medium leading-relaxed">{rest.join(': ')}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={scrollAnchorRef} />
              </div>
            </div>
          </div>
        )}

        {/* WATCH REACTIONS TAB */}
        {activeTab === 'WATCH' && (
          <div className="h-full">
            <YouTubeReactionMode isConnected={isConnected} personality={personality} onReactionCapture={(t, r) => console.log(r)} />
          </div>
        )}

        {/* INTEL LOG TAB */}
        {activeTab === 'INTEL' && (
          <div className="space-y-6 animate-slide-up">
            {/* Quick Observations */}
            <div className="glass-panel p-6 rounded-[2.5rem] border-white/5 shadow-2xl">
              <div className="flex flex-col space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search route/town..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-2xl px-12 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                  />
                  <span className="absolute left-4 top-3.5 opacity-40">🔍</span>
                </div>

                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2 mt-4">Hot Chains</h4>
                <div className="flex flex-wrap gap-2">
                  {COVERED_STORES.map(s => (
                    <button key={s} onClick={() => onAddObs(s, searchQuery || 'Unknown Route')} className="btn-secondary px-4 py-2 text-[10px] border-white/5">
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Video Logs */}
            <div className="glass-panel p-6 rounded-[2.5rem] border-white/5 shadow-2xl">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 px-2">Recorded Logs</h4>
              {recordedFiles.length === 0 ? (
                <div className="text-center py-12 text-slate-600">
                  <p className="text-xs font-bold uppercase tracking-widest">No logs recorded yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {recordedFiles.map((file, idx) => (
                    <div key={idx} className="glass-card p-4 rounded-2xl flex items-center justify-between group hover:border-orange-500/30 transition-all">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-orange-500 uppercase">LOG #{recordedFiles.length - idx}</span>
                        <span className="text-xs text-slate-300 font-medium truncate max-w-[150px] sm:max-w-xs">{file.tags || 'Quick capture'}</span>
                      </div>
                      <button onClick={() => exportFile(file)} className="p-3 bg-white/5 hover:bg-orange-600 rounded-xl transition-all">
                        ⬇️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MainDisplay;
