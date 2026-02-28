import React, { useState } from 'react';
import { useMedia } from './MediaProvider';
import { Play, Music, Video, Trash2, Search, Plus, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export const Playlist: React.FC = () => {
  const { 
    queue, currentFile, setCurrentFile, setQueue, 
    userPlaylists, addFileToPlaylist 
  } = useMedia();
  const [searchQuery, setSearchQuery] = useState('');
  const [showPlaylistSelector, setShowPlaylistSelector] = useState<string | null>(null);

  const removeFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newQueue = queue.filter(f => f.id !== id);
    setQueue(newQueue);
    if (currentFile?.id === id) {
      setCurrentFile(newQueue[0] || null);
    }
  };

  const handleAddToPlaylist = (playlistId: string, file: any, e: React.MouseEvent) => {
    e.stopPropagation();
    addFileToPlaylist(playlistId, file);
    setShowPlaylistSelector(null);
  };

  const filteredQueue = queue.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (queue.length === 0) return null;

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/40">Queue ({queue.length})</h3>
        </div>
        
        <div className="relative group">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-emerald-500 transition-colors" />
          <input 
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs text-white/80 placeholder:text-white/20 focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all"
          />
        </div>
      </div>
      
      <div className="max-h-[300px] overflow-y-auto">
        {filteredQueue.length > 0 ? (
          filteredQueue.map((file) => (
            <div 
              key={file.id}
              onClick={() => setCurrentFile(file)}
              className={cn(
                "flex items-center justify-between p-4 cursor-pointer transition-all group border-b border-white/5 last:border-0 relative",
                currentFile?.id === file.id ? "bg-emerald-500/10" : "hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-4 overflow-hidden">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                  currentFile?.id === file.id ? "bg-emerald-500 text-black" : "bg-white/5 text-white/40"
                )}>
                  {file.type === 'video' ? <Video size={18} /> : <Music size={18} />}
                </div>
                <div className="overflow-hidden">
                  <p className={cn(
                    "text-sm truncate font-medium",
                    currentFile?.id === file.id ? "text-emerald-400" : "text-white/80"
                  )}>
                    {file.name}
                  </p>
                  <p className="text-[10px] text-white/20 uppercase tracking-tighter">
                    {(file.size / (1024 * 1024)).toFixed(1)} MB • {file.type}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="relative">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPlaylistSelector(showPlaylistSelector === file.id ? null : file.id);
                    }}
                    className="p-2 text-white/20 hover:text-emerald-400 transition-colors"
                    title="Add to Playlist"
                  >
                    <Plus size={16} />
                  </button>
                  
                  {showPlaylistSelector === file.id && (
                    <div className="absolute right-0 bottom-full mb-2 w-48 glass-dark rounded-xl p-2 z-30 border border-white/10 shadow-2xl">
                      <p className="text-[8px] uppercase tracking-widest text-white/20 mb-2 px-2">Add to Playlist</p>
                      {userPlaylists.length > 0 ? (
                        <div className="space-y-1">
                          {userPlaylists.map(p => (
                            <button
                              key={p.id}
                              onClick={(e) => handleAddToPlaylist(p.id, file, e)}
                              className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-white/5 text-[10px] text-white/60 hover:text-white transition-all flex items-center justify-between"
                            >
                              {p.name}
                              {p.files.some(f => f.name === file.name) && <Check size={10} className="text-emerald-500" />}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[8px] text-white/20 px-2 italic">No playlists found</p>
                      )}
                    </div>
                  )}
                </div>
                <button 
                  onClick={(e) => removeFile(file.id, e)}
                  className="p-2 text-white/20 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center">
            <p className="text-[10px] text-white/20 uppercase tracking-widest">No matching files</p>
          </div>
        )}
      </div>
    </div>
  );
};
