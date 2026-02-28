import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { MediaFile, EqualizerSettings, Playlist, AppSettings } from '../types';

interface MediaContextType {
  queue: MediaFile[];
  userPlaylists: Playlist[];
  activePlaylistId: string | null;
  currentFile: MediaFile | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  brightness: number;
  isMinimized: boolean;
  eqSettings: EqualizerSettings;
  settings: AppSettings;
  
  setQueue: (files: MediaFile[]) => void;
  addToQueue: (file: MediaFile) => void;
  createPlaylist: (name: string) => void;
  deletePlaylist: (id: string) => void;
  addFileToPlaylist: (playlistId: string, file: MediaFile) => void;
  removeFileFromPlaylist: (playlistId: string, fileId: string) => void;
  loadPlaylistToQueue: (id: string) => void;
  setCurrentFile: (file: MediaFile | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (volume: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setBrightness: (brightness: number) => void;
  setIsMinimized: (minimized: boolean) => void;
  setEqSettings: (settings: EqualizerSettings) => void;
  setSettings: (settings: AppSettings) => void;
  
  videoRef: React.RefObject<HTMLVideoElement | null>;
  audioContextRef: React.RefObject<AudioContext | null>;
  gainNodeRef: React.RefObject<GainNode | null>;
  eqNodesRef: React.RefObject<BiquadFilterNode[]>;
  initAudio: () => void;
  resumeAudio: () => Promise<void>;
}

const MediaContext = createContext<MediaContextType | undefined>(undefined);

export const MediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<MediaFile[]>([]);
  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>([]);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<MediaFile | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [brightness, setBrightness] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const [eqSettings, setEqSettings] = useState<EqualizerSettings>({
    enabled: true,
    bands: [0, 0, 0, 0, 0]
  });
  const [settings, setSettings] = useState<AppSettings>({
    language: 'en',
    theme: 'midnight',
    audio: { boost: 0, normalization: false },
    subtitles: { enabled: false, fontSize: 16, color: '#ffffff' },
    decoder: { hardwareAcceleration: true, bufferSize: 'medium' }
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const eqNodesRef = useRef<BiquadFilterNode[]>([]);

  const initAudio = () => {
    if (!videoRef.current || audioContextRef.current) return;

    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
    const ctx = new AudioContextClass();
    audioContextRef.current = ctx;
    
    sourceNodeRef.current = ctx.createMediaElementSource(videoRef.current);
    gainNodeRef.current = ctx.createGain();
    
    // Create EQ Bands
    const bands = [60, 230, 910, 3600, 14000];
    const filters = bands.map((freq, i) => {
      const filter = ctx.createBiquadFilter();
      filter.type = i === 0 ? 'lowshelf' : i === bands.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1;
      filter.gain.value = 0;
      return filter;
    });
    eqNodesRef.current = filters;

    // Connect nodes: source -> filters -> gain -> destination
    let lastNode: AudioNode = sourceNodeRef.current;
    filters.forEach(filter => {
      lastNode.connect(filter);
      lastNode = filter;
    });
    lastNode.connect(gainNodeRef.current);
    gainNodeRef.current.connect(ctx.destination);
  };

  const resumeAudio = async () => {
    initAudio();
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }
  };

  // Update Gain (Volume)
  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  // Update EQ
  useEffect(() => {
    eqNodesRef.current.forEach((node, i) => {
      node.gain.value = eqSettings.enabled ? eqSettings.bands[i] : 0;
    });
  }, [eqSettings]);

  const addToQueue = (file: MediaFile) => {
    setQueue(prev => [...prev, file]);
    if (!currentFile) setCurrentFile(file);
  };

  const createPlaylist = (name: string) => {
    const newPlaylist: Playlist = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      files: [],
      createdAt: Date.now()
    };
    setUserPlaylists(prev => [...prev, newPlaylist]);
  };

  const deletePlaylist = (id: string) => {
    setUserPlaylists(prev => prev.filter(p => p.id !== id));
    if (activePlaylistId === id) setActivePlaylistId(null);
  };

  const addFileToPlaylist = (playlistId: string, file: MediaFile) => {
    setUserPlaylists(prev => prev.map(p => 
      p.id === playlistId ? { ...p, files: [...p.files, file] } : p
    ));
  };

  const removeFileFromPlaylist = (playlistId: string, fileId: string) => {
    setUserPlaylists(prev => prev.map(p => 
      p.id === playlistId ? { ...p, files: p.files.filter(f => f.id !== fileId) } : p
    ));
  };

  const loadPlaylistToQueue = (id: string) => {
    const playlist = userPlaylists.find(p => p.id === id);
    if (playlist) {
      setQueue(playlist.files);
      if (playlist.files.length > 0) {
        setCurrentFile(playlist.files[0]);
      }
    }
  };

  // Handle file changes and autoplay
  useEffect(() => {
    if (currentFile && videoRef.current) {
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch(err => {
          console.error("Autoplay failed:", err);
          setIsPlaying(false);
        });
      }
    }
  }, [currentFile]);

  // Handle play/pause state changes
  useEffect(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      resumeAudio();
      if (videoRef.current.paused) {
        videoRef.current.play().catch(err => {
          console.error("Play failed:", err);
          setIsPlaying(false);
        });
      }
    } else {
      if (!videoRef.current.paused) {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  return (
    <MediaContext.Provider value={{
      queue, userPlaylists, activePlaylistId, currentFile, isPlaying, volume, currentTime, duration, brightness, isMinimized, eqSettings, settings,
      setQueue, addToQueue, createPlaylist, deletePlaylist, addFileToPlaylist, removeFileFromPlaylist, loadPlaylistToQueue,
      setCurrentFile, setIsPlaying, setVolume, setCurrentTime, setDuration, setBrightness, setIsMinimized, setEqSettings, setSettings,
      videoRef, audioContextRef, gainNodeRef, eqNodesRef, initAudio, resumeAudio
    }}>
      {children}
    </MediaContext.Provider>
  );
};

export const useMedia = () => {
  const context = useContext(MediaContext);
  if (!context) throw new Error('useMedia must be used within MediaProvider');
  return context;
};
