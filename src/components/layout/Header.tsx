import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Upload,
  Heart,
  History,
  User as UserIcon,
  Menu,
  Shield,
  X,
  Flame,
  Clock,
  Sparkles,
  Folder,
  Users,
  Compass,
  Film
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const {
    settings,
    currentUser,
    setCurrentUser,
    activePage,
    setActivePage,
    videos,
    categories,
    creators,
    setIsAuthModalOpen,
    setIsUploadModalOpen,
    isAdminAuthenticated
  } = useApp();

  const [searchInput, setSearchInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Close suggestions or dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter dynamic suggestions based on searchInput
  const normalizedQuery = searchInput.trim().toLowerCase();
  const suggestedVideos = normalizedQuery
    ? videos.filter(v =>
        v.title.toLowerCase().includes(normalizedQuery) ||
        v.description.toLowerCase().includes(normalizedQuery) ||
        v.tags.some(t => t.toLowerCase().includes(normalizedQuery))
      ).slice(0, 4)
    : [];

  const suggestedCategories = normalizedQuery
    ? categories.filter(c => c.name.toLowerCase().includes(normalizedQuery)).slice(0, 3)
    : [];

  const suggestedCreators = normalizedQuery
    ? creators.filter(cr => cr.name.toLowerCase().includes(normalizedQuery)).slice(0, 2)
    : [];

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchInput.trim()) {
      setActivePage({ type: 'search', query: searchInput.trim() });
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (action: () => void) => {
    action();
    setShowSuggestions(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0B0B]/95 backdrop-blur-md border-b border-neutral-800/80 transition-colors">
      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
        
        {/* Left: Mobile Menu Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Menu Principal"
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => setActivePage({ type: 'home' })}
            className="flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"
          >
            {settings.logoImageUrl ? (
              <img
                src={settings.logoImageUrl}
                alt={settings.siteName || 'Logotipo'}
                className="h-8 max-h-8 max-w-[160px] sm:max-w-[200px] object-contain group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <div
                style={{ backgroundColor: settings.primaryColor }}
                className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-white text-base tracking-tighter shadow-md group-hover:scale-105 transition-transform"
              >
                V
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-1">
                {settings.logoText || 'VORTEX'}
                <span style={{ color: settings.primaryColor }} className="text-xs font-semibold uppercase px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700">
                  STREAM
                </span>
              </span>
            </div>
          </button>
        </div>

        {/* Center: Global Search with Live AJAX Dropdown */}
        <div ref={searchContainerRef} className="flex-1 max-w-2xl relative mx-2">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Buscar vídeos, criadores, tags ou categorias..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-[#181818] hover:bg-[#1E1E1E] focus:bg-[#1C1C1C] border border-neutral-800 focus:border-rose-500/80 rounded-full py-2 pl-10 pr-20 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none transition-all duration-150 shadow-inner"
              />
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 pointer-events-none" />

              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-12 text-neutral-500 hover:text-neutral-300 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="absolute right-1 px-3 py-1.5 rounded-full text-xs font-medium text-white hover:brightness-110 transition-all cursor-pointer"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Real-time AJAX Suggestions Dropdown */}
          {showSuggestions && normalizedQuery.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#1A1A1A] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in-50 duration-150">
              
              {/* Categorias encontradas */}
              {suggestedCategories.length > 0 && (
                <div className="p-3 border-b border-neutral-800/80">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Folder className="w-3 h-3 text-neutral-500" /> Categorias
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedCategories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => handleSelectSuggestion(() => setActivePage({ type: 'category', slug: cat.slug }))}
                        className="px-2.5 py-1 text-xs rounded-lg bg-neutral-800/70 hover:bg-neutral-700 text-neutral-200 hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        <span>{cat.name}</span>
                        <span className="text-neutral-500 text-[10px]">({cat.videoCount})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Criadores encontrados */}
              {suggestedCreators.length > 0 && (
                <div className="p-3 border-b border-neutral-800/80">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Users className="w-3 h-3 text-neutral-500" /> Perfis & Criadores
                  </div>
                  <div className="space-y-1">
                    {suggestedCreators.map(cr => (
                      <button
                        key={cr.id}
                        onClick={() => handleSelectSuggestion(() => setActivePage({ type: 'creator', slug: cr.slug }))}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-800/80 text-left transition-colors"
                      >
                        <img src={cr.avatar} alt={cr.name} className="w-8 h-8 rounded-full object-cover border border-neutral-700" />
                        <div>
                          <div className="text-xs font-semibold text-white flex items-center gap-1">
                            {cr.name}
                            {cr.isVerified && <span className="text-[10px] text-blue-400">✓</span>}
                          </div>
                          <div className="text-[11px] text-neutral-400">{cr.subscribersCount.toLocaleString()} seguidores</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Vídeos encontrados */}
              {suggestedVideos.length > 0 ? (
                <div className="p-3">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Film className="w-3 h-3 text-neutral-500" /> Vídeos Sugeridos
                  </div>
                  <div className="space-y-1.5">
                    {suggestedVideos.map(vid => (
                      <button
                        key={vid.id}
                        onClick={() => handleSelectSuggestion(() => setActivePage({ type: 'video', slug: vid.slug }))}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-800/80 text-left transition-colors group"
                      >
                        <img src={vid.thumbnail} alt={vid.title} className="w-16 h-10 rounded-lg object-cover border border-neutral-800 group-hover:border-neutral-600 transition-colors" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate group-hover:text-rose-400 transition-colors">{vid.title}</p>
                          <p className="text-[11px] text-neutral-500 truncate">{vid.durationFormatted} · {vid.resolution} · {vid.views.toLocaleString()} views</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                suggestedCategories.length === 0 && suggestedCreators.length === 0 && (
                  <div className="p-6 text-center text-xs text-neutral-500">
                    Nenhum resultado direto. Pressione <span className="text-white font-medium">Enter</span> para ver busca completa.
                  </div>
                )
              )}

              {/* Ver todos os resultados */}
              <button
                onClick={() => handleSelectSuggestion(() => setActivePage({ type: 'search', query: searchInput.trim() }))}
                className="w-full py-2.5 px-4 bg-neutral-900/90 hover:bg-neutral-800 text-center text-xs font-medium text-neutral-300 hover:text-white border-t border-neutral-800 transition-colors flex items-center justify-center gap-2"
              >
                <span>Ver todos os resultados para &quot;{searchInput}&quot;</span>
                <span className="text-neutral-500">→</span>
              </button>
            </div>
          )}
        </div>

        {/* Right Section: Upload, Navigation Shortcuts & User Account */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          
          {/* Direct link to Upload */}
          <button
            onClick={() => setIsUploadModalOpen(true)}
            style={{ backgroundColor: settings.primaryColor }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Enviar</span>
          </button>

          {/* Quick Shortcuts: Favoritos & Histórico */}
          <button
            onClick={() => setActivePage({ type: 'account', tab: 'favorites' })}
            title="Favoritos"
            className="p-2 rounded-xl text-neutral-400 hover:text-rose-400 hover:bg-neutral-800/80 transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActivePage({ type: 'account', tab: 'history' })}
            title="Histórico de reprodução"
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800/80 transition-colors cursor-pointer"
          >
            <History className="w-4 h-4" />
          </button>

          {/* Admin Switcher Button if Admin */}
          {(currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'ADMIN' || currentUser?.role === 'MODERATOR') && (
            <button
              onClick={() => setActivePage({ type: 'admin', subTab: 'dashboard' })}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                activePage.type === 'admin'
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-700'
              }`}
              title="Painel Administrativo"
            >
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden md:inline">Admin</span>
            </button>
          )}

          {/* User Profile or Login */}
          <div ref={userDropdownRef} className="relative">
            {currentUser ? (
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1 rounded-full border border-neutral-700 hover:border-neutral-500 transition-colors cursor-pointer"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
              </button>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-neutral-400" />
                <span>Entrar</span>
              </button>
            )}

            {/* User Dropdown */}
            {showUserDropdown && currentUser && (
              <div className="absolute right-0 mt-2 w-56 bg-[#1A1A1A] border border-neutral-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in-50 duration-150">
                <div className="p-2 border-b border-neutral-800 mb-1">
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-neutral-400 truncate">@{currentUser.username}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-neutral-800 text-rose-400 border border-neutral-700">
                    {currentUser.role}
                  </span>
                </div>

                <div className="space-y-0.5 text-xs text-neutral-300">
                  <button
                    onClick={() => {
                      setActivePage({ type: 'account', tab: 'profile' });
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4 text-neutral-400" /> Meu Perfil
                  </button>

                  <button
                    onClick={() => {
                      setActivePage({ type: 'account', tab: 'favorites' });
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <Heart className="w-4 h-4 text-neutral-400" /> Favoritos
                  </button>

                  <button
                    onClick={() => {
                      setActivePage({ type: 'account', tab: 'history' });
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <History className="w-4 h-4 text-neutral-400" /> Histórico
                  </button>

                  <button
                    onClick={() => {
                      setActivePage({ type: 'account', tab: 'playlists' });
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-neutral-800 flex items-center gap-2"
                  >
                    <Folder className="w-4 h-4 text-neutral-400" /> Minhas Playlists
                  </button>

                  {(isAdminAuthenticated || (currentUser && (currentUser.role === 'SUPER_ADMIN' || currentUser.role === 'ADMIN' || currentUser.role === 'MODERATOR'))) && (
                    <button
                      onClick={() => {
                        if (isAdminAuthenticated) {
                          setActivePage({ type: 'admin', subTab: 'dashboard' });
                        } else {
                          setActivePage({ type: 'admin_login' });
                        }
                        setShowUserDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-neutral-800 text-rose-400 flex items-center gap-2 font-medium cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-rose-500" /> Painel Admin
                    </button>
                  )}

                  <div className="border-t border-neutral-800 my-1" />

                  <button
                    onClick={() => {
                      setCurrentUser(null);
                      setShowUserDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-500/10 text-rose-400"
                  >
                    Sair da Conta
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Secondary Fast Sub-Nav for Desktop */}
      <div className="hidden lg:flex items-center gap-6 px-6 h-10 border-t border-neutral-800/40 bg-[#0E0E0E]/90 text-xs font-medium text-neutral-400 overflow-x-auto">
        <button
          onClick={() => setActivePage({ type: 'home' })}
          className={`hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activePage.type === 'home' ? 'text-white font-semibold' : ''
          }`}
        >
          <Compass className="w-3.5 h-3.5" /> Início
        </button>

        <button
          onClick={() => setActivePage({ type: 'search', query: '', filter: 'recentes' })}
          className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Clock className="w-3.5 h-3.5" /> Novos
        </button>

        <button
          onClick={() => setActivePage({ type: 'search', query: '', filter: 'em_alta' })}
          className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Flame className="w-3.5 h-3.5 text-amber-500" /> Em Alta
        </button>

        <button
          onClick={() => setActivePage({ type: 'shorts' })}
          className={`hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activePage.type === 'shorts' ? 'text-rose-400 font-semibold' : ''
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-rose-500" /> Vídeos Curtos (9:16)
        </button>

        <button
          onClick={() => setActivePage({ type: 'categories' })}
          className={`hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activePage.type === 'categories' ? 'text-white font-semibold' : ''
          }`}
        >
          <Folder className="w-3.5 h-3.5" /> Categorias
        </button>

        <button
          onClick={() => setActivePage({ type: 'creators' })}
          className={`hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activePage.type === 'creators' ? 'text-white font-semibold' : ''
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Criadores
        </button>

        <button
          onClick={() => setActivePage({ type: 'account', tab: 'favorites' })}
          className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Heart className="w-3.5 h-3.5" /> Favoritos
        </button>

        <button
          onClick={() => setActivePage({ type: 'account', tab: 'history' })}
          className="hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <History className="w-3.5 h-3.5" /> Histórico
        </button>
      </div>
    </header>
  );
};
