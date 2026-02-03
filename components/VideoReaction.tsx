import React, { useState, useRef, useEffect } from 'react';

interface VideoReactionProps {
  isConnected: boolean;
  personality: string;
  onReactionCapture: (timestamp: number, reaction: string) => void;
}

const VideoReaction: React.FC<VideoReactionProps> = ({ 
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

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYouTubeVideoId(videoUrl);

  const startRecording = async () => {
    try {
      // Get user camera feed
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
        
        // Download the reaction video
        const a = document.createElement('a');
        a.href = url;
        a.download = `reaction-${personality}-${Date.now()}.webm`;
        a.click();
        
        // Stop camera stream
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
      alert("Could not access camera. Please allow camera permissions.");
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
    const reactionText = `${personality} reaction at ${new Date(timestamp).toLocaleTimeString()}`;
    const newReaction = { time: timestamp, text: reactionText };
    setReactions(prev => [...prev, newReaction]);
    onReactionCapture(timestamp, reactionText);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* YouTube URL Input */}
      <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 block">
          YouTube Video URL
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500"
          />
          <button
            onClick={() => setIsVideoPlaying(true)}
            disabled={!videoId}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition ${
              videoId 
                ? 'bg-orange-600 hover:bg-orange-700 text-white' 
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            LOAD
          </button>
        </div>
      </div>

      {/* Video Player & Camera Grid */}
      {isVideoPlaying && videoId && (
        <div className="flex-1 grid grid-cols-2 gap-4">
          {/* YouTube Video */}
          <div className="relative bg-black rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
            <iframe
              ref={videoRef}
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <div className="absolute top-4 left-4 bg-red-600/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
              YOUTUBE
            </div>
          </div>

          {/* User Camera Feed */}
          <div className="relative bg-black rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
            {cameraActive && streamRef.current && (
              <video
                autoPlay
                muted
                playsInline
                ref={(video) => {
                  if (video && streamRef.current) {
                    video.srcObject = streamRef.current;
                  }
                }}
                className="w-full h-full object-cover"
              />
            )}
            {!streamRef.current && (
              <div className="w-full h-full flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm">Camera Off</p>
                </div>
              </div>
            )}
            <div className={`absolute top-4 left-4 ${isRecording ? 'bg-red-600/90 animate-pulse' : 'bg-slate-800/90'} text-white text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center space-x-2`}>
              {isRecording && <div className="w-2 h-2 bg-white rounded-full"></div>}
              <span>{isRecording ? 'RECORDING' : 'YOUR CAMERA'}</span>
            </div>
            
            {/* Camera Controls */}
            <div className="absolute bottom-4 right-4 flex space-x-2">
              <button
                onClick={() => setCameraActive(!cameraActive)}
                className="p-2 bg-slate-900/80 hover:bg-slate-800 rounded-full border border-slate-700 transition"
              >
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
      )}

      {/* Recording Controls */}
      {isVideoPlaying && videoId && (
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={!isConnected}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-2 ${
                    isConnected
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                  <span>START REACTION</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="px-6 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-white transition flex items-center space-x-2"
                >
                  <div className="w-3 h-3 bg-white"></div>
                  <span>STOP & SAVE</span>
                </button>
              )}

              <button
                onClick={captureReaction}
                disabled={!isRecording}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition ${
                  isRecording
                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                📍 FLAG MOMENT
              </button>
            </div>

            {isConnected ? (
              <div className="flex items-center space-x-2 text-green-400 text-xs font-bold">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>{personality} IS WATCHING</span>
              </div>
            ) : (
              <div className="text-slate-500 text-xs font-bold">
                Connect AI to start reactions
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reaction Timeline */}
      {reactions.length > 0 && (
        <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700 max-h-48 overflow-y-auto">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">
            Flagged Reactions ({reactions.length})
          </h4>
          <div className="space-y-2">
            {reactions.map((reaction, idx) => (
              <div
                key={idx}
                className="bg-slate-800/60 p-3 rounded-xl border border-slate-700 hover:border-orange-500/50 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">{reaction.text}</span>
                  <span className="text-[10px] text-slate-500">#{idx + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      {!isVideoPlaying && (
        <div className="bg-blue-900/20 border border-blue-500/30 rounded-2xl p-6 text-center">
          <svg className="w-12 h-12 mx-auto mb-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-bold text-slate-200 mb-2">YouTube Reaction Mode</h3>
          <p className="text-sm text-slate-400 mb-4">
            Paste a YouTube URL above to watch videos with your AI companion and record live reactions!
          </p>
          <div className="text-xs text-slate-500 space-y-1">
            <p>✓ AI companion watches with you in real-time</p>
            <p>✓ Record your camera feed alongside the video</p>
            <p>✓ Flag funny/interesting moments as they happen</p>
            <p>✓ Export reaction videos with AI commentary</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoReaction;
