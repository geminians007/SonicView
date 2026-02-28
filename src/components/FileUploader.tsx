import React, { useCallback } from 'react';
import { useDropzone, DropzoneOptions } from 'react-dropzone';
import { Upload, FileVideo, FileAudio } from 'lucide-react';
import { useMedia } from './MediaProvider';
import { MediaFile } from '../types';

export const FileUploader: React.FC = () => {
  const { addToQueue } = useMedia();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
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
  }, [addToQueue]);

  const dropzoneOptions: any = {
    onDrop,
    accept: {
      'video/mp4': ['.mp4'],
      'video/webm': ['.webm'],
      'video/ogg': ['.ogv'],
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/ogg': ['.ogg'],
      'audio/aac': ['.aac']
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone(dropzoneOptions);

  return (
    <div 
      {...getRootProps()} 
      className={`
        border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer
        flex flex-col items-center justify-center gap-4
        ${isDragActive ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/10 hover:border-white/20 bg-white/5'}
      `}
    >
      <input {...getInputProps()} />
      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/40">
        <Upload size={24} />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-white/80">Drop your media here</p>
        <p className="text-xs text-white/40 mt-1">Supports 4K Video & Hi-Res Audio</p>
      </div>
      
      <button 
        type="button"
        className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-widest rounded-full border border-white/10 transition-all active:scale-95 md:hidden"
      >
        Browse Files
      </button>

      <div className="flex gap-4 mt-2">
        <div className="flex items-center gap-1 text-[10px] text-white/20 uppercase tracking-widest">
          <FileVideo size={12} /> Video
        </div>
        <div className="flex items-center gap-1 text-[10px] text-white/20 uppercase tracking-widest">
          <FileAudio size={12} /> Audio
        </div>
      </div>
    </div>
  );
};
