import React, { useRef, useState } from 'react';
import { MediaProvider, useMedia } from './components/MediaProvider';
import { VideoDisplay } from './components/VideoDisplay';
import { Controls } from './components/Controls';
import { Equalizer } from './components/Equalizer';
import { FileUploader } from './components/FileUploader';
import { Playlist } from './components/Playlist';
import { PlaylistManager } from './components/PlaylistManager';
import { RadioPlayer } from './components/RadioPlayer';
import { Visualizer } from './components/Visualizer';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Music, Video, Radio, ListMusic, Settings2 } from 'lucide-react';
import { MediaFile } from './types';

const AppContent: React.FC = () => {
  const { isMinimized, currentFile, addToQueue, settings } = useMedia();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sidebarTab, setSidebarTab] = useState<'library' | 'radio'>('library');

  const handleMobileFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    (Array.from(files) as File[]).forEach(file => {
      const url = URL.createObjectURL(file);
      const mediaFile: MediaFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type.startsWith('video/') ? 'video' : 'audio',
        url: url,
        size: file.size,
      };
      addToQueue(mediaFile);
    });
  };

  const themeColors = {
    midnight: 'bg-[#050505]',
    dark: 'bg-[#121212]',
    emerald: 'bg-[#064e3b]',
    ocean: 'bg-[#0c4a6e]',
  };

  return (
    <div className={cn(
      "relative min-h-screen w-full flex flex-col text-white overflow-hidden transition-colors duration-700",
      themeColors[settings.theme]
    )}>
      {/* Immersive Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[120px] glow-bg" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px] glow-bg" style={{ animationDelay: '-4s' }} />
      </div>

      {/* Header */}
      <header className="relative z-20 p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-black font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)]">S</div>
          <h1 className="font-serif italic text-xl tracking-tight">SonicView <span className="text-white/40 not-italic font-sans text-xs uppercase tracking-widest ml-2">Elite</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Mobile Select Media Button */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex md:hidden items-center gap-2 px-4 py-2 bg-emerald-500 text-black rounded-full text-[10px] font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 transition-all"
          >
            <Plus size={14} />
            Select Media
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            multiple 
            accept="video/*,audio/*"
            onChange={handleMobileFileSelect}
          />

          <div className="hidden md:flex items-center gap-6">
            <nav className="flex items-center gap-8">
              <a href="#" className="text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors">Library</a>
              <a href="#" className="text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors">Discover</a>
              <a href="#" className="text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors">Settings</a>
            </nav>
            <div className="w-8 h-8 rounded-full bg-white/10 border border-white/10" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col md:flex-row gap-6 p-6 overflow-hidden">
        {/* Left Column: Player & Controls */}
        <div className={cn(
          "flex-1 flex flex-col gap-6 transition-all duration-500",
          isMinimized ? "max-w-md mx-auto" : "w-full"
        )}>
          <div className={cn(
            "relative flex-1 rounded-3xl overflow-hidden glass",
            isMinimized ? "aspect-video" : ""
          )}>
            <VideoDisplay />
            
            {/* Audio Visualizer Overlay (only for audio or when playing) */}
            {currentFile && (
              <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                <Visualizer />
              </div>
            )}
          </div>
          
          <Controls />
        </div>

        {/* Right Column: Sidebar (Equalizer, Playlist, Uploader) */}
        <AnimatePresence>
          {!isMinimized && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full md:w-80 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar"
            >
              {/* Sidebar Tabs */}
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5">
                <button 
                  onClick={() => setSidebarTab('library')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                    sidebarTab === 'library' ? "bg-emerald-500 text-black shadow-lg" : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                >
                  <ListMusic size={14} />
                  Library
                </button>
                <button 
                  onClick={() => setSidebarTab('radio')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                    sidebarTab === 'radio' ? "bg-emerald-500 text-black shadow-lg" : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Radio size={14} />
                  Radio
                </button>
              </div>

              {sidebarTab === 'library' ? (
                <>
                  <PlaylistManager />
                  <Playlist />
                  <Equalizer />
                  <FileUploader />
                </>
              ) : (
                <>
                  <RadioPlayer />
                  <Equalizer />
                </>
              )}
              
              <div className="glass p-6 rounded-2xl">
                <h4 className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-4">System Status</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/60">Engine</span>
                    <span className="text-[10px] text-emerald-400">V6.2.0-PRO</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/60">Audio Buffer</span>
                    <span className="text-[10px] text-white/40">Optimized</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-white/60">Video Decoder</span>
                    <span className="text-[10px] text-white/40">Hardware Accel</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Status Bar */}
      <footer className="relative z-10 px-6 py-3 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Lat: 0.02ms</span>
          <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">FPS: 60.0</span>
        </div>
        <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">
          © 2026 SonicView Elite • Professional Media Suite
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <MediaProvider>
      <AppContent />
    </MediaProvider>
  );
}
