
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { geminiService } from '../services/geminiService';
import { Moment } from '../types';

interface CameraViewProps {
  onCapture: (moment: Moment) => void;
  isAutoPilot: boolean;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isAutoPilot }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(1);
  const [lastAnalysis, setLastAnalysis] = useState<string>("");

  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment', zoom: true } as any,
          audio: false 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraActive(true);
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    }
    setupCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  useEffect(() => {
    if (!isAutoPilot || !isCameraActive) return;

    const interval = setInterval(async () => {
      if (isAnalyzing) return;
      
      const frame = captureFrame();
      if (!frame) return;

      setIsAnalyzing(true);
      try {
        const result = await geminiService.analyzeScene(frame);
        setLastAnalysis(result.reason);
        
        if (result.suggestedZoom !== currentZoom) {
          setCurrentZoom(result.suggestedZoom);
        }

        if (result.isMomentWorthy && result.score > 70) {
          onCapture({
            id: Math.random().toString(36).substr(2, 9),
            timestamp: Date.now(),
            imageUrl: frame,
            description: result.reason,
            score: result.score,
            tags: result.tags,
            deviceId: 'Local-Phone'
          });
        }
      } catch (err) {
        console.error("Auto-pilot analysis error:", err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 5000); // Analyze every 5 seconds

    return () => clearInterval(interval);
  }, [isAutoPilot, isCameraActive, isAnalyzing, captureFrame, onCapture, currentZoom]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="w-full h-full object-cover transition-transform duration-1000"
        style={{ transform: `scale(${currentZoom})` }}
      />
      
      {/* Canvas for processing frames */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Overlays */}
      <div className="absolute inset-0 camera-overlay pointer-events-none" />
      
      {/* UI Controls */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <div className={`px-4 py-2 rounded-full flex items-center gap-2 glass-panel ${isAutoPilot ? 'border-purple-500 text-purple-400' : 'text-gray-400'}`}>
            <div className={`w-2 h-2 rounded-full ${isAutoPilot ? 'bg-purple-500 animate-pulse' : 'bg-gray-600'}`} />
            <span className="text-xs font-bold uppercase tracking-widest">
              {isAutoPilot ? 'AI Auto-Pilot Active' : 'Manual Mode'}
            </span>
          </div>
          {isAutoPilot && lastAnalysis && (
            <div className="max-w-xs glass-panel px-4 py-2 rounded-lg text-[10px] text-white/70 italic">
              AI: {lastAnalysis}
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <button className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/10 transition-colors">
            <i className="fa-solid fa-gear"></i>
          </button>
        </div>
      </div>

      {/* Zoom Indicator */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-4">
        <div className="h-48 w-1 bg-white/20 rounded-full relative overflow-hidden">
          <div 
            className="absolute bottom-0 left-0 right-0 bg-purple-500 transition-all duration-500" 
            style={{ height: `${((currentZoom - 1) / 2) * 100}%` }}
          />
        </div>
        <span className="text-xs font-mono">{currentZoom.toFixed(1)}x</span>
      </div>

      {/* Capture Button (for manual) */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center items-center gap-8">
        <div className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white/50">
          <i className="fa-solid fa-video"></i>
        </div>
        <button 
          onClick={() => {
            const frame = captureFrame();
            if (frame) onCapture({
              id: Date.now().toString(),
              timestamp: Date.now(),
              imageUrl: frame,
              description: 'Manual snapshot',
              score: 100,
              tags: ['Manual'],
              deviceId: 'Local-Phone'
            });
          }}
          className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center p-1 group active:scale-95 transition-transform"
        >
          <div className="w-full h-full rounded-full bg-white group-hover:bg-purple-100 transition-colors" />
        </button>
        <div className="w-12 h-12 rounded-full glass-panel flex items-center justify-center text-white/50">
          <i className="fa-solid fa-images"></i>
        </div>
      </div>
    </div>
  );
};

export default CameraView;
