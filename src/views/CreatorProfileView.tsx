import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/video/VideoCard';
import {
  Users,
  Film,
  Eye,
  CheckCircle2,
  Folder,
  Flame,
  Clock,
  ArrowLeft
} from 'lucide-react';

interface CreatorProfileViewProps {
  slug?: string;
}

export const CreatorProfileView: React.FC<CreatorProfileViewProps> = ({ slug }) => {
  const {
    creators,
    videos,
    followingCreators,
    toggleFollowCreator,
    setActivePage,
    settings
  } = useApp();

  const [activeTab, setActiveTab] = useState<'videos' | 'popular' | 'recent' | 'playlists'>('videos');

  // If no slug is specified or creators list page
  if (!slug) {
    return (
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-3 pb-2 border-b border-neutral-800">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Criadores & Perfis Oficiais</h1>
            <p className="text-xs text-neutral-400">Diretores artísticos, modelos e produtoras verificadas</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {creators.map(creator => {
            const isFollowing = followingCreators.includes(creator.id);
            return (
              <div
                key={creator.id}
                className="bg-[#1A1A1A] border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 transition-all shadow-md group"
              >
                <div className="h-24 bg-neutral-800 relative">
                  <img src={creator.banner} alt={creator.name} className="w-full h-full object-cover brightness-60" />
                </div>
                <div className="p-4 text-center -mt-10">
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-neutral-900 mx-auto mb-2 shadow"
                  />
                  <h3
                    onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
                    className="font-bold text-white text-base hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    {creator.name}
                    {creator.isVerified && <span className="ml-1 text-xs text-blue-400">✓</span>}
                  </h3>
                  <p className="text-xs text-neutral-400 line-clamp-2 mt-1 mb-3">
                    {creator.bio}
                  </p>
                  <div className="flex items-center justify-center gap-3 text-[11px] text-neutral-400 mb-4">
                    <span>{creator.videoCount} vídeos</span>
                    <span>·</span>
                    <span>{creator.subscribersCount.toLocaleString()} seguidores</span>
                  </div>
                  <button
                    onClick={() => toggleFollowCreator(creator.id)}
                    style={{
                      backgroundColor: isFollowing ? '#262626' : settings.primaryColor
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isFollowing ? 'text-neutral-300 hover:text-white border border-neutral-700' : 'text-white hover:brightness-110 active:scale-95 shadow'
                    }`}
                  >
                    {isFollowing ? 'Seguindo' : '+ Seguir Canal'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const creator = creators.find(c => c.slug === slug) || creators[0];
  if (!creator) return null;

  const isFollowing = followingCreators.includes(creator.id);
  const creatorVideos = videos.filter(v => v.creatorId === creator.id);

  // Sorting for tabs
  let displayedVideos = [...creatorVideos];
  if (activeTab === 'popular') {
    displayedVideos.sort((a, b) => b.views - a.views);
  } else if (activeTab === 'recent') {
    displayedVideos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-4 space-y-6">
      
      {/* Banner */}
      <div className="relative h-48 sm:h-64 rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 shadow-xl">
        <img
          src={creator.banner}
          alt={creator.name}
          className="w-full h-full object-cover brightness-60"
        />
        <button
          onClick={() => setActivePage({ type: 'creators' })}
          className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-black text-neutral-200 hover:text-white text-xs font-semibold backdrop-blur-md transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para criadores</span>
        </button>
      </div>

      {/* Creator Profile Info Bar */}
      <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-6 sm:p-8 -mt-16 sm:-mt-20 relative z-10 shadow-2xl flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-5 text-center md:text-left">
          <img
            src={creator.avatar}
            alt={creator.name}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-neutral-900 shadow-xl flex-shrink-0"
          />

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center justify-center md:justify-start gap-2">
              {creator.name}
              {creator.isVerified && <span className="text-blue-400 text-sm font-bold">✓ Verificado</span>}
            </h1>

            <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
              {creator.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-neutral-400 pt-1">
              <span className="font-semibold text-white">{creator.subscribersCount.toLocaleString()} seguidores</span>
              <span>·</span>
              <span>{creator.videoCount} vídeos publicados</span>
              <span>·</span>
              <span>{creator.totalViews.toLocaleString()} visualizações totais</span>
            </div>
          </div>
        </div>

        {/* Follow CTA */}
        <div className="flex-shrink-0">
          <button
            onClick={() => toggleFollowCreator(creator.id)}
            style={{
              backgroundColor: isFollowing ? '#262626' : settings.primaryColor
            }}
            className={`px-6 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              isFollowing ? 'text-neutral-300 hover:text-white border border-neutral-700' : 'text-white hover:brightness-110 active:scale-95 shadow-lg'
            }`}
          >
            {isFollowing ? 'Seguindo Canal' : '+ Seguir Criador'}
          </button>
        </div>

      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('videos')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors ${
            activeTab === 'videos' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>Todos os Vídeos ({creatorVideos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('popular')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors ${
            activeTab === 'popular' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <span>Mais Populares</span>
        </button>

        <button
          onClick={() => setActiveTab('recent')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors ${
            activeTab === 'recent' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>Mais Recentes</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {displayedVideos.map(video => (
          <VideoCard key={video.id} video={video} showCreatorAvatar={false} />
        ))}
      </div>

      {displayedVideos.length === 0 && (
        <div className="py-16 text-center text-neutral-500 text-xs">
          Nenhum vídeo listado para este filtro.
        </div>
      )}

    </div>
  );
};
