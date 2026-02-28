import React, { useState } from 'react';
import { 
  X, Volume2, Subtitles, Settings, Cpu, Languages, Palette, 
  Check, ChevronRight, Sliders, Monitor, Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useMedia } from './MediaProvider';
import { cn } from '../lib/utils';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SettingsTab = 'general' | 'audio' | 'subtitles' | 'decoder' | 'language' | 'theme';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, setSettings } = useMedia();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'audio', label: 'Audio', icon: <Volume2 size={18} /> },
    { id: 'subtitles', label: 'Subtitles', icon: <Subtitles size={18} /> },
    { id: 'decoder', label: 'Decoder', icon: <Cpu size={18} /> },
    { id: 'language', label: 'Language', icon: <Languages size={18} /> },
    { id: 'theme', label: 'Theme', icon: <Palette size={18} /> },
  ];

  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings({ ...settings, ...updates });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                <Monitor className="text-emerald-400" size={20} />
                <div>
                  <p className="text-sm font-medium">Auto-play Next</p>
                  <p className="text-[10px] text-white/40">Automatically play the next file in queue</p>
                </div>
              </div>
              <button className="w-10 h-5 bg-emerald-500 rounded-full relative">
                <div className="absolute right-1 top-1 w-3 h-3 bg-black rounded-full" />
              </button>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                <Shield className="text-emerald-400" size={20} />
                <div>
                  <p className="text-sm font-medium">Privacy Mode</p>
                  <p className="text-[10px] text-white/40">Hide playback history from library</p>
                </div>
              </div>
              <button className="w-10 h-5 bg-white/10 rounded-full relative">
                <div className="absolute left-1 top-1 w-3 h-3 bg-white/40 rounded-full" />
              </button>
            </div>
          </div>
        );
      case 'audio':
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Audio Boost</label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={settings.audio.boost}
                  onChange={(e) => updateSettings({ audio: { ...settings.audio, boost: parseInt(e.target.value) } })}
                  className="flex-1 h-1 bg-white/10 rounded-full appearance-none accent-emerald-500"
                />
                <span className="text-xs font-mono text-emerald-400">+{settings.audio.boost}%</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div>
                <p className="text-sm font-medium">Volume Normalization</p>
                <p className="text-[10px] text-white/40">Keep volume consistent across tracks</p>
              </div>
              <button 
                onClick={() => updateSettings({ audio: { ...settings.audio, normalization: !settings.audio.normalization } })}
                className={cn(
                  "w-10 h-5 rounded-full relative transition-colors",
                  settings.audio.normalization ? "bg-emerald-500" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 rounded-full transition-all",
                  settings.audio.normalization ? "right-1 bg-black" : "left-1 bg-white/40"
                )} />
              </button>
            </div>
          </div>
        );
      case 'subtitles':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <p className="text-sm font-medium">Enable Subtitles</p>
              <button 
                onClick={() => updateSettings({ subtitles: { ...settings.subtitles, enabled: !settings.subtitles.enabled } })}
                className={cn(
                  "w-10 h-5 rounded-full relative transition-colors",
                  settings.subtitles.enabled ? "bg-emerald-500" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 rounded-full transition-all",
                  settings.subtitles.enabled ? "right-1 bg-black" : "left-1 bg-white/40"
                )} />
              </button>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Font Size</label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  min="12" max="32" 
                  value={settings.subtitles.fontSize}
                  onChange={(e) => updateSettings({ subtitles: { ...settings.subtitles, fontSize: parseInt(e.target.value) } })}
                  className="flex-1 h-1 bg-white/10 rounded-full appearance-none accent-emerald-500"
                />
                <span className="text-xs font-mono">{settings.subtitles.fontSize}px</span>
              </div>
            </div>
          </div>
        );
      case 'decoder':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div>
                <p className="text-sm font-medium">Hardware Acceleration</p>
                <p className="text-[10px] text-white/40">Use GPU for video decoding</p>
              </div>
              <button 
                onClick={() => updateSettings({ decoder: { ...settings.decoder, hardwareAcceleration: !settings.decoder.hardwareAcceleration } })}
                className={cn(
                  "w-10 h-5 rounded-full relative transition-colors",
                  settings.decoder.hardwareAcceleration ? "bg-emerald-500" : "bg-white/10"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 rounded-full transition-all",
                  settings.decoder.hardwareAcceleration ? "right-1 bg-black" : "left-1 bg-white/40"
                )} />
              </button>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest text-white/40">Buffer Size</label>
              <div className="grid grid-cols-3 gap-2">
                {['small', 'medium', 'large'].map((size) => (
                  <button
                    key={size}
                    onClick={() => updateSettings({ decoder: { ...settings.decoder, bufferSize: size as any } })}
                    className={cn(
                      "py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold border transition-all",
                      settings.decoder.bufferSize === size 
                        ? "bg-emerald-500 border-emerald-500 text-black" 
                        : "bg-white/5 border-white/5 text-white/40 hover:border-white/10"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 'language':
        return (
          <div className="grid grid-cols-1 gap-2">
            {[
              { id: 'en', label: 'English' },
              { id: 'es', label: 'Español' },
              { id: 'fr', label: 'Français' },
              { id: 'de', label: 'Deutsch' },
              { id: 'hi', label: 'हिन्दी' },
            ].map((lang) => (
              <button
                key={lang.id}
                onClick={() => updateSettings({ language: lang.id as any })}
                className={cn(
                  "flex items-center justify-between p-4 rounded-2xl border transition-all",
                  settings.language === lang.id 
                    ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
                    : "bg-white/5 border-white/5 text-white/60 hover:bg-white/10"
                )}
              >
                <span className="text-sm font-medium">{lang.label}</span>
                {settings.language === lang.id && <Check size={16} />}
              </button>
            ))}
          </div>
        );
      case 'theme':
        return (
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'midnight', label: 'Midnight', color: 'bg-[#050505]' },
              { id: 'dark', label: 'Classic Dark', color: 'bg-[#121212]' },
              { id: 'emerald', label: 'Emerald City', color: 'bg-[#064e3b]' },
              { id: 'ocean', label: 'Deep Ocean', color: 'bg-[#0c4a6e]' },
            ].map((theme) => (
              <button
                key={theme.id}
                onClick={() => updateSettings({ theme: theme.id as any })}
                className={cn(
                  "flex flex-col gap-3 p-4 rounded-2xl border transition-all group",
                  settings.theme === theme.id 
                    ? "border-emerald-500 bg-emerald-500/10" 
                    : "border-white/5 bg-white/5 hover:border-white/20"
                )}
              >
                <div className={cn("w-full h-12 rounded-lg shadow-inner", theme.color)} />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest font-bold">{theme.label}</span>
                  {settings.theme === theme.id && <Check size={12} className="text-emerald-500" />}
                </div>
              </button>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl h-[600px] glass-dark rounded-[40px] border border-white/10 shadow-2xl flex overflow-hidden"
          >
            {/* Sidebar */}
            <div className="w-64 border-r border-white/10 p-8 flex flex-col gap-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-black">
                  <Settings size={20} />
                </div>
                <div>
                  <h2 className="font-serif italic text-xl">Settings</h2>
                  <p className="text-[10px] text-white/20 uppercase tracking-widest">SonicView Elite</p>
                </div>
              </div>

              <nav className="flex flex-col gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as SettingsTab)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group",
                      activeTab === tab.id 
                        ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20" 
                        : "text-white/40 hover:text-white hover:bg-white/5"
                    )}
                  >
                    {tab.icon}
                    <span className="text-sm font-medium">{tab.label}</span>
                    {activeTab === tab.id && <ChevronRight size={14} className="ml-auto" />}
                  </button>
                ))}
              </nav>

              <div className="mt-auto p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-[8px] uppercase tracking-[0.2em] text-white/20 mb-1">Version</p>
                <p className="text-xs font-mono text-white/60">V6.2.0-PRO BUILD 442</p>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col">
              <div className="p-8 flex items-center justify-between border-b border-white/10">
                <div>
                  <h3 className="text-2xl font-serif italic capitalize">{activeTab} Settings</h3>
                  <p className="text-xs text-white/40">Configure your professional media experience</p>
                </div>
                <button 
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {renderTabContent()}
                </motion.div>
              </div>

              <div className="p-8 border-t border-white/10 bg-black/20 flex items-center justify-between">
                <p className="text-[10px] text-white/20 uppercase tracking-widest">Changes are saved automatically</p>
                <button 
                  onClick={onClose}
                  className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all"
                >
                  Close Panel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
