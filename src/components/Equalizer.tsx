import React from 'react';
import { useMedia } from './MediaProvider';
import { EQ_BANDS } from '../types';
import { cn } from '../lib/utils';

export const Equalizer: React.FC = () => {
  const { eqSettings, setEqSettings } = useMedia();

  const handleBandChange = (index: number, value: number) => {
    const newBands = [...eqSettings.bands];
    newBands[index] = value;
    setEqSettings({ ...eqSettings, bands: newBands });
  };

  return (
    <div className="glass p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/40">Audio Equalizer</h3>
        <button 
          onClick={() => setEqSettings({ ...eqSettings, enabled: !eqSettings.enabled })}
          className={cn(
            "px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all",
            eqSettings.enabled ? "bg-emerald-500 text-black" : "bg-white/10 text-white/40"
          )}
        >
          {eqSettings.enabled ? 'Enabled' : 'Bypass'}
        </button>
      </div>

      <div className="flex justify-between items-end h-32 gap-2">
        {EQ_BANDS.map((freq, i) => (
          <div key={freq} className="flex flex-col items-center flex-1 gap-2">
            <div className="relative h-full w-2 bg-white/5 rounded-full overflow-hidden">
              <input 
                type="range"
                min="-12"
                max="12"
                step="0.5"
                value={eqSettings.bands[i]}
                onChange={(e) => handleBandChange(i, parseFloat(e.target.value))}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-2 -rotate-90 appearance-none bg-transparent cursor-pointer accent-emerald-500"
              />
              <div 
                className="absolute bottom-0 w-full bg-emerald-500/20 transition-all"
                style={{ height: `${((eqSettings.bands[i] + 12) / 24) * 100}%` }}
              />
            </div>
            <span className="font-mono text-[8px] text-white/20">
              {freq >= 1000 ? `${freq/1000}k` : freq}Hz
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
