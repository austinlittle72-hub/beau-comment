import React, { useState, useRef, useEffect } from 'react';

interface YouTubeReactionModeProps {
    isConnected: boolean;
    personality: string;
    onReactionCapture: (timestamp: number, reaction: string) => void;
}

const YouTubeReactionMode: React.FC<YouTubeReactionModeProps> = ({
    isConnected,
    personality,
    onReactionCapture
}) => {
    const [videoUrl, setVideoUrl] = useState('');
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [reactions, setReactions] = useState<Array<{ time: number; text: string }>>([]);
    const [cameraActive, setCameraActive] = useState(true);

    const videoRef = useRef<HTMLIFrameElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const streamRef = useRef<MediaStream | null>(null);

    const getYouTubeVideoId = (url: string): string | null => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    const videoId = getYouTubeVideoId(videoUrl);

    const startRecording = async () => {
        try {
            const userStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            streamRef.current = userStream;

            const options = { mimeType: 'video/webm;codecs=vp8,opus' };
            const recorder = new MediaRecorder(userStream, options);

            chunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `reaction-${personality}-${Date.now()}.webm`;
                a.click();

                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                    streamRef.current = null;
                }
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
        } catch (err) {
            console.error("Failed to start recording:", err);
            alert("Please allow camera/mic access to record reactions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const captureReaction = () => {
        const timestamp = Date.now();
        const reactionText = `Reaction at ${new Date(timestamp).toLocaleTimeString()}`;
        const newReaction = { time: timestamp, text: reactionText };
        setReactions(prev => [newReaction, ...prev]);
        onReactionCapture(timestamp, reactionText);
    };

    return (
        <div className="flex flex-col h-full space-y-4 animate-slide-up">
            {/* URL Input Area */}
            <div className="glass-card p-5 rounded-3xl border border-white/5 shadow-inner">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 block px-1">
                    Target Video URL
                </label>
                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                    <input
                        type="text"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="Paste YouTube link here..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-5 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition-all font-medium"
                    />
                    <button
                        onClick={() => setIsVideoPlaying(true)}
                        disabled={!videoId}
                        className={`btn-primary px-8 py-3 uppercase tracking-tighter ${!videoId && 'opacity-30'}`}
                    >
                        LOAD VIDEO
                    </button>
                </div>
            </div>

            {/* Main Experience Area */}
            {isVideoPlaying && videoId ? (
                <div className="flex-1 flex flex-col space-y-4">
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[400px]">
                        {/* Player */}
                        <div className="relative glass-panel rounded-[2rem] overflow-hidden group shadow-2xl">
                            <iframe
                                ref={videoRef}
                                className="w-full h-full"
                                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1&modestbranding=1`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                            <div className="absolute top-4 left-4 flex shrink-0">
                                <div className="bg-red-600/90 text-white text-[9px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-lg">
                                    LIVE CONTENT
                                </div>
                            </div>
                        </div>

                        {/* Reaction Feed */}
                        <div className="relative glass-panel rounded-[2rem] overflow-hidden bg-black/60 border border-white/5 shadow-2xl">
                            {cameraActive && streamRef.current ? (
                                <video
                                    autoPlay
                                    muted
                                    playsInline
                                    ref={(video) => {
                                        if (video && streamRef.current) video.srcObject = streamRef.current;
                                    }}
                                    className="w-full h-full object-cover opacity-80"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                                        <svg className="w-8 h-8 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-xs font-black uppercase tracking-widest opacity-50">Camera Standby</p>
                                </div>
                            )}

                            <div className={`absolute top-4 left-4 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center space-x-2 shadow-lg ${isRecording ? 'bg-red-600 animate-pulse-premium text-white' : 'bg-slate-800/90 text-slate-300'}`}>
                                {isRecording && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                <span>{isRecording ? 'RECORDING REACTION' : 'YOUR FEED'}</span>
                            </div>

                            <div className="absolute bottom-6 right-6 flex space-x-3">
                                <button
                                    onClick={() => setCameraActive(!cameraActive)}
                                    className="p-4 bg-black/60 hover:bg-orange-600 rounded-2xl border border-white/10 text-white transition-all shadow-xl backdrop-blur-md"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        {cameraActive ? (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        ) : (
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                        )}
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Controls Bar */}
                    <div className="glass-panel p-6 rounded-[2.5rem] border border-white/10 shadow-2xl">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                            <div className="flex items-center space-x-4 w-full sm:w-auto">
                                {!isRecording ? (
                                    <button
                                        onClick={startRecording}
                                        className="btn-primary flex-1 sm:flex-none flex items-center justify-center space-x-3 min-w-[200px]"
                                    >
                                        <div className="w-3 h-3 bg-white rounded-full"></div>
                                        <span>START REACTION</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={stopRecording}
                                        className="btn-secondary flex-1 sm:flex-none flex items-center justify-center space-x-3 min-w-[200px] border-red-500/50 text-red-400"
                                    >
                                        <div className="w-3 h-3 bg-red-500"></div>
                                        <span>SAVE LOG</span>
                                    </button>
                                )}

                                <button
                                    onClick={captureReaction}
                                    disabled={!isRecording}
                                    className="btn-secondary flex-1 sm:flex-none px-6 py-3 uppercase tracking-tighter"
                                >
                                    🚩 FLAG MOMENT
                                </button>
                            </div>

                            <div className="flex items-center space-x-4">
                                <div className={`flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest ${isConnected ? 'text-safety-green' : 'text-slate-500'}`}>
                                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-safety-green animate-pulse' : 'bg-slate-600'}`}></div>
                                    <span>{isConnected ? `${personality} IS REACTING` : 'AI CONNECTED'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Timeline */}
                    {reactions.length > 0 && (
                        <div className="bg-white/5 border border-white/5 p-6 rounded-[2rem] max-h-40 overflow-y-auto scrollbar-hide">
                            <h4 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4 text-center">
                                Captured Moments ({reactions.length})
                            </h4>
                            <div className="space-y-2">
                                {reactions.map((r, i) => (
                                    <div key={i} className="glass-card p-4 rounded-2xl flex items-center justify-between hover:border-orange-500/30 transition-all">
                                        <span className="text-xs text-slate-300 font-medium">{r.text}</span>
                                        <span className="text-[10px] text-slate-500 font-black">#{reactions.length - i}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-12 glass-panel rounded-[3rem] border-white/5 shadow-2xl">
                    <div className="w-24 h-24 bg-orange-600/10 rounded-full flex items-center justify-center border border-orange-500/20 mb-8">
                        <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-3">YouTube Reaction System</h3>
                    <p className="text-slate-400 max-w-sm mx-auto leading-relaxed text-sm font-medium">
                        Paste a video URL above to bring your AI companion into the viewing experience.
                        Record your reaction with AI commentary in real-time.
                    </p>
                    <div className="mt-10 grid grid-cols-2 gap-4">
                        <div className="text-left bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="text-[9px] font-black text-orange-500 uppercase tracking-widest mb-1">Feature</div>
                            <div className="text-xs text-slate-300 font-bold">Split-Screen Cam</div>
                        </div>
                        <div className="text-left bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="text-[9px] font-black text-orange-500 uppercase tracking-widest mb-1">Feature</div>
                            <div className="text-xs text-slate-300 font-bold">AI Commentary</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default YouTubeReactionMode;
