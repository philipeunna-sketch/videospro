import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music,
  X
} from 'lucide-react';

interface ShortsViewProps {
  initialId?: string;
}

export const ShortsView: React.FC<ShortsViewProps> = ({ initialId }) => {
  const {
    shorts,
    creators,
    followingCreators,
    toggleFollowCreator,
    openShareModal,
    settings
  } = useApp();

  const [currentIndex, setCurrentIndex] = useState(() => {
    if (initialId) {
      const idx = shorts.findIndex(s => s.id === initialId);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [likedShorts, setLikedShorts] = useState<string[]>([]);
  const [favoritedShorts, setFavoritedShorts] = useState<string[]>([]);
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [shortComments, setShortComments] = useState<{ id: string; user: string; text: string }[]>([
    { id: '1', user: 'Marcos P.', text: 'Essa iluminação ficou perfeita no formato 9:16!' },
    { id: '2', user: 'Fernanda G.', text: 'Qual lente foi usada nessa gravação vertical?' }
  ]);
  const [newCommentInput, setNewCommentInput] = useState('');

  const currentShort = shorts[currentIndex] || shorts[0];
  const creator = creators.find(c => c.id === currentShort?.creatorId);
  const isFollowing = creator ? followingCreators.includes(creator.id) : false;
  const isLiked = likedShorts.includes(currentShort?.id);
  const isFavorited = favoritedShorts.includes(currentShort?.id);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Keyboard navigation: Up / Down arrow
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'j') {
        goToNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        goToPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, shorts.length]);

  const goToNext = () => {
    if (currentIndex < shorts.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0); // loop
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
      setCurrentIndex(shorts.length - 1);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleLike = () => {
    setLikedShorts(prev =>
      prev.includes(currentShort.id) ? prev.filter(id => id !== currentShort.id) : [...prev, currentShort.id]
    );
  };

  const toggleFav = () => {
    setFavoritedShorts(prev =>
      prev.includes(currentShort.id) ? prev.filter(id => id !== currentShort.id) : [...prev, currentShort.id]
    );
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim()) return;
    setShortComments(prev => [
      { id: Date.now().toString(), user: 'Você', text: newCommentInput.trim() },
      ...prev
    ]);
    setNewCommentInput('');
  };

  if (!currentShort) return null;

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] flex items-center justify-center bg-black overflow-hidden select-none">
      
      {/* Vertical 9:16 Video Player Container */}
      <div className="relative h-full max-h-[880px] aspect-[9/16] bg-neutral-900 rounded-none sm:rounded-2xl overflow-hidden shadow-2xl border-0 sm:border border-neutral-800">
        
        {/* Video Element */}
        <video
          ref={videoRef}
          key={currentShort.id}
          src={currentShort.videoUrl}
          poster={currentShort.thumbnail}
          loop
          autoPlay
          muted={isMuted}
          playsInline
          onClick={togglePlay}
          className="w-full h-full object-cover cursor-pointer"
        />

        {/* Big play indicator when paused */}
        {!isPlaying && (
          <div
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40 z-20 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-black/70 flex items-center justify-center text-white backdrop-blur-md">
              <Play className="w-8 h-8 ml-1 fill-current" />
            </div>
          </div>
        )}

        {/* Top Controls: Sound Toggle */}
        <div className="absolute top-4 right-4 z-30">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-colors"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>

        {/* Creator Info & Description Overlay (Bottom Left) */}
        <div className="absolute bottom-6 left-4 right-16 z-20 text-white space-y-2 pointer-events-auto">
          {creator && (
            <div className="flex items-center gap-2.5">
              <img
                src={creator.avatar}
                alt={creator.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-white/80"
              />
              <span className="font-bold text-sm drop-shadow">{creator.name}</span>
              <button
                onClick={() => toggleFollowCreator(creator.id)}
                style={{ backgroundColor: isFollowing ? '#262626' : settings.primaryColor }}
                className="px-3 py-1 rounded-full text-xs font-semibold text-white transition-all shadow"
              >
                {isFollowing ? 'Seguindo' : 'Seguir'}
              </button>
            </div>
          )}

          <p className="text-xs font-medium text-neutral-200 line-clamp-2 drop-shadow">
            {currentShort.title}
          </p>

          {currentShort.musicTrack && (
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-300 drop-shadow">
              <Music className="w-3.5 h-3.5 animate-spin" />
              <span className="truncate">{currentShort.musicTrack}</span>
            </div>
          )}
        </div>

        {/* Vertical Action Toolbar (Bottom Right) */}
        <div className="absolute bottom-6 right-3 z-30 flex flex-col items-center gap-4 text-white">
          
          {/* Like */}
          <button
            onClick={toggleLike}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={`p-3 rounded-full backdrop-blur-md transition-colors ${
              isLiked ? 'bg-rose-600 text-white' : 'bg-black/60 hover:bg-black/80 text-white'
            }`}>
              <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
            </div>
            <span className="text-[11px] font-semibold drop-shadow">
              {(currentShort.likes + (isLiked ? 1 : 0)).toLocaleString()}
            </span>
          </button>

          {/* Comments */}
          <button
            onClick={() => setShowCommentsDrawer(true)}
            className="flex flex-col items-center gap-1 group"
          >
            <div className="p-3 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-colors">
              <MessageCircle className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-semibold drop-shadow">
              {shortComments.length}
            </span>
          </button>

          {/* Favorite */}
          <button
            onClick={toggleFav}
            className="flex flex-col items-center gap-1 group"
          >
            <div className={`p-3 rounded-full backdrop-blur-md transition-colors ${
              isFavorited ? 'bg-amber-600 text-white' : 'bg-black/60 hover:bg-black/80 text-white'
            }`}>
              <Bookmark className={`w-6 h-6 ${isFavorited ? 'fill-current' : ''}`} />
            </div>
            <span className="text-[11px] font-semibold drop-shadow">Salvar</span>
          </button>

          {/* Share */}
          <button
            onClick={() => openShareModal(currentShort.title, window.location.href)}
            className="flex flex-col items-center gap-1 group"
          >
            <div className="p-3 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-colors">
              <Share2 className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-semibold drop-shadow">Compartilhar</span>
          </button>

        </div>

        {/* Comments Slide-up Drawer */}
        {showCommentsDrawer && (
          <div className="absolute inset-x-0 bottom-0 top-1/3 bg-[#161616]/95 backdrop-blur-md border-t border-neutral-800 z-40 p-4 flex flex-col animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-3">
              <h4 className="font-bold text-white text-xs">Comentários ({shortComments.length})</h4>
              <button
                onClick={() => setShowCommentsDrawer(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {shortComments.map(c => (
                <div key={c.id} className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                  <div className="font-semibold text-rose-400 mb-0.5">{c.user}</div>
                  <div className="text-neutral-200">{c.text}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddComment} className="pt-3 border-t border-neutral-800 flex gap-2">
              <input
                type="text"
                placeholder="Comentar no vídeo curto..."
                value={newCommentInput}
                onChange={e => setNewCommentInput(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
              >
                Enviar
              </button>
            </form>
          </div>
        )}

      </div>

      {/* Desktop Floating Next / Prev Switchers */}
      <div className="hidden lg:flex flex-col gap-3 absolute right-12 z-30">
        <button
          onClick={goToPrev}
          title="Vídeo Anterior (Seta Cima)"
          className="p-3 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white backdrop-blur-md shadow-lg transition-colors cursor-pointer"
        >
          <ChevronUp className="w-6 h-6" />
        </button>

        <button
          onClick={goToNext}
          title="Próximo Vídeo (Seta Baixo)"
          className="p-3 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white backdrop-blur-md shadow-lg transition-colors cursor-pointer"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
      </div>

    </div>
  );
};
