export interface MediaFile {
  id: string;
  name: string;
  type: 'video' | 'audio';
  url: string;
  size: number;
  duration?: number;
  thumbnail?: string;
}

export interface Playlist {
  id: string;
  name: string;
  files: MediaFile[];
  createdAt: number;
}

export interface RadioStation {
  id: string;
  name: string;
  url: string;
  frequency?: string;
  genre: string;
  country: string;
}

export interface AppSettings {
  language: 'en' | 'es' | 'fr' | 'de' | 'hi';
  theme: 'dark' | 'midnight' | 'emerald' | 'ocean';
  audio: {
    boost: number;
    normalization: boolean;
  };
  subtitles: {
    enabled: boolean;
    fontSize: number;
    color: string;
  };
  decoder: {
    hardwareAcceleration: boolean;
    bufferSize: 'small' | 'medium' | 'large';
  };
}

export interface EqualizerSettings {
  enabled: boolean;
  bands: number[]; // -12 to 12 dB
}

export const EQ_BANDS = [60, 230, 910, 3600, 14000]; // Hz
