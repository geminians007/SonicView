import React, { useEffect, useState, useRef } from 'react';
import { useMedia } from './MediaProvider';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { ZoomIn, ZoomOut, RotateCcw, Sun, Volume2, Play } from 'lucide-react';

export const VideoDisplay: React.FC = () => {
  const { 
    currentFile, videoRef, setIsPlaying, setDuration, 
    setCurrentTime, isMinimized, brightness, setBrightness,
    volume, setVolume, resumeAudio
  } = useMedia();
  
  const [scale, setScale] = useState(1);
  const [isZooming, setIsZooming] = useState(false);
  const [gestureFeedback, setGestureFeedback] = useState<{ type: 'brightness' | 'volume', value: number } | null>(null);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  
  const initialDistanceRef = useRef<number | null>(null);
  const initialScaleRef = useRef<number>(1);
  const touchStartRef = useRef<{ x: number, y: number, volume: number, brightness: number } | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      setIsPlaying(true);
      setPlaybackError(null);
    };
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => setDuration(video.duration);
    const handleError = (e: any) => {
      console.error("Video Error:", video.error);
      setPlaybackError(video.error?.message || "Failed to load media");
      setIsPlaying(false);
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
    };
  }, [videoRef, setIsPlaying, setDuration, setCurrentTime]);

  const getDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      initialDistanceRef.current = getDistance(e.touches);
      initialScaleRef.current = scale;
      setIsZooming(true);
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        volume: volume,
        brightness: brightness
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialDistanceRef.current !== null) {
      const currentDistance = getDistance(e.touches);
      const newScale = initialScaleRef.current * (currentDistance / initialDistanceRef.current);
      setScale(Math.min(Math.max(newScale, 1), 5));
    } else if (e.touches.length === 1 && touchStartRef.current) {
      const touch = e.touches[0];
      const deltaY = touchStartRef.current.y - touch.clientY;
      const containerWidth = e.currentTarget.clientWidth;
      const isLeftSide = touchStartRef.current.x < containerWidth / 2;
      
      // Sensitivity factor
      const sensitivity = 0.005;
      const change = deltaY * sensitivity;

      if (isLeftSide) {
        const newBrightness = Math.min(Math.max(touchStartRef.current.brightness + change, 0.2), 2);
        setBrightness(newBrightness);
        showFeedback('brightness', newBrightness);
      } else {
        resumeAudio();
        const newVolume = Math.min(Math.max(touchStartRef.current.volume + change, 0), 1);
        setVolume(newVolume);
        showFeedback('volume', newVolume);
      }
    }
  };

  const showFeedback = (type: 'brightness' | 'volume', value: number) => {
    setGestureFeedback({ type, value });
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    feedbackTimeoutRef.current = setTimeout(() => {
      setGestureFeedback(null);
    }, 1000);
  };

  const handleTouchEnd = () => {
    initialDistanceRef.current = null;
    touchStartRef.current = null;
    setIsZooming(false);
  };

  const resetZoom = () => setScale(1);

  return (
    <div 
      className={cn(
        "relative w-full h-full flex items-center justify-center bg-black overflow-hidden transition-all duration-500 touch-none",
        isMinimized ? "rounded-2xl shadow-2xl" : ""
      )}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {currentFile ? (
        <>
          <motion.video
            ref={videoRef}
            src={currentFile.url}
            animate={{ scale }}
            style={{ filter: `brightness(${brightness})` }}
            transition={isZooming ? { type: 'just' } : { type: 'spring', stiffness: 300, damping: 30 }}
            className={cn(
              "max-w-full max-h-full object-contain origin-center",
              currentFile.type === 'audio' ? "hidden" : "block"
            )}
            playsInline
            crossOrigin="anonymous"
            onCanPlay={(e) => (e.currentTarget.volume = 1)}
          />
          
          {/* Audio-only View */}
          {currentFile.type === 'audio' && (
            <div className="flex flex-col items-center gap-8 p-12 text-center">
              <motion.div 
                animate={{ 
                  scale: isPlaying ? [1, 1.05, 1] : 1,
                  rotate: isPlaying ? [0, 5, -5, 0] : 0
                }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="w-48 h-48 rounded-[40px] bg-emerald-500 flex items-center justify-center text-black shadow-[0_0_50px_rgba(16,185,129,0.2)]"
              >
                <Sun size={64} className="animate-pulse" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-serif italic mb-2">{currentFile.name}</h2>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/20">High Fidelity Audio Stream</p>
              </div>
            </div>
          )}

          {/* Error Overlay */}
          {playbackError && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-8 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto text-red-500">
                  <RotateCcw size={32} />
                </div>
                <h3 className="text-xl font-serif italic">Playback Error</h3>
                <p className="text-sm text-white/40 max-w-xs mx-auto">{playbackError}</p>
                <button 
                  onClick={() => {
                    setPlaybackError(null);
                    videoRef.current?.load();
                  }}
                  className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                >
                  Retry Loading
                </button>
              </div>
            </div>
          )}

          {/* Autoplay Blocked / Tap to Play Overlay */}
          {!isPlaying && !playbackError && (
            <div 
              onClick={() => {
                resumeAudio();
                setIsPlaying(true);
              }}
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/20 cursor-pointer group"
            >
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center text-black shadow-[0_0_40px_rgba(16,185,129,0.4)] group-hover:scale-110 transition-transform"
              >
                <Play size={32} fill="currentColor" className="ml-1" />
              </motion.div>
            </div>
          )}
        </>
      ) : (
        <div className="text-white/20 flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-full border-2 border-dashed border-white/10 flex items-center justify-center">
            <span className="text-4xl">🎬</span>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest">No Media Selected</p>
        </div>
      )}

      {/* Gesture Feedback Overlay */}
      <AnimatePresence>
        {gestureFeedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          >
            <div className="glass-dark px-6 py-4 rounded-3xl flex flex-col items-center gap-3 min-w-[120px]">
              {gestureFeedback.type === 'brightness' ? (
                <Sun className="text-emerald-400" size={32} />
              ) : (
                <Volume2 className="text-emerald-400" size={32} />
              )}
              <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500"
                  initial={false}
                  animate={{ 
                    width: `${gestureFeedback.type === 'brightness' 
                      ? ((gestureFeedback.value - 0.2) / 1.8) * 100 
                      : gestureFeedback.value * 100}%` 
                  }}
                />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                {gestureFeedback.type}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Zoom Indicator */}
      {scale > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 glass px-4 py-2 rounded-full z-20">
          <span className="text-[10px] font-mono text-emerald-400 font-bold">{scale.toFixed(1)}x Zoom</span>
          <button 
            onClick={resetZoom}
            className="p-1 hover:text-emerald-400 transition-colors text-white/60"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      )}

      {/* 4K / HD Badge */}
      {currentFile && (
        <div className="absolute top-4 right-4 flex gap-2 z-20">
          <span className="px-2 py-1 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold rounded uppercase tracking-tighter">
            4K Ultra HD
          </span>
          <span className="px-2 py-1 bg-white/10 border border-white/20 text-white/60 text-[10px] font-bold rounded uppercase tracking-tighter">
            Hi-Res Audio
          </span>
        </div>
      )}
    </div>
  );
};
