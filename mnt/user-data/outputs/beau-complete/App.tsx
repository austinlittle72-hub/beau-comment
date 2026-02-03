
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { PERSONALITIES } from './constants';
import { StoreObservation, PodcastSegment, SafetyStatus, UserSession } from './types';
import { encode, decode, decodeAudioData } from './services/audioUtils';

// Sub-components
import Sidebar from './components/Sidebar';
import MainDisplay from './components/MainDisplay';
import Header from './components/Header';
import FatigueAlert from './components/FatigueAlert';

const App: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [personality, setPersonality] = useState<keyof typeof PERSONALITIES>('BEAU');
  const [observations, setObservations] = useState<StoreObservation[]>([]);
  const [segments, setSegments] = useState<PodcastSegment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [session, setSession] = useState<UserSession>({
    industry: 'Field Service',
    territory: 'Regional Intelligence',
    startTime: Date.now(),
    isDriving: false
  });
  const [safetyStatus, setSafetyStatus] = useState<SafetyStatus>(SafetyStatus.OK);
  const [transcript, setTranscript] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize Audio
  const initAudio = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (!streamRef.current) {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
  };

  const handleToggleConnection = async () => {
    if (isConnected) {
      if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsConnected(false);
      setSession(prev => ({ ...prev, isDriving: false }));
      return;
    }

    setIsConnecting(true);
    try {
      await initAudio();
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
      
      // Build dynamic context for the AI
      const currentLocalTime = new Date().toLocaleTimeString();
      const dynamicContext = `
[REAL-TIME CONTEXT]
- Current Local Time: ${currentLocalTime}
- Driver's Active Route/Town Search: ${searchQuery || 'Unspecified'}
- Mission Start: ${new Date(session.startTime).toLocaleTimeString()}
- Instruction: Use the time of day and route info above to ask specific, proactive questions about retail conditions.
      `;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { 
              prebuiltVoiceConfig: { 
                voiceName: personality === 'BROOKLYN' ? 'Kore' : 'Puck' 
              } 
            },
          },
          systemInstruction: `${PERSONALITIES[personality]}\n\n${dynamicContext}`,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            setSession(prev => ({ ...prev, isDriving: true, startTime: Date.now() }));
            
            const source = audioContextRef.current!.createMediaStreamSource(streamRef.current!);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then((s) => {
                if (s && s.sendRealtimeInput) {
                  s.sendRealtimeInput({ media: pcmBlob });
                }
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              if (text) setTranscript(prev => [...prev.slice(-15), `Driver: ${text}`]);
            }
            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              if (text) setTranscript(prev => [...prev.slice(-15), `${personality}: ${text}`]);
            }
          },
          onerror: (e) => {
            console.error("Companion Error:", e);
            setIsConnected(false);
            setIsConnecting(false);
          },
          onclose: () => {
            setIsConnected(false);
            setIsConnecting(false);
          },
        },
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to connect:", err);
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (isConnected && session.isDriving) {
        const driveTimeHours = (Date.now() - session.startTime) / (1000 * 60 * 60);
        if (driveTimeHours >= 6) setSafetyStatus(SafetyStatus.DANGER);
        else if (driveTimeHours >= 4) setSafetyStatus(SafetyStatus.WARNING);
        else setSafetyStatus(SafetyStatus.OK);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [isConnected, session]);

  const flagPodcastSegment = (type: PodcastSegment['type']) => {
    const lastMsg = transcript.filter(t => t.startsWith(`${personality}:`)).pop() || 'Interesting point about regional trade.';
    const newSegment: PodcastSegment = {
      id: Math.random().toString(36).substr(2, 9),
      title: `Observation at ${new Date().toLocaleTimeString()}`,
      timestamp: Date.now(),
      type,
      content: lastMsg.replace(`${personality}: `, '')
    };
    setSegments(prev => [newSegment, ...prev]);
  };

  const addObservation = (chain: string, town: string) => {
    const newObs: StoreObservation = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      chain,
      town,
      condition: 4,
      traffic: 'Moderate',
      notes: 'Logged via Hands-Free.'
    };
    setObservations(prev => [newObs, ...prev]);
  };

  const filteredObservations = observations.filter(obs => 
    obs.chain.toLowerCase().includes(searchQuery.toLowerCase()) || 
    obs.town.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 overflow-hidden">
      <Header 
        isConnected={isConnected} 
        isConnecting={isConnecting}
        onToggle={handleToggleConnection} 
        safetyStatus={safetyStatus}
        personality={personality}
        onPersonalityChange={setPersonality}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          observations={filteredObservations} 
          segments={segments} 
          onFlag={() => flagPodcastSegment('insight')}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        
        <main className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto">
          <MainDisplay 
            isConnected={isConnected} 
            transcript={transcript} 
            onAddObs={addObservation}
            onFlag={flagPodcastSegment}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          
          {safetyStatus !== SafetyStatus.OK && (
            <FatigueAlert status={safetyStatus} />
          )}
        </main>
      </div>

      <div className="fixed bottom-8 right-8 z-50">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${isConnected ? 'bg-orange-600 animate-pulse-custom' : 'bg-slate-700'}`}>
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default App;
