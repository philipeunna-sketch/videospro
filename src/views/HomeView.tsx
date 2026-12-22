import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/video/VideoCard';
import { AdBanner } from '../components/layout/AdBanner';
import {
  Flame,
  Clock,
  Sparkles,
  Users,
  Compass,
  ArrowRight,
  TrendingUp,
  Play,
  Heart,
  Eye,
  ChevronRight
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    videos,
    creators,
    shorts,
    categories,
    setActivePage,
    followingCreators,
    toggleFollowCreator,
    watchHistory,
    settings
  } = useApp();

  const [visibleNewCount, setVisibleNewCount] = useState(8);

  // 1. Featured hero video
  const featuredVideo = videos.find(v => v.featured) || videos[0];

  // 2. Novidades (sorted by date desc)
  const latestVideos = [...videos].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // 3. Trending ranking algorithm considering views, likes, retention score
  const trendingVideos = [...videos].sort((a, b) => {
    const scoreA = a.views * 0.4 + a.likes * 2 + (a.retentionStats.completed * 3);
    const scoreB = b.views * 0.4 + b.likes * 2 + (b.retentionStats.completed * 3);
    return scoreB - scoreA;
  }).slice(0, 8);

  // 4. Shorts
  const popularShorts = [...shorts].sort((a, b) => b.views - a.views).slice(0, 5);

  // 5. Popular creators
  const popularCreators = [...creators].sort((a, b) => b.subscribersCount - a.subscribersCount).slice(0, 5);

  // 6. Para Você (personalized recommendations based on watch history categories or fallback)
  const watchedVideoIds = watchHistory.map(h => h.videoId);
  const watchedCategories = videos
    .filter(v => watchedVideoIds.includes(v.id))
    .map(v => v.categoryId);

  const forYouVideos = videos.filter(v => {
    if (watchedCategories.length > 0 && watchedCategories.includes(v.categoryId)) {
      return true;
    }
    return v.resolution === '4K' || v.views > 500000;
  }).slice(0, 8);

  return (
    <div className="space-y-12 pb-16">
      
      {/* Top Advertising Banner */}
      <AdBanner position="header" className="max-w-[1720px] mx-auto px-4 sm:px-6" />

      {/* Hero Banner / Highlight Section */}
      {featuredVideo && (
        <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden aspect-[21/9] min-h-[360px] max-h-[580px] bg-neutral-900 border border-neutral-800 shadow-2xl group">
            <img
              src={featuredVideo.thumbnail}
              alt={featuredVideo.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-6 sm:p-12">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs font-bold uppercase tracking-wider">
                    Destaque Exclusivo
                  </span>
                  <span className="text-xs text-neutral-300 font-medium">
                    {featuredVideo.resolution} · {featuredVideo.durationFormatted}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight line-clamp-2">
                  {featuredVideo.title}
                </h1>

                <p className="text-xs sm:text-sm text-neutral-300 line-clamp-2 leading-relaxed">
                  {featuredVideo.description}
                </p>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={() => setActivePage({ type: 'video', slug: featuredVideo.slug })}
                    style={{ backgroundColor: settings.primaryColor }}
                    className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold text-sm shadow-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Assistir Agora</span>
                  </button>

                  <button
                    onClick={() => setActivePage({ type: 'category', slug: categories.find(c => c.id === featuredVideo.categoryId)?.slug || '' })}
                    className="px-5 py-3 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-neutral-200 hover:text-white border border-neutral-700 text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
                  >
                    Ver Categoria
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SEÇÃO 1: Vídeos Recomendados */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Vídeos Recomendados</h2>
              <p className="text-xs text-neutral-400">Seleção editorial em alta resolução</p>
            </div>
          </div>
          <button
            onClick={() => setActivePage({ type: 'search', query: '', filter: 'recomendados' })}
            className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Ver mais</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {videos.slice(0, 8).map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      {/* SEÇÃO 4: Vídeos Curtos Populares (Shorts Feed) */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Vídeos Curtos Populares</h2>
              <p className="text-xs text-neutral-400">Feed vertical 9:16 estilo reels e shorts</p>
            </div>
          </div>
          <button
            onClick={() => setActivePage({ type: 'shorts' })}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Abrir feed completo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {popularShorts.map(short => {
            const creator = creators.find(c => c.id === short.creatorId);
            return (
              <div
                key={short.id}
                onClick={() => setActivePage({ type: 'shorts', currentId: short.id })}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 hover:border-neutral-600 transition-all duration-300 cursor-pointer shadow-md hover:shadow-xl"
              >
                <img
                  src={short.thumbnail}
                  alt={short.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-3.5">
                  <div className="text-[11px] font-semibold text-white line-clamp-2 mb-1 group-hover:text-rose-400 transition-colors">
                    {short.title}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-neutral-400">
                    <span>{short.views.toLocaleString()} views</span>
                    <span className="text-rose-400 flex items-center gap-0.5">
                      <Heart className="w-3 h-3 fill-current" /> {short.likes.toLocaleString()}
                    </span>
                  </div>
                  {creator && (
                    <div className="mt-2 flex items-center gap-1.5 pt-1.5 border-t border-white/10">
                      <img src={creator.avatar} alt={creator.name} className="w-4 h-4 rounded-full object-cover" />
                      <span className="text-[10px] text-neutral-300 truncate font-medium">{creator.name}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* In-Between Section Advertising */}
      <AdBanner position="between_videos" className="max-w-[1720px] mx-auto px-4 sm:px-6" />

      {/* SEÇÃO 3: Vídeos Em Alta (Trending Ranking) */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Vídeos Em Alta</h2>
              <p className="text-xs text-neutral-400">Ranking automático baseado em retenção, views e likes recentes</p>
            </div>
          </div>
          <button
            onClick={() => setActivePage({ type: 'search', query: '', filter: 'em_alta' })}
            className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Ver ranking completo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {trendingVideos.map((video, idx) => (
            <div key={video.id} className="relative">
              <div className="absolute -top-2.5 -left-2 z-30 w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-700 flex items-center justify-center font-black text-xs text-amber-400 shadow-md">
                #{idx + 1}
              </div>
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      </section>

      {/* SEÇÃO 5: Perfis / Criadores Populares */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Criadores & Perfis Populares</h2>
              <p className="text-xs text-neutral-400">Acompanhe produções autorais e assine seus canais favoritos</p>
            </div>
          </div>
          <button
            onClick={() => setActivePage({ type: 'creators' })}
            className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Explorar todos</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {popularCreators.map(creator => {
            const isFollowing = followingCreators.includes(creator.id);
            return (
              <div
                key={creator.id}
                className="bg-[#1A1A1A] border border-neutral-800 rounded-2xl p-4 text-center hover:border-neutral-700 transition-all group"
              >
                <button
                  onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
                  className="w-full flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <div className="relative mb-3">
                    <img
                      src={creator.avatar}
                      alt={creator.name}
                      className="w-20 h-20 rounded-full object-cover border-2 border-neutral-700 group-hover:border-rose-500 transition-colors shadow-md"
                    />
                    {creator.isVerified && (
                      <span className="absolute bottom-0 right-1 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px] font-bold shadow">
                        ✓
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-white text-sm group-hover:text-rose-400 transition-colors truncate max-w-full">
                    {creator.name}
                  </h3>

                  <div className="text-[11px] text-neutral-400 mt-1 mb-3">
                    <span>{creator.videoCount} vídeos</span>
                    <span className="mx-1">·</span>
                    <span>{creator.subscribersCount.toLocaleString()} seguidores</span>
                  </div>
                </button>

                <button
                  onClick={() => toggleFollowCreator(creator.id)}
                  style={{
                    backgroundColor: isFollowing ? '#262626' : settings.primaryColor,
                    borderColor: isFollowing ? '#404040' : undefined
                  }}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isFollowing
                      ? 'text-neutral-300 hover:text-white border'
                      : 'text-white hover:brightness-110 active:scale-95 shadow'
                  }`}
                >
                  {isFollowing ? 'Seguindo' : '+ Seguir'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* SEÇÃO 6: Para Você (Personalized Recommendations) */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Para Você</h2>
              <p className="text-xs text-neutral-400">Recomendações com base no seu padrão de visualização e afinidade</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {forYouVideos.map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      {/* SEÇÃO 2: Novidades (Latest Releases with "Mostrar mais") */}
      <section className="max-w-[1720px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-neutral-800 text-neutral-300">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Novidades Recentes</h2>
              <p className="text-xs text-neutral-400">Últimos uploads catalogados</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {latestVideos.slice(0, visibleNewCount).map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>

        {visibleNewCount < latestVideos.length && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setVisibleNewCount(prev => prev + 8)}
              className="py-2.5 px-6 rounded-full border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow"
            >
              Mostrar Mais Vídeos ({latestVideos.length - visibleNewCount} restantes)
            </button>
          </div>
        )}
      </section>

    </div>
  );
};
