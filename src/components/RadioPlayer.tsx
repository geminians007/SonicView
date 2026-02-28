import React, { useState, useRef, useEffect } from 'react';
import { Radio, Play, Pause, Globe, Signal, Search, Heart } from 'lucide-react';
import { useMedia } from './MediaProvider';
import { RadioStation, MediaFile } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const STATIONS: RadioStation[] = [
  { id: 'bbc-1', name: 'BBC Radio 1', url: 'https://stream.live.vc.bbc.co.uk/bbc_radio_one', frequency: '98.8 MHz', genre: 'Pop/Rock', country: 'UK' },
  { id: 'jazz-24', name: 'Jazz24', url: 'https://live.wpmucdn.com/kplu/jazz24.mp3', frequency: 'Online', genre: 'Jazz', country: 'USA' },
  { id: 'soma-fm', name: 'SomaFM Groove Salad', url: 'https://ice1.somafm.com/groovesalad-128-mp3', frequency: 'Online', genre: 'Ambient', country: 'USA' },
  { id: 'fip', name: 'FIP Radio', url: 'https://stream.radiofrance.fr/fip/fip.m3u8?id=radiofrance', frequency: '105.1 MHz', genre: 'Eclectic', country: 'France' },
  { id: 'kexp', name: 'KEXP Seattle', url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3', frequency: '90.3 MHz', genre: 'Indie', country: 'USA' },
  { id: 'classic-fm', name: 'Classic FM', url: 'https://stream-mz.planetradio.co.uk/classicfm.mp3', frequency: '100.6 MHz', genre: 'Classical', country: 'UK' },
  { id: 'ibiza-global', name: 'Ibiza Global Radio', url: 'https://streaming.radio.co/s656366666/listen', frequency: '97.6 MHz', genre: 'Electronic', country: 'Spain' },
  { id: 'radio-paradise', name: 'Radio Paradise', url: 'https://stream.radioparadise.com/mp3-128', frequency: 'Online', genre: 'Mellow', country: 'USA' },
  { id: 'npr', name: 'NPR News', url: 'https://npr-ice.streamguys1.com/live.mp3', frequency: '91.7 MHz', genre: 'News', country: 'USA' },
  { id: 'kiss-fm', name: 'KISS FM', url: 'https://stream-mz.planetradio.co.uk/kissnational.mp3', frequency: '100.0 MHz', genre: 'Dance', country: 'UK' },
  { id: 'virgin', name: 'Virgin Radio', url: 'https://virginradio.akamaized.net/hls/live/2015415/VR/master.m3u8', frequency: '105.8 MHz', genre: 'Rock', country: 'UK' },
  { id: 'chill', name: 'Chill Radio', url: 'https://stream-mz.planetradio.co.uk/chill.mp3', frequency: 'Online', genre: 'Chillout', country: 'UK' },
  { id: 'rai-1', name: 'Rai Radio 1', url: 'https://icestreaming.rai.it/1.mp3', frequency: '89.3 MHz', genre: 'News/Talk', country: 'Italy' },
  { id: 'antenne-bayern', name: 'Antenne Bayern', url: 'https://stream.antenne.de/antenne/stream/mp3', frequency: '101.1 MHz', genre: 'Top 40', country: 'Germany' },
  { id: 'radio-swiss-jazz', name: 'Radio Swiss Jazz', url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128', frequency: 'Online', genre: 'Jazz', country: 'Switzerland' },
  { id: 'triple-j', name: 'ABC Triple J', url: 'https://live-radio01.mediahubaustralia.com/2TJW/mp3/', frequency: '105.7 MHz', genre: 'Alternative', country: 'Australia' },
  { id: 'frequence-3', name: 'Fréquence 3', url: 'https://frequence3.net-radio.fr/frequence3-128.mp3', frequency: 'Online', genre: 'Pop', country: 'France' },
  { id: 'radio-city-hindi', name: 'Radio City Hindi', url: 'https://stream.zeno.fm/f3796366666/listen', frequency: '91.1 MHz', genre: 'Bollywood', country: 'India' },
  { id: 'bolly-hits', name: 'BollyHits', url: 'https://ice8.securenetsystems.net/BOLLY', frequency: 'Online', genre: 'Bollywood Hits', country: 'India' },
  { id: 'air-vividh-bharati', name: 'AIR Vividh Bharati', url: 'https://air.pc.cdn.bitgravity.com/air/live/pcr:vividh_bharati/playlist.m3u8', frequency: '102.8 MHz', genre: 'Classic/Talk', country: 'India' },
  { id: 'mirchi-hindi', name: 'Radio Mirchi Hindi', url: 'https://radiomirchihindi-lh.akamaihd.net/i/Hindi_1@342544/master.m3u8', frequency: '98.3 MHz', genre: 'Bollywood/Pop', country: 'India' },
  { id: 'desi-music-mix', name: 'Desi Music Mix', url: 'https://stream.zeno.fm/07896366666/listen', frequency: 'Online', genre: 'Desi Mix', country: 'India' },
  { id: 'fever-fm', name: 'Fever FM', url: 'https://feverfm-lh.akamaihd.net/i/FeverFM_1@342544/master.m3u8', frequency: '104.0 MHz', genre: 'Bollywood/Pop', country: 'India' },
];

export const RadioPlayer: React.FC = () => {
  const { currentFile, setCurrentFile, setIsPlaying, isPlaying, initAudio } = useMedia();
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [tuningFreq, setTuningFreq] = useState(88.0);
  const [isScanning, setIsScanning] = useState(false);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const filteredStations = STATIONS.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const playStation = (station: RadioStation) => {
    initAudio();
    const mediaFile: MediaFile = {
      id: station.id,
      name: `LIVE: ${station.name}`,
      type: 'audio',
      url: station.url,
      size: 0,
    };
    setCurrentFile(mediaFile);
    setIsPlaying(true);
    
    // Update tuning freq if station has one
    if (station.frequency && station.frequency.includes('MHz')) {
      setTuningFreq(parseFloat(station.frequency));
    }
  };

  const startScan = () => {
    if (isScanning) {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      setIsScanning(false);
      return;
    }

    setIsScanning(true);
    let currentFreq = tuningFreq;
    
    scanIntervalRef.current = setInterval(() => {
      currentFreq += 0.1;
      if (currentFreq > 108.0) currentFreq = 87.5;
      setTuningFreq(currentFreq);

      const found = STATIONS.find(s => {
        if (!s.frequency || !s.frequency.includes('MHz')) return false;
        return Math.abs(parseFloat(s.frequency) - currentFreq) < 0.1;
      });

      if (found) {
        playStation(found);
        if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
        setIsScanning(false);
      }
    }, 100);
  };

  useEffect(() => {
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, []);

  const handleTuningChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setTuningFreq(val);
    
    // Find closest station
    const closest = STATIONS.find(s => {
      if (!s.frequency || !s.frequency.includes('MHz')) return false;
      const freq = parseFloat(s.frequency);
      return Math.abs(freq - val) < 0.2;
    });

    if (closest && !isStationActive(closest)) {
      playStation(closest);
    }
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const isStationActive = (station: RadioStation) => {
    return currentFile?.url === station.url;
  };

  return (
    <div className="glass rounded-2xl overflow-hidden flex flex-col">
      <div className="p-4 border-b border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="text-emerald-400" size={18} />
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/40">Global Radio</h3>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[8px] uppercase tracking-widest text-emerald-500/60 font-bold">Live</span>
          </div>
        </div>

        <div className="relative group">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-emerald-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search stations or genres..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs text-white/80 placeholder:text-white/20 focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all"
          />
        </div>

        {/* Analog Tuning Slider */}
        <div className="space-y-2 pt-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-[8px] uppercase tracking-widest text-white/20">Analog Tuning</span>
              <button 
                onClick={startScan}
                className={cn(
                  "px-2 py-0.5 rounded-full text-[7px] uppercase tracking-widest font-bold transition-all",
                  isScanning ? "bg-emerald-500 text-black animate-pulse" : "bg-white/5 text-white/40 hover:bg-white/10"
                )}
              >
                {isScanning ? 'Scanning...' : 'Auto Scan'}
              </button>
            </div>
            <span className="text-xs font-mono text-emerald-400">{tuningFreq.toFixed(1)} MHz</span>
          </div>
          <div className="relative h-8 flex items-center">
            <div className="absolute inset-0 bg-white/5 rounded-lg border border-white/5" />
            {/* Frequency Markers */}
            <div className="absolute inset-x-4 inset-y-0 flex justify-between items-center pointer-events-none">
              {[88, 92, 96, 100, 104, 108].map(f => (
                <div key={f} className="flex flex-col items-center gap-1">
                  <div className="w-0.5 h-2 bg-white/10" />
                  <span className="text-[6px] text-white/10 font-mono">{f}</span>
                </div>
              ))}
            </div>
            <input 
              type="range" 
              min="87.5" 
              max="108.0" 
              step="0.1"
              value={tuningFreq}
              onChange={handleTuningChange}
              className="relative z-10 w-full h-full bg-transparent appearance-none cursor-pointer accent-emerald-500 opacity-80 hover:opacity-100 transition-opacity"
            />
          </div>
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
        {filteredStations.length > 0 ? (
          <div className="grid grid-cols-1">
            {filteredStations.map((station) => (
              <div 
                key={station.id}
                onClick={() => playStation(station)}
                className={cn(
                  "group flex items-center justify-between p-4 cursor-pointer border-b border-white/5 last:border-0 transition-all",
                  isStationActive(station) ? "bg-emerald-500/10" : "hover:bg-white/5"
                )}
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-500",
                    isStationActive(station) 
                      ? "bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]" 
                      : "bg-white/5 text-white/20 group-hover:bg-white/10"
                  )}>
                    {isStationActive(station) && isPlaying ? (
                      <div className="flex items-end gap-0.5 h-4">
                        <motion.div animate={{ height: [4, 12, 6, 10] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-black rounded-full" />
                        <motion.div animate={{ height: [8, 4, 12, 6] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-black rounded-full" />
                        <motion.div animate={{ height: [6, 10, 4, 12] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-1 bg-black rounded-full" />
                      </div>
                    ) : (
                      <Signal size={18} />
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className={cn(
                      "text-sm font-medium truncate",
                      isStationActive(station) ? "text-emerald-400" : "text-white/80"
                    )}>
                      {station.name}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-white/20 uppercase tracking-tighter">{station.genre}</span>
                      <span className="w-1 h-1 rounded-full bg-white/10" />
                      <span className="text-[9px] text-white/20 uppercase tracking-tighter">{station.frequency}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => toggleFavorite(station.id, e)}
                    className={cn(
                      "p-2 transition-colors",
                      favorites.includes(station.id) ? "text-red-500" : "text-white/10 hover:text-white/40"
                    )}
                  >
                    <Heart size={14} fill={favorites.includes(station.id) ? "currentColor" : "none"} />
                  </button>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                    isStationActive(station) ? "text-emerald-400" : "text-white/20 opacity-0 group-hover:opacity-100"
                  )}>
                    <Play size={14} fill="currentColor" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-white/10">
              <Radio size={24} />
            </div>
            <p className="text-[10px] text-white/20 uppercase tracking-widest">No stations found</p>
          </div>
        )}
      </div>

      <div className="p-4 bg-black/20 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe size={12} className="text-white/20" />
          <span className="text-[9px] text-white/20 uppercase tracking-widest">Global Network Active</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-white/40 font-mono">128KBPS</span>
        </div>
      </div>
    </div>
  );
};
