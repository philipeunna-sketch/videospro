import React from 'react';
import { useApp } from '../../context/AppContext';
import { Home, Sparkles, Folder, Heart, User } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activePage, setActivePage, currentUser, setIsAuthModalOpen, settings } = useApp();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B0B0B]/98 backdrop-blur-md border-t border-neutral-800 lg:hidden px-2 py-1.5 flex items-center justify-around">
      <button
        onClick={() => setActivePage({ type: 'home' })}
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
          activePage.type === 'home' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
        }`}
      >
        <Home className="w-5 h-5" style={{ color: activePage.type === 'home' ? settings.primaryColor : undefined }} />
        <span>Início</span>
      </button>

      <button
        onClick={() => setActivePage({ type: 'shorts' })}
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
          activePage.type === 'shorts' ? 'text-rose-400 font-semibold' : 'text-neutral-400 hover:text-neutral-200'
        }`}
      >
        <Sparkles className="w-5 h-5" />
        <span>Shorts</span>
      </button>

      <button
        onClick={() => setActivePage({ type: 'categories' })}
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
          activePage.type === 'categories' || activePage.type === 'category' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
        }`}
      >
        <Folder className="w-5 h-5" style={{ color: activePage.type === 'categories' ? settings.primaryColor : undefined }} />
        <span>Categorias</span>
      </button>

      <button
        onClick={() => setActivePage({ type: 'account', tab: 'favorites' })}
        className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
          activePage.type === 'account' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
        }`}
      >
        <Heart className="w-5 h-5" />
        <span>Favoritos</span>
      </button>

      <button
        onClick={() => {
          if (currentUser) {
            setActivePage({ type: 'account', tab: 'profile' });
          } else {
            setIsAuthModalOpen(true);
          }
        }}
        className="flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium text-neutral-400 hover:text-neutral-200"
      >
        {currentUser ? (
          <img src={currentUser.avatar} alt="Perfil" className="w-5 h-5 rounded-full object-cover border border-neutral-700" />
        ) : (
          <User className="w-5 h-5" />
        )}
        <span>Conta</span>
      </button>
    </nav>
  );
};
