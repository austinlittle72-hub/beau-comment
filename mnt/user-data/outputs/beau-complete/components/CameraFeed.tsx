
import React, { useEffect, useRef } from 'react';

interface CameraFeedProps {
  facingMode: 'user' | 'environment';
  active: boolean;
  label: string;
  onStreamReady?: (stream: MediaStream | null) => void;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ facingMode, active, label, onStreamReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      if (active) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: facingMode,
              width: { ideal: 1280 },
              height: { ideal: 720 }
            }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          if (onStreamReady) {
            onStreamReady(stream);
          }
        } catch (err) {
          console.error(`Failed to start camera (${facingMode}):`, err);
        }
      } else {
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        if (onStreamReady) {
          onStreamReady(null);
        }
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [active, facingMode, onStreamReady]);

  return (
    <div className="w-full h-full bg-slate-900 flex items-center justify-center relative group">
      {!active ? (
        <div className="text-slate-600 flex flex-col items-center">
          <svg className="w-12 h-12 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-widest">{label} INACTIVE</span>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 border-2 border-slate-700/30 group-hover:border-orange-500/30 transition pointer-events-none"></div>
        </>
      )}
    </div>
  );
};

export default CameraFeed;
