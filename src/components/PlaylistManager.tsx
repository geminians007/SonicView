import React, { useState } from 'react';
import { useMedia } from './MediaProvider';
import { Plus, FolderPlus, Play, Trash2, ListMusic, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const PlaylistManager: React.FC = () => {
  const { 
    userPlaylists, createPlaylist, deletePlaylist, 
    loadPlaylistToQueue, queue, addFileToPlaylist 
  } = useMedia();
  
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setIsCreating(false);
    }
  };

  const saveCurrentQueue = (playlistId: string) => {
    queue.forEach(file => {
      addFileToPlaylist(playlistId, file);
    });
    alert('Current queue saved to playlist!');
  };

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/40">My Playlists</h3>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <FolderPlus size={16} />
        </button>
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-white/5"
          >
            <form onSubmit={handleCreate} className="p-4 flex gap-2">
              <input 
                type="text"
                placeholder="Playlist name..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                autoFocus
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500/50 transition-all"
              />
              <button 
                type="submit"
                className="bg-emerald-500 text-black px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest"
              >
                Create
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-h-[250px] overflow-y-auto">
        {userPlaylists.length > 0 ? (
          userPlaylists.map((playlist) => (
            <div 
              key={playlist.id}
              className="p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40">
                    <ListMusic size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-white/80">{playlist.name}</h4>
                    <p className="text-[10px] text-white/20 uppercase tracking-tighter">
                      {playlist.files.length} items
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => saveCurrentQueue(playlist.id)}
                    className="p-2 text-white/20 hover:text-emerald-400 transition-colors"
                    title="Save current queue to this playlist"
                  >
                    <Plus size={14} />
                  </button>
                  <button 
                    onClick={() => deletePlaylist(playlist.id)}
                    className="p-2 text-white/20 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              
              <button 
                onClick={() => loadPlaylistToQueue(playlist.id)}
                className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-emerald-500/20 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-emerald-400 rounded-lg transition-all"
              >
                <Play size={10} fill="currentColor" />
                Load Playlist
              </button>
            </div>
          ))
        ) : (
          <div className="p-8 text-center">
            <p className="text-[10px] text-white/20 uppercase tracking-widest">No playlists created</p>
          </div>
        )}
      </div>
    </div>
  );
};
