import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Compass,
  Clock,
  Flame,
  Folder,
  Users,
  Sparkles,
  Heart,
  History,
  Bookmark,
  Shield,
  FileText,
  AlertTriangle,
  HelpCircle,
  Upload,
  Settings
} from 'lucide-react';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({ isOpen, onClose }) => {
  const {
    activePage,
    setActivePage,
    categories,
    creators,
    currentUser,
    settings,
    setIsUploadModalOpen
  } = useApp();

  if (!isOpen) return null;

  const navigateTo = (page: Parameters<typeof setActivePage>[0]) => {
    setActivePage(page);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer content */}
      <div className="relative w-72 sm:w-80 max-w-full bg-[#141414] border-r border-neutral-800 h-full flex flex-col z-10 shadow-2xl animate-in slide-in-from-left duration-200 overflow-y-auto">
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {settings.logoImageUrl ? (
              <img
                src={settings.logoImageUrl}
                alt={settings.siteName || 'Logotipo'}
                className="h-7 max-h-7 max-w-[130px] object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            ) : (
              <div
                style={{ backgroundColor: settings.primaryColor }}
                className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-sm"
              >
                V
              </div>
            )}
            <span className="font-extrabold text-white tracking-tight">{settings.logoText || 'VORTEX STREAM'}</span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Action CTA inside drawer */}
        <div className="p-4 border-b border-neutral-800/60">
          <button
            onClick={() => {
              setIsUploadModalOpen(true);
              onClose();
            }}
            style={{ backgroundColor: settings.primaryColor }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white shadow-md hover:brightness-110 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Enviar Vídeo Novo</span>
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 p-3 space-y-6 text-xs text-neutral-300">
          
          {/* Main Exploratory */}
          <div>
            <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-3 mb-2">
              Explorar
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo({ type: 'home' })}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors ${
                  activePage.type === 'home' ? 'bg-neutral-800/90 text-white font-semibold' : ''
                }`}
              >
                <Compass className="w-4 h-4 text-rose-500" />
                <span>Início</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'search', query: '', filter: 'recentes' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors"
              >
                <Clock className="w-4 h-4 text-amber-500" />
                <span>Novos Lançamentos</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'search', query: '', filter: 'em_alta' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors"
              >
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Vídeos Em Alta</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'shorts' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 text-rose-400 font-medium transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Vídeos Curtos (9:16)</span>
              </button>
            </div>
          </div>

          {/* Categorias Principais */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
                Categorias
              </span>
              <button
                onClick={() => navigateTo({ type: 'categories' })}
                className="text-[10px] text-neutral-400 hover:text-white"
              >
                Ver todas ({categories.length})
              </button>
            </div>
            <div className="space-y-0.5">
              {categories.slice(0, 6).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => navigateTo({ type: 'category', slug: cat.slug })}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Folder className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </div>
                  <span className="text-[10px] text-neutral-500">{cat.videoCount}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Criadores em Destaque */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">
                Criadores
              </span>
              <button
                onClick={() => navigateTo({ type: 'creators' })}
                className="text-[10px] text-neutral-400 hover:text-white"
              >
                Ver todos
              </button>
            </div>
            <div className="space-y-1">
              {creators.slice(0, 4).map(cr => (
                <button
                  key={cr.id}
                  onClick={() => navigateTo({ type: 'creator', slug: cr.slug })}
                  className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-neutral-800 transition-colors"
                >
                  <img src={cr.avatar} alt={cr.name} className="w-6 h-6 rounded-full object-cover border border-neutral-700" />
                  <span className="truncate font-medium text-white">{cr.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Biblioteca do Usuário */}
          <div>
            <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-3 mb-2">
              Biblioteca
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo({ type: 'account', tab: 'favorites' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors"
              >
                <Heart className="w-4 h-4 text-neutral-400" />
                <span>Favoritos</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'account', tab: 'history' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors"
              >
                <History className="w-4 h-4 text-neutral-400" />
                <span>Histórico</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'account', tab: 'watch_later' })}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-neutral-800 transition-colors"
              >
                <Bookmark className="w-4 h-4 text-neutral-400" />
                <span>Assistir Mais Tarde</span>
              </button>
            </div>
          </div>

          {/* Administração (quando aplicável) */}
          {(currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'ADMIN' || currentUser?.role === 'MODERATOR') && (
            <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800">
              <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Controle Administrativo
              </div>
              <button
                onClick={() => navigateTo({ type: 'admin', subTab: 'dashboard' })}
                className="w-full flex items-center justify-between py-1.5 px-2 text-xs font-semibold text-white hover:text-rose-400"
              >
                <span>Acessar Painel /admin</span>
                <span>→</span>
              </button>
            </div>
          )}

          {/* Compliance & Links Institucionais */}
          <div className="pt-2 border-t border-neutral-800/80">
            <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-3 mb-2">
              Legal & Compliance 18+
            </div>
            <div className="space-y-0.5 text-neutral-400">
              <button
                onClick={() => navigateTo({ type: 'institutional', page: 'termos' })}
                className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-neutral-800 hover:text-white transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Termos e 2257</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'institutional', page: 'dmca' })}
                className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-neutral-800 hover:text-white transition-colors"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Direitos Autorais (DMCA)</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'institutional', page: 'remocao' })}
                className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-neutral-800 hover:text-white transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Solicitação de Remoção</span>
              </button>

              <button
                onClick={() => navigateTo({ type: 'institutional', page: 'contato' })}
                className="w-full flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-neutral-800 hover:text-white transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Suporte & Contato</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
