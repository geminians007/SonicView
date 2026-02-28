import React, { useState } from 'react';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, 
  Maximize, Minimize2, Share2, Settings2, ListMusic,
  FastForward, Rewind, Expand, Shrink
} from 'lucide-react';
import { useMedia } from './MediaProvider';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { ShareModal } from './ShareModal';
import { SettingsModal } from './SettingsModal';

export const Controls: React.FC = () => {
  const { 
    isPlaying, setIsPlaying, volume, setVolume, 
    currentTime, duration, videoRef, isMinimized, setIsMinimized,
    currentFile, resumeAudio, audioContextRef
  } = useMedia();

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const togglePlay = async () => {
    if (!videoRef.current) return;
    
    // Initialize and resume audio context on first user interaction
    await resumeAudio();

    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
  };

  const toggleFullScreen = () => {
    if (!videoRef.current) return;
    
    const container = videoRef.current.parentElement;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullScreen(true);
    } else {
      document.exitFullscreen();
      setIsFullScreen(false);
    }
  };

  // Listen for fullscreen changes (e.g. if user presses Esc)
  React.useEffect(() => {
    const handleFsChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) videoRef.current.currentTime = time;
  };

  const skip = (amount: number) => {
    if (videoRef.current) videoRef.current.currentTime += amount;
  };

  const handleShare = async () => {
    if (!currentFile) return;
    
    // Try native sharing first, fallback to modal
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Sharing ${currentFile.name}`,
          text: `Check out this media on SonicView Elite!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
        setIsShareModalOpen(true);
      }
    } else {
      setIsShareModalOpen(true);
    }
  };

  return (
    <div className="glass-dark p-6 rounded-t-3xl border-t border-white/10">
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        fileName={currentFile?.name || 'Media'} 
      />
      <SettingsModal 
        isOpen={isSettingsModalOpen} 
        onClose={() => setIsSettingsModalOpen(false)} 
      />
      {/* Progress Bar */}
      <div className="flex items-center gap-4 mb-6">
        <span className="font-mono text-[10px] text-white/40 w-10">{formatTime(currentTime)}</span>
        <input 
          type="range" 
          min="0" 
          max={duration || 0} 
          value={currentTime} 
          onChange={handleSeek}
          className="flex-1 h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
        />
        <span className="font-mono text-[10px] text-white/40 w-10">{formatTime(duration)}</span>
      </div>

      <div className="flex items-center justify-between">
        {/* Left: Volume & Secondary Actions */}
        <div className="flex items-center gap-4 w-1/3">
          <div className="flex items-center gap-2 group">
            <button 
              onClick={() => {
                resumeAudio();
                setVolume(volume === 0 ? 0.8 : 0);
              }} 
              className="text-white/60 hover:text-white transition-colors"
            >
              {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume} 
              onChange={(e) => {
                resumeAudio();
                setVolume(parseFloat(e.target.value));
              }}
              className="w-20 h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white/40 group-hover:accent-emerald-500 transition-all"
            />
          </div>
          <button onClick={handleShare} className="text-white/40 hover:text-white transition-colors">
            <Share2 size={18} />
          </button>
        </div>

        {/* Center: Playback Controls */}
        <div className="flex items-center gap-8">
          <button onClick={() => skip(-10)} className="text-white/40 hover:text-white transition-colors">
            <Rewind size={24} />
          </button>
          
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-black shadow-[0_0_30px_rgba(16,185,129,0.3)]"
          >
            {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </motion.button>

          <button onClick={() => skip(10)} className="text-white/40 hover:text-white transition-colors">
            <FastForward size={24} />
          </button>
        </div>

        {/* Right: View Options */}
        <div className="flex items-center justify-end gap-4 w-1/3">
          <button 
            onClick={toggleFullScreen}
            className="text-white/40 hover:text-white transition-colors"
            title="Full Screen"
          >
            {isFullScreen ? <Shrink size={18} /> : <Expand size={18} />}
          </button>
          <button 
            onClick={() => setIsMinimized(!isMinimized)} 
            className={cn("text-white/40 hover:text-white transition-colors", isMinimized && "text-emerald-500")}
          >
            {isMinimized ? <Maximize size={18} /> : <Minimize2 size={18} />}
          </button>
          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="text-white/40 hover:text-white transition-colors"
          >
            <Settings2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
