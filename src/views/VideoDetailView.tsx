import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProPlayer } from '../components/video/ProPlayer';
import { VideoCard } from '../components/video/VideoCard';
import { AdBanner } from '../components/layout/AdBanner';
import {
  ThumbsUp,
  ThumbsDown,
  Heart,
  Bookmark,
  Share2,
  Flag,
  MessageSquare,
  Clock,
  Send,
  Plus,
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface VideoDetailViewProps {
  slug: string;
}

export const VideoDetailView: React.FC<VideoDetailViewProps> = ({ slug }) => {
  const {
    videos,
    creators,
    categories,
    comments,
    currentUser,
    favorites,
    toggleFavorite,
    watchLater,
    toggleWatchLater,
    likedVideos,
    dislikedVideos,
    likeVideo,
    dislikeVideo,
    followingCreators,
    toggleFollowCreator,
    addComment,
    openShareModal,
    openReportModal,
    setActivePage,
    watchHistory,
    settings
  } = useApp();

  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Find video
  const video = videos.find(v => v.slug === slug) || videos[0];
  if (!video) {
    return (
      <div className="max-w-4xl mx-auto py-24 text-center text-neutral-400">
        <h2 className="text-xl font-bold text-white mb-2">Vídeo não encontrado</h2>
        <button
          onClick={() => setActivePage({ type: 'home' })}
          className="text-xs text-rose-400 underline"
        >
          Voltar para a página inicial
        </button>
      </div>
    );
  }

  const creator = creators.find(c => c.id === video.creatorId);
  const category = categories.find(c => c.id === video.categoryId);
  const isFavorited = favorites.includes(video.id);
  const isInWatchLater = watchLater.includes(video.id);
  const isLiked = likedVideos.includes(video.id);
  const isDisliked = dislikedVideos.includes(video.id);
  const isFollowingCreator = creator ? followingCreators.includes(creator.id) : false;

  // Video comments
  const videoComments = comments.filter(c => c.videoId === video.id && c.isApproved && !c.isHidden);

  // Related videos (same category or common tags)
  const relatedVideos = videos
    .filter(v => v.id !== video.id && (v.categoryId === video.categoryId || v.tags.some(t => video.tags.includes(t))))
    .slice(0, 8);

  // Continuar assistindo playlist queue
  const continueWatchingVideos = videos
    .filter(v => watchHistory.some(h => h.videoId === v.id && v.id !== video.id))
    .slice(0, 4);

  const totalVotes = video.likes + video.dislikes;
  const likeRatio = totalVotes > 0 ? Math.round((video.likes / totalVotes) * 100) : 98;

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(video.id, commentText.trim());
    setCommentText('');
  };

  const handlePostReply = (parentCommentId: string) => {
    if (!replyText.trim()) return;
    addComment(video.id, replyText.trim(), parentCommentId);
    setReplyText('');
    setReplyingToCommentId(null);
  };

  return (
    <div className={`max-w-[1720px] mx-auto px-3 sm:px-6 pb-20 ${isTheaterMode ? 'pt-0' : 'pt-4'}`}>
      
      {/* Upper Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Column (Player + Video Meta + Comments) */}
        <div className={`space-y-4 ${isTheaterMode ? 'lg:col-span-12' : 'lg:col-span-8 xl:col-span-8'}`}>
          
          {/* Pro Player Container */}
          <div className="w-full">
            <ProPlayer
              video={video}
              isTheaterMode={isTheaterMode}
              onToggleTheater={() => setIsTheaterMode(!isTheaterMode)}
            />
          </div>

          {/* Video Title */}
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
            {video.title}
          </h1>

          {/* Video Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-neutral-800">
            
            {/* Left: Views, Date & Like Ratio */}
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span className="font-semibold text-white">{video.views.toLocaleString()} visualizações</span>
              <span>·</span>
              <span>{new Date(video.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              <span>·</span>
              <span className="text-emerald-400 font-semibold">{likeRatio}% aprovação</span>
            </div>

            {/* Right: Functional Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs">
              
              {/* Like Button */}
              <button
                onClick={() => likeVideo(video.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                  isLiked
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/50'
                    : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                <span className="font-semibold">{video.likes.toLocaleString()}</span>
              </button>

              {/* Dislike Button */}
              <button
                onClick={() => dislikeVideo(video.id)}
                className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                  isDisliked
                    ? 'bg-neutral-700 text-white border-neutral-500'
                    : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 border-neutral-700'
                }`}
                title="Não curtir"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>

              {/* Favorite Button */}
              <button
                onClick={() => toggleFavorite(video.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                  isFavorited
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
                <span>{isFavorited ? 'Favoritado' : 'Favoritar'}</span>
              </button>

              {/* Watch Later */}
              <button
                onClick={() => toggleWatchLater(video.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                  isInWatchLater
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
                }`}
              >
                {isInWatchLater ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                <span>Salvar</span>
              </button>

              {/* Share */}
              <button
                onClick={() => openShareModal(video.title, window.location.href)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartilhar</span>
              </button>

              {/* Report */}
              <button
                onClick={() => openReportModal('video', video.id, video.title)}
                className="p-1.5 rounded-full bg-neutral-800/80 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 border border-neutral-700 hover:border-rose-500/40 transition-colors cursor-pointer"
                title="Denunciar conteúdo ou compliance"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>

            </div>

          </div>

          {/* Creator Profile Card */}
          {creator && (
            <div className="flex items-center justify-between p-4 bg-[#181818] border border-neutral-800 rounded-2xl">
              <div
                onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
                className="flex items-center gap-3.5 cursor-pointer group"
              >
                <img
                  src={creator.avatar}
                  alt={creator.name}
                  className="w-12 h-12 rounded-full object-cover border border-neutral-700 group-hover:border-rose-500 transition-colors"
                />
                <div>
                  <h3 className="font-bold text-white text-sm group-hover:text-rose-400 transition-colors flex items-center gap-1">
                    {creator.name}
                    {creator.isVerified && <span className="text-xs text-blue-400">✓</span>}
                  </h3>
                  <p className="text-xs text-neutral-400">{creator.subscribersCount.toLocaleString()} seguidores</p>
                </div>
              </div>

              <button
                onClick={() => toggleFollowCreator(creator.id)}
                style={{
                  backgroundColor: isFollowingCreator ? '#262626' : settings.primaryColor
                }}
                className={`py-2 px-5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isFollowingCreator
                    ? 'text-neutral-300 hover:text-white border border-neutral-700'
                    : 'text-white hover:brightness-110 active:scale-95 shadow'
                }`}
              >
                {isFollowingCreator ? 'Seguindo' : '+ Seguir Canal'}
              </button>
            </div>
          )}

          {/* Description & Tags Box */}
          <div className="p-4 bg-[#161616] border border-neutral-800/80 rounded-2xl text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-neutral-300">Detalhes da Produção</span>
              {category && (
                <button
                  onClick={() => setActivePage({ type: 'category', slug: category.slug })}
                  className="text-xs text-rose-400 hover:underline font-medium"
                >
                  Categoria: {category.name}
                </button>
              )}
            </div>

            <p className={`text-neutral-300 leading-relaxed ${isDescExpanded ? '' : 'line-clamp-3'}`}>
              {video.description}
            </p>

            {video.description.length > 150 && (
              <button
                onClick={() => setIsDescExpanded(!isDescExpanded)}
                className="text-neutral-400 hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>{isDescExpanded ? 'Mostrar menos' : 'Mostrar mais'}</span>
                {isDescExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}

            {/* Clickable Tags */}
            <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap gap-1.5">
              {video.tags.map(t => (
                <button
                  key={t}
                  onClick={() => setActivePage({ type: 'search', query: t })}
                  className="px-2.5 py-1 rounded-lg bg-neutral-800/60 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  #{t}
                </button>
              ))}
            </div>
          </div>

          {/* In-Page Sponsor Banner */}
          <AdBanner position="player_bottom" />

          {/* Comments Section */}
          <div className="pt-4 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-neutral-400" />
                <h3 className="font-bold text-white text-base">
                  Comentários ({videoComments.length})
                </h3>
              </div>
              <span className="text-xs text-neutral-500">Diretrizes de respeito ativas</span>
            </div>

            {/* Add Comment Input Form */}
            <form onSubmit={handlePostComment} className="flex gap-3 items-start">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                alt="Avatar"
                className="w-9 h-9 rounded-full object-cover border border-neutral-700 flex-shrink-0"
              />
              <div className="flex-1 space-y-2">
                <textarea
                  rows={2}
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  placeholder="Deixe um comentário sobre a cinematografia ou produção..."
                  className="w-full bg-[#161616] border border-neutral-700 focus:border-rose-500 rounded-xl p-3 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    style={{ backgroundColor: commentText.trim() ? settings.primaryColor : undefined }}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 transition-all cursor-pointer ${
                      commentText.trim() ? 'hover:brightness-110 active:scale-95' : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publicar</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {videoComments.map(comment => (
                <div key={comment.id} className="p-3.5 bg-[#161616] border border-neutral-800/80 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={comment.userAvatar} alt={comment.userName} className="w-7 h-7 rounded-full object-cover border border-neutral-700" />
                      <div>
                        <span className="font-semibold text-white text-xs">{comment.userName}</span>
                        <span className="text-[11px] text-neutral-500 ml-2">
                          {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => openReportModal('comment', comment.id, `Comentário de ${comment.userName}`)}
                      className="text-neutral-500 hover:text-rose-400 p-1"
                      title="Denunciar comentário"
                    >
                      <Flag className="w-3 h-3" />
                    </button>
                  </div>

                  <p className="text-xs text-neutral-300 pl-9 leading-relaxed">
                    {comment.content}
                  </p>

                  <div className="pl-9 flex items-center gap-4 text-xs text-neutral-400">
                    <button className="flex items-center gap-1 hover:text-white transition-colors">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{comment.likes}</span>
                    </button>
                    <button
                      onClick={() => setReplyingToCommentId(replyingToCommentId === comment.id ? null : comment.id)}
                      className="hover:text-white font-medium transition-colors"
                    >
                      Responder
                    </button>
                  </div>

                  {/* Replies List */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="pl-9 pt-2 space-y-2">
                      {comment.replies.map(rep => (
                        <div key={rep.id} className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800">
                          <div className="flex items-center gap-2 mb-1">
                            <img src={rep.userAvatar} alt={rep.userName} className="w-5 h-5 rounded-full object-cover" />
                            <span className="font-semibold text-xs text-white">{rep.userName}</span>
                            <span className="text-[10px] text-neutral-500">Autor</span>
                          </div>
                          <p className="text-xs text-neutral-300 pl-7">{rep.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Input Form */}
                  {replyingToCommentId === comment.id && (
                    <div className="pl-9 pt-2 flex gap-2">
                      <input
                        type="text"
                        placeholder="Escreva sua resposta..."
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        className="flex-1 bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                      />
                      <button
                        onClick={() => handlePostReply(comment.id)}
                        style={{ backgroundColor: settings.primaryColor }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                      >
                        Enviar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Right Sidebar: Related Videos & Continue Watching */}
        <div className={`space-y-6 ${isTheaterMode ? 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4' : 'lg:col-span-4 xl:col-span-4'}`}>
          
          {/* Continuar Assistindo Playlist */}
          {continueWatchingVideos.length > 0 && (
            <div className="p-4 bg-[#161616] border border-neutral-800 rounded-2xl">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500" /> Continuar Assistindo
              </h3>
              <div className="space-y-2.5">
                {continueWatchingVideos.map(vid => (
                  <div
                    key={vid.id}
                    onClick={() => setActivePage({ type: 'video', slug: vid.slug })}
                    className="flex gap-2.5 group cursor-pointer p-1.5 rounded-xl hover:bg-neutral-800/60 transition-colors"
                  >
                    <img src={vid.thumbnail} alt={vid.title} className="w-20 h-12 rounded-lg object-cover flex-shrink-0 border border-neutral-800 group-hover:border-neutral-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-200 group-hover:text-rose-400 line-clamp-1">{vid.title}</p>
                      <p className="text-[11px] text-neutral-500">{vid.durationFormatted} · {vid.resolution}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Videos List */}
          <div>
            <h3 className="font-bold text-white text-sm mb-4">
              Vídeos Relacionados
            </h3>
            <div className="space-y-3.5">
              {relatedVideos.map(relVideo => (
                <div key={relVideo.id} className="group">
                  <VideoCard video={relVideo} showCreatorAvatar={false} />
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
