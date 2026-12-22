import React, { useState, useRef } from 'react';
import { Video } from '../../types';
import { useApp } from '../../context/AppContext';
import { Heart, Clock, Play, Check, Share2 } from 'lucide-react';

interface VideoCardProps {
  video: Video;
  showCreatorAvatar?: boolean;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, showCreatorAvatar = true }) => {
  const {
    setActivePage,
    creators,
    favorites,
    toggleFavorite,
    watchLater,
    toggleWatchLater,
    watchHistory,
    openShareModal
  } = useApp();

  const [isHovered, setIsHovered] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const creator = creators.find(c => c.id === video.creatorId);
  const isFavorited = favorites.includes(video.id);
  const isInWatchLater = watchLater.includes(video.id);
  
  // Watch progress indicator
  const progressItem = watchHistory.find(p => p.videoId === video.id);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (video.previewUrl) {
      setIsPlayingPreview(true);
      if (videoPreviewRef.current) {
        videoPreviewRef.current.currentTime = 5; // Start scrub preview 5 seconds in
        videoPreviewRef.current.play().catch(() => {});
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPlayingPreview(false);
    if (videoPreviewRef.current) {
      videoPreviewRef.current.pause();
    }
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M';
    if (views >= 1000) return (views / 1000).toFixed(0) + 'K';
    return views.toString();
  };

  const getRelativeDate = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days <= 0) return 'Hoje';
    if (days === 1) return 'Ontem';
    if (days < 7) return `${days} dias atrás`;
    if (days < 30) return `${Math.floor(days / 7)} sem. atrás`;
    return `${Math.floor(days / 30)} meses atrás`;
  };

  // Like percentage calculation
  const totalVotes = video.likes + video.dislikes;
  const likePercentage = totalVotes > 0 ? Math.round((video.likes / totalVotes) * 100) : 98;

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col bg-[#1A1A1A] hover:bg-[#202020] rounded-xl overflow-hidden border border-neutral-800/80 hover:border-neutral-700 transition-all duration-200 shadow-md hover:shadow-xl"
    >
      {/* Thumbnail & Video Preview Container */}
      <div
        onClick={() => setActivePage({ type: 'video', slug: video.slug })}
        className="relative aspect-video w-full bg-neutral-900 overflow-hidden cursor-pointer"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 ${
            isPlayingPreview ? 'opacity-0' : 'opacity-100 group-hover:scale-105'
          }`}
        />

        {/* Live Hover Video Preview */}
        {isPlayingPreview && (
          <video
            ref={videoPreviewRef}
            src={video.previewUrl || video.videoUrl}
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover z-10 animate-in fade-in duration-200"
          />
        )}

        {/* Resolution Badge (Top Left) */}
        {video.resolution === '4K' ? (
          <div className="absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded text-[10px] font-black uppercase bg-gradient-to-r from-amber-500 to-rose-500 text-black shadow">
            4K UHD
          </div>
        ) : (
          <div className="absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-black/70 text-neutral-300 backdrop-blur-xs">
            {video.resolution}
          </div>
        )}

        {/* Duration Badge (Bottom Right) */}
        <div className="absolute bottom-2 right-2 z-20 px-1.5 py-0.5 rounded text-xs font-semibold bg-black/80 text-white backdrop-blur-xs shadow">
          {video.durationFormatted}
        </div>

        {/* Hover Action Overlay Buttons (Top Right) */}
        <div
          className={`absolute top-2 right-2 z-30 flex items-center gap-1 transition-opacity duration-150 ${
            isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(video.id);
            }}
            title={isFavorited ? 'Remover dos favoritos' : 'Favoritar'}
            className={`p-1.5 rounded-lg backdrop-blur-md shadow transition-colors ${
              isFavorited
                ? 'bg-rose-600 text-white'
                : 'bg-black/70 hover:bg-black text-neutral-200 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchLater(video.id);
            }}
            title={isInWatchLater ? 'Remover de assistir mais tarde' : 'Assistir mais tarde'}
            className={`p-1.5 rounded-lg backdrop-blur-md shadow transition-colors ${
              isInWatchLater
                ? 'bg-amber-600 text-white'
                : 'bg-black/70 hover:bg-black text-neutral-200 hover:text-white'
            }`}
          >
            {isInWatchLater ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              openShareModal(video.title, `${window.location.origin}/video/${video.slug}`);
            }}
            title="Compartilhar"
            className="p-1.5 rounded-lg bg-black/70 hover:bg-black text-neutral-200 hover:text-white backdrop-blur-md shadow transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Watch Progress Bar if partially watched */}
        {progressItem && progressItem.percentage > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-800 z-20">
            <div
              className="h-full bg-rose-500"
              style={{ width: `${Math.min(100, progressItem.percentage)}%` }}
            />
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="p-3.5 flex items-start gap-3">
        {showCreatorAvatar && creator && (
          <button
            onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
            className="flex-shrink-0 mt-0.5 focus:outline-none"
            title={creator.name}
          >
            <img
              src={creator.avatar}
              alt={creator.name}
              className="w-8 h-8 rounded-full object-cover border border-neutral-700 hover:border-neutral-400 transition-colors"
            />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <button
            onClick={() => setActivePage({ type: 'video', slug: video.slug })}
            className="w-full text-left font-semibold text-sm text-neutral-100 hover:text-rose-400 line-clamp-2 leading-snug transition-colors mb-1.5 cursor-pointer"
            title={video.title}
          >
            {video.title}
          </button>

          {/* Creator Name */}
          {creator && (
            <button
              onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
              className="block text-xs font-medium text-neutral-400 hover:text-white transition-colors truncate mb-1"
            >
              {creator.name}
              {creator.isVerified && <span className="ml-1 text-[10px] text-blue-400">✓</span>}
            </button>
          )}

          {/* Zero-Pill Unboxed Metadata */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-400">
            <span>{formatViews(video.views)} views</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span className="text-emerald-400 font-medium">{likePercentage}%</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span>{getRelativeDate(video.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
