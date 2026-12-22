import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/video/VideoCard';
import {
  User,
  Heart,
  History,
  Clock,
  Folder,
  Users,
  Trash2,
  Plus,
  Play,
  Lock,
  Globe,
  Settings as SettingsIcon,
  ShieldCheck,
  Check
} from 'lucide-react';

interface UserAccountViewProps {
  initialTab?: 'profile' | 'history' | 'favorites' | 'watch_later' | 'playlists' | 'following';
}

export const UserAccountView: React.FC<UserAccountViewProps> = ({ initialTab = 'profile' }) => {
  const {
    currentUser,
    setCurrentUser,
    watchHistory,
    clearWatchHistory,
    updateWatchProgress,
    favorites,
    toggleFavorite,
    watchLater,
    toggleWatchLater,
    playlists,
    createPlaylist,
    removeVideoFromPlaylist,
    followingCreators,
    toggleFollowCreator,
    videos,
    creators,
    setActivePage,
    setIsAuthModalOpen,
    settings
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'history' | 'favorites' | 'watch_later' | 'playlists' | 'following'>(initialTab);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [newPlaylistPrivate, setNewPlaylistPrivate] = useState(false);
  const [showCreatePlaylistModal, setShowCreatePlaylistModal] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-neutral-800 text-neutral-400 mx-auto flex items-center justify-center">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Acesse sua Conta</h2>
        <p className="text-xs text-neutral-400">
          Faça login ou cadastre-se para gerenciar seus favoritos, histórico de visualizações e playlists personalizadas.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          style={{ backgroundColor: settings.primaryColor }}
          className="px-6 py-2.5 rounded-full text-xs font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all"
        >
          Entrar / Cadastrar (18+)
        </button>
      </div>
    );
  }

  // Favorite Videos
  const favoriteVideos = videos.filter(v => favorites.includes(v.id));

  // Watch Later Videos
  const watchLaterVideos = videos.filter(v => watchLater.includes(v.id));

  // Watch History Videos with progress
  const historyVideos = watchHistory
    .map(h => {
      const v = videos.find(vid => vid.id === h.videoId);
      return v ? { video: v, progress: h } : null;
    })
    .filter(Boolean) as { video: typeof videos[0]; progress: typeof watchHistory[0] }[];

  // Following Creators
  const followedCreatorsList = creators.filter(c => followingCreators.includes(c.id));

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName.trim(), newPlaylistDesc.trim(), newPlaylistPrivate);
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setShowCreatePlaylistModal(false);
  };

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* User Header Profile Card */}
      <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-neutral-700 shadow"
          />
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              {currentUser.name}
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-neutral-800 text-rose-400 border border-neutral-700">
                {currentUser.role}
              </span>
            </h1>
            <p className="text-xs text-neutral-400">@{currentUser.username} · {currentUser.email}</p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 mt-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verificado 18+ (Nasc: {currentUser.birthDate})</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setCurrentUser(null)}
          className="px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-rose-500/10 hover:border-rose-500/40 text-neutral-300 hover:text-rose-400 text-xs font-semibold transition-colors"
        >
          Sair da Conta
        </button>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'profile' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Meu Perfil</span>
        </button>

        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'favorites' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-500" />
          <span>Favoritos ({favoriteVideos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'history' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4 text-blue-400" />
          <span>Histórico ({historyVideos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('watch_later')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'watch_later' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-500" />
          <span>Ver Mais Tarde ({watchLaterVideos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('playlists')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'playlists' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Folder className="w-4 h-4 text-purple-400" />
          <span>Playlists ({playlists.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('following')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${
            activeTab === 'following' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-400" />
          <span>Canais Seguidos ({followedCreatorsList.length})</span>
        </button>
      </div>

      {/* Tab: Profile */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Dados Cadastrais</h3>
            <div className="space-y-3 text-neutral-300">
              <div>
                <span className="text-neutral-500 block text-[11px]">Nome de Exibição</span>
                <span className="font-semibold text-white">{currentUser.name}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[11px]">Identificador / Username</span>
                <span className="font-semibold text-white">@{currentUser.username}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[11px]">E-mail Vinculado</span>
                <span className="font-semibold text-white">{currentUser.email}</span>
              </div>
              <div>
                <span className="text-neutral-500 block text-[11px]">Data de Nascimento (18+)</span>
                <span className="font-semibold text-white">{currentUser.birthDate} (Maioridade Confirmada)</span>
              </div>
            </div>
          </div>

          <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Estatísticas do Membro</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[11px]">Vídeos Assistidos</span>
                <p className="text-lg font-bold text-white mt-1">{watchHistory.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[11px]">Vídeos Favoritados</span>
                <p className="text-lg font-bold text-rose-500 mt-1">{favorites.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[11px]">Playlists Criadas</span>
                <p className="text-lg font-bold text-purple-400 mt-1">{playlists.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                <span className="text-neutral-400 text-[11px]">Criadores Seguidos</span>
                <p className="text-lg font-bold text-emerald-400 mt-1">{followingCreators.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favoriteVideos.map(video => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>

          {favoriteVideos.length === 0 && (
            <div className="py-16 text-center text-neutral-500 text-xs">
              Você ainda não favoritou nenhum vídeo. Clique no coração em qualquer vídeo para salvá-lo aqui.
            </div>
          )}
        </div>
      )}

      {/* Tab: History */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-2">
            <span className="text-xs text-neutral-400">{historyVideos.length} vídeos no histórico</span>
            {historyVideos.length > 0 && (
              <button
                onClick={clearWatchHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-800 hover:bg-rose-500/10 hover:border-rose-500/40 text-neutral-300 hover:text-rose-400 text-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar Todo o Histórico</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {historyVideos.map(({ video, progress }) => (
              <div key={video.id} className="relative">
                <VideoCard video={video} />
                <div className="mt-1.5 px-1 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>Progresso: {progress.percentage}%</span>
                  <span className="text-neutral-500">{new Date(progress.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>

          {historyVideos.length === 0 && (
            <div className="py-16 text-center text-neutral-500 text-xs">
              Nenhum histórico recente registrado.
            </div>
          )}
        </div>
      )}

      {/* Tab: Watch Later */}
      {activeTab === 'watch_later' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {watchLaterVideos.map(video => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>

          {watchLaterVideos.length === 0 && (
            <div className="py-16 text-center text-neutral-500 text-xs">
              Sua lista de &quot;Assistir Mais Tarde&quot; está vazia.
            </div>
          )}
        </div>
      )}

      {/* Tab: Playlists */}
      {activeTab === 'playlists' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-xs text-neutral-400">Suas listas de reprodução</span>
            <button
              onClick={() => setShowCreatePlaylistModal(true)}
              style={{ backgroundColor: settings.primaryColor }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova Playlist</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {playlists.map(pl => {
              const plVideos = videos.filter(v => pl.videoIds.includes(v.id));
              return (
                <div key={pl.id} className="bg-[#181818] border border-neutral-800 rounded-2xl overflow-hidden p-4 space-y-3">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900">
                    <img src={pl.coverUrl} alt={pl.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs">
                        <Play className="w-3 h-3 fill-current" />
                        <span>{pl.videoIds.length} vídeos</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm">{pl.name}</h4>
                      {pl.isPrivate ? (
                        <span title="Privada"><Lock className="w-3.5 h-3.5 text-neutral-500" /></span>
                      ) : (
                        <span title="Pública"><Globe className="w-3.5 h-3.5 text-emerald-400" /></span>
                      )}
                    </div>
                    {pl.description && (
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{pl.description}</p>
                    )}
                  </div>

                  {plVideos.length > 0 && (
                    <div className="pt-2 border-t border-neutral-800/80 space-y-1.5">
                      {plVideos.slice(0, 3).map(v => (
                        <div key={v.id} className="flex items-center justify-between text-xs text-neutral-300">
                          <button
                            onClick={() => setActivePage({ type: 'video', slug: v.slug })}
                            className="hover:text-rose-400 truncate text-left flex-1 mr-2"
                          >
                            {v.title}
                          </button>
                          <button
                            onClick={() => removeVideoFromPlaylist(pl.id, v.id)}
                            className="text-neutral-500 hover:text-rose-400"
                            title="Remover da playlist"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Create Playlist Modal */}
          {showCreatePlaylistModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <div className="max-w-md w-full bg-[#1A1A1A] border border-neutral-800 rounded-2xl p-6 text-xs text-neutral-200 shadow-2xl">
                <h3 className="text-sm font-bold text-white mb-4">Criar Nova Playlist</h3>
                <form onSubmit={handleCreatePlaylist} className="space-y-3">
                  <div>
                    <label className="block font-semibold mb-1">Nome da Playlist *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Favoritos em 4K"
                      value={newPlaylistName}
                      onChange={e => setNewPlaylistName(e.target.value)}
                      className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Descrição</label>
                    <textarea
                      rows={2}
                      placeholder="Sobre o que é esta lista..."
                      value={newPlaylistDesc}
                      onChange={e => setNewPlaylistDesc(e.target.value)}
                      className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newPlaylistPrivate}
                      onChange={e => setNewPlaylistPrivate(e.target.checked)}
                      className="rounded accent-rose-500 w-4 h-4"
                    />
                    <span>Tornar Playlist Privada</span>
                  </label>
                  <div className="pt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCreatePlaylistModal(false)}
                      className="px-4 py-2 rounded-xl border border-neutral-700 hover:bg-neutral-800"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={{ backgroundColor: settings.primaryColor }}
                      className="px-4 py-2 rounded-xl text-white font-semibold"
                    >
                      Criar Playlist
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Following */}
      {activeTab === 'following' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {followedCreatorsList.map(creator => (
            <div key={creator.id} className="bg-[#181818] border border-neutral-800 rounded-2xl p-4 text-center space-y-3">
              <img
                src={creator.avatar}
                alt={creator.name}
                className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-neutral-700"
              />
              <div>
                <h4
                  onClick={() => setActivePage({ type: 'creator', slug: creator.slug })}
                  className="font-bold text-white text-sm hover:text-rose-400 cursor-pointer"
                >
                  {creator.name}
                </h4>
                <p className="text-[11px] text-neutral-400">{creator.subscribersCount.toLocaleString()} seguidores</p>
              </div>
              <button
                onClick={() => toggleFollowCreator(creator.id)}
                className="w-full py-1.5 rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-rose-500/10 hover:border-rose-500/40 text-neutral-300 hover:text-rose-400 text-xs font-semibold transition-colors"
              >
                Deixar de Seguir
              </button>
            </div>
          ))}

          {followedCreatorsList.length === 0 && (
            <div className="col-span-full py-16 text-center text-neutral-500 text-xs">
              Você ainda não segue nenhum criador oficial.
            </div>
          )}
        </div>
      )}

    </div>
  );
};
