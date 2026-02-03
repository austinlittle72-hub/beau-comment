
import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import CameraFeed from './CameraFeed';

interface MainDisplayProps {
  isConnected: boolean;
  transcript: string[];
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
  // Off-Price / Discount
  'T.J. Maxx', 'Marshalls', 'HomeGoods', 'HomeSense', 'Ross',
  // Specialty Retail
  'Michaels', 'Books-A-Million', 'Barnes & Noble', 'Gap', 'Old Navy',
  'Sephora', 'Ulta Beauty', 'Snipes', 'Urban Outfitters', 'Anthropologie', 'Free People',
  // Drug Stores
  'CVS', 'Walgreens',
  // Department Stores
  'Kohl\'s',
  // Dollar Stores
  'Dollar General', 'Family Dollar', 'Dollar Tree'
];

const PREDEFINED_TAGS = [
  'Traffic Vol', 'Stock Alert', 'Store Condition', 'EAS Issue', 
  'Clearance Find', 'Safety Concern', 'Customer Service', 'Display Quality',
  'Podcast Gold', 'Trend Spotted', 'Regional Oddity', 'Price Check'
];

const MainDisplay: React.FC<MainDisplayProps> = ({ isConnected, transcript, onAddObs, onFlag, searchQuery, onSearchChange }) => {
  const [cameraActive, setCameraActive] = useState(true);
  const [isTranscriptionMode, setIsTranscriptionMode] = useState(false);
  
  // Recording & Audio Devices
  const [isRecording, setIsRecording] = useState(false);
  const [recNotes, setRecNotes] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [recordedFiles, setRecordedFiles] = useState<RecordedFile[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedAudioId, setSelectedAudioId] = useState<string>('default');
  
  // Refs to avoid stale closures in MediaRecorder callbacks
  const recNotesRef = useRef(recNotes);
  const selectedTagsRef = useRef(selectedTags);

  useEffect(() => {
    recNotesRef.current = recNotes;
  }, [recNotes]);

  useEffect(() => {
    selectedTagsRef.current = selectedTags;
  }, [selectedTags]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const currentStreamRef = useRef<MediaStream | null>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getDevices = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter(device => device.kind === 'audioinput');
        setAudioDevices(audioInputs);
      } catch (err) {
        console.error("Error enumerating devices:", err);
      }
    };
    getDevices();
  }, []);

  const cabinCameraMic = useMemo(() => {
    return audioDevices.find(device => {
      const label = device.label.toLowerCase();
      return (label.includes('cabin') || label.includes('interior') || label.includes('inside') || label.includes('front')) && 
             (label.includes('camera') || label.includes('webcam') || label.includes('video'));
    });
  }, [audioDevices]);

  const roadCameraMic = useMemo(() => {
    return audioDevices.find(device => {
      const label = device.label.toLowerCase();
      const isRoad = label.includes('road') || label.includes('exterior') || label.includes('back') || label.includes('rear') || label.includes('environment');
      const isGenericCam = (label.includes('camera') || label.includes('webcam') || label.includes('video')) && !label.includes('cabin') && !label.includes('interior');
      return isRoad || isGenericCam;
    });
  }, [audioDevices]);

  useEffect(() => {
    if (scrollAnchorRef.current) {
      scrollAnchorRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript]);

  const handleStreamReady = useCallback((stream: MediaStream | null) => {
    currentStreamRef.current = stream;
  }, []);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const startRecording = async () => {
    if (!currentStreamRef.current) {
      alert("Camera stream not available for recording.");
      return;
    }

    try {
      let deviceIdToUse = selectedAudioId;
      if (selectedAudioId === 'road_camera_special' && roadCameraMic) {
        deviceIdToUse = roadCameraMic.deviceId;
      } else if (selectedAudioId === 'cabin_camera_special' && cabinCameraMic) {
        deviceIdToUse = cabinCameraMic.deviceId;
      }

      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: deviceIdToUse !== 'default' ? { deviceId: { exact: deviceIdToUse } } : true
      });
      
      const mixedStream = new MediaStream([
        ...currentStreamRef.current.getVideoTracks(),
        ...audioStream.getAudioTracks()
      ]);

      chunksRef.current = [];
      const options = { mimeType: 'video/webm;codecs=vp8,opus' };
      const recorder = new MediaRecorder(mixedStream, options);
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        // Use refs to get current state even if edited during recording
        const finalTags = selectedTagsRef.current;
        const finalNotes = recNotesRef.current;
        const combinedTags = [...finalTags, finalNotes].filter(Boolean).join(' | ');
        
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedFiles(prev => [...prev, {
          url,
          label: 'ROAD_LOG',
          timestamp: Date.now(),
          tags: combinedTags
        }]);
        audioStream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recording:", err);
      alert("Could not access selected audio device for recording.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const exportFile = (file: RecordedFile) => {
    const a = document.createElement('a');
    a.href = file.url;
    const dateStr = new Date(file.timestamp).toISOString().split('.')[0].replace(/:/g, '-');
    
    // Sanitize tags and notes for the filename
    // Replace non-alphanumeric chars with underscores, collapse multiple underscores
    const sanitizedTags = file.tags
      ? file.tags
          .replace(/[^a-z0-9]/gi, '_')
          .replace(/_+/g, '_')
          .replace(/^_|_$/g, '')
      : 'no_tags';

    a.download = `BeauLog-${dateStr}-${sanitizedTags}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className={`flex-1 flex flex-col min-h-0 ${isTranscriptionMode ? 'space-y-0' : 'space-y-4'}`}>
      
      {!isTranscriptionMode && (
        <div className="bg-slate-800 border border-slate-700 rounded-3xl p-4 flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-4 shadow-xl">
          <div className="flex-1 relative w-full">
            <input
              type="text"
              placeholder="Route search: towns or chains..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-12 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
            />
            <svg className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      )}

      {isConnected && !isTranscriptionMode && (
        <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-3xl flex flex-col space-y-6 backdrop-blur-md shadow-2xl">
          <div className="flex flex-col lg:flex-row lg:items-end space-y-4 lg:space-y-0 lg:space-x-6">
            <div className="flex flex-col space-y-2 min-w-[280px]">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Audio Input Source {isRecording && ' (Locked)'}</label>
              <select
                value={selectedAudioId}
                onChange={(e) => setSelectedAudioId(e.target.value)}
                disabled={isRecording}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 disabled:opacity-50"
              >
                <option value="default">Default Device</option>
                {roadCameraMic && (
                  <option value="road_camera_special" className="text-orange-400 font-bold">
                    Road camera mic (Exterior Focus)
                  </option>
                )}
                {cabinCameraMic && (
                  <option value="cabin_camera_special" className="text-blue-400 font-bold">
                    Cabin camera mic (Interior Focus)
                  </option>
                )}
                {audioDevices.map(device => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Microphone ${device.deviceId.slice(0, 5)}...`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 flex flex-col space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Custom Observation Notes {isRecording && <span className="text-red-500 animate-pulse ml-2">• LIVE</span>}</label>
              <input 
                type="text" 
                placeholder="e.g. Unusual traffic buildup at Exit 45..." 
                value={recNotes}
                onChange={(e) => setRecNotes(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all shadow-inner"
              />
            </div>

            <div className="flex items-center space-x-2">
              {isRecording ? (
                <button onClick={stopRecording} className="flex-1 lg:flex-none px-8 py-2.5 bg-red-600 hover:bg-red-700 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 border border-red-500 animate-pulse min-w-[140px] shadow-lg shadow-red-900/40">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span>STOP LOG</span>
                </button>
              ) : (
                <button onClick={startRecording} className="flex-1 lg:flex-none px-8 py-2.5 bg-orange-600 hover:bg-orange-700 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 shadow-lg shadow-orange-900/20 min-w-[140px]">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                  <span>START LOG</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col space-y-3">
             <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Quick Tags {isRecording && <span className="text-red-500 ml-2">(Active)</span>}</label>
             <div className="flex flex-wrap gap-2">
               {PREDEFINED_TAGS.map(tag => (
                 <button
                   key={tag}
                   onClick={() => toggleTag(tag)}
                   className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                     selectedTags.includes(tag)
                       ? 'bg-orange-600/20 border-orange-500 text-orange-400'
                       : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                   }`}
                 >
                   {tag}
                 </button>
               ))}
             </div>
          </div>
        </div>
      )}

      {!isTranscriptionMode && (
        <div className="relative bg-black rounded-[3rem] border border-slate-700 overflow-hidden shadow-2xl group min-h-[300px] flex-[2]">
          <CameraFeed 
            facingMode="environment" 
            active={isConnected && cameraActive} 
            label="ROAD MONITOR" 
            onStreamReady={handleStreamReady}
          />
          <div className="absolute top-8 left-8 flex items-center space-x-3">
            <div className={`${cameraActive && isConnected ? 'bg-red-600/90' : 'bg-slate-800/90'} text-white text-[11px] font-bold px-4 py-2 rounded-full flex items-center space-x-2 backdrop-blur-sm`}>
               <span className="tracking-widest">ROAD MONITOR</span>
            </div>
          </div>
          <div className="absolute bottom-8 right-8 flex items-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => setCameraActive(!cameraActive)} className={`p-3 rounded-full text-white transition-all backdrop-blur-sm border border-white/10 shadow-xl ${cameraActive ? 'bg-black/60 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700'}`}>
              {cameraActive ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}

      {!isTranscriptionMode && recordedFiles.length > 0 && (
        <div className="bg-slate-800/30 p-5 rounded-3xl border border-slate-700/50 overflow-x-auto">
          <div className="flex space-x-4 min-w-max pb-2">
            {recordedFiles.map((file, idx) => (
              <div key={idx} className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 flex flex-col justify-between hover:border-orange-500/50 transition-all w-64 shadow-lg">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <div className="text-[10px] font-bold text-orange-400">LOG #{idx + 1}</div>
                    <div className="text-[9px] text-slate-500">{new Date(file.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <div className="text-[10px] text-slate-300 mb-4 line-clamp-2 leading-relaxed">
                    {file.tags || 'No annotations added.'}
                  </div>
                </div>
                <button onClick={() => exportFile(file)} className="text-[10px] bg-slate-700 hover:bg-green-600 px-3 py-1.5 rounded-lg transition text-white font-bold uppercase tracking-wider">EXPORT LOG</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`bg-slate-800/50 border border-slate-700/50 flex flex-col p-8 overflow-hidden backdrop-blur-sm transition-all duration-500 ${isTranscriptionMode ? 'flex-1 rounded-none border-0' : 'h-80 rounded-[2.5rem]'}`}>
        {!isConnected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-32 h-32 bg-slate-700/50 rounded-full flex items-center justify-center text-5xl mb-2 grayscale opacity-20 border-2 border-slate-800">🛣️</div>
            <h2 className="text-2xl font-bold tracking-tight">System Ready</h2>
            <button onClick={() => setIsTranscriptionMode(!isTranscriptionMode)} className="text-xs text-orange-500 font-bold hover:underline">
              {isTranscriptionMode ? 'EXIT FOCUS MODE' : 'ENTER FOCUS MODE'}
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsTranscriptionMode(!isTranscriptionMode)}
                  className={`p-2 rounded-xl transition-all ${isTranscriptionMode ? 'bg-orange-600 text-white shadow-lg' : 'bg-slate-700 text-slate-400 hover:text-slate-200'}`}
                  title={isTranscriptionMode ? "Exit Fullscreen Transcription" : "Fullscreen Transcription Mode"}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {isTranscriptionMode ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    )}
                  </svg>
                </button>
                <div>
                  <h3 className={`font-bold text-orange-400 transition-all ${isTranscriptionMode ? 'text-2xl' : 'text-lg'}`}>Live Feed</h3>
                  <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-bold">Hands-Free Companion</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button onClick={() => onFlag('insight')} className="bg-slate-700 hover:bg-slate-600 px-5 py-2 rounded-full text-[10px] font-bold tracking-widest transition-all border border-slate-600 shadow-md uppercase">🚩 FLAG</button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-4 scrollbar-hide">
              {transcript.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-600 italic text-sm">Waiting for audio input...</div>
              ) : (
                transcript.map((line, i) => {
                  const speaker = line.split(': ')[0];
                  const content = line.split(': ')[1];
                  const isUser = speaker === 'Driver';
                  return (
                    <div key={i} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-[1.2rem] px-5 py-3 transition-all ${
                        isTranscriptionMode ? 'text-xl py-5 px-8' : 'text-sm'
                      } ${
                        !isUser 
                          ? 'bg-slate-800/80 text-slate-100 rounded-tl-none border border-slate-700 shadow-xl' 
                          : 'bg-orange-600 text-white rounded-tr-none shadow-lg shadow-orange-900/30'
                      }`}>
                        {!isUser && <span className="text-[9px] font-black uppercase tracking-widest text-orange-500 mb-1 block">{speaker}</span>}
                        <p className="font-medium leading-relaxed">{content}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={scrollAnchorRef} />
            </div>
          </div>
        )}
      </div>

      {!isTranscriptionMode && (
        <div className="bg-slate-800/30 p-5 rounded-3xl border border-slate-700/50">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Retail Intel Log</h4>
          <div className="flex flex-wrap gap-2">
            {COVERED_STORES.map(store => (
              <button
                key={store}
                onClick={() => onAddObs(store, searchQuery || 'Current Route')}
                className="px-4 py-2 bg-slate-800 hover:bg-orange-600/20 border border-slate-700 hover:border-orange-500/50 rounded-2xl text-[10px] font-bold tracking-wider text-slate-300 hover:text-orange-400 transition-all uppercase"
              >
                + {store}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MainDisplay;
