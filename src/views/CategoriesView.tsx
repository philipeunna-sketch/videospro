import React from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/video/VideoCard';
import { Folder, Film, ArrowLeft } from 'lucide-react';

interface CategoriesViewProps {
  selectedSlug?: string;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({ selectedSlug }) => {
  const { categories, videos, setActivePage } = useApp();

  const activeCategory = selectedSlug ? categories.find(c => c.slug === selectedSlug) : null;
  const filteredVideos = activeCategory
    ? videos.filter(v => v.categoryId === activeCategory.id)
    : [];

  if (activeCategory) {
    return (
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Category Header */}
        <div className="relative rounded-2xl overflow-hidden aspect-[21/6] min-h-[200px] bg-neutral-900 border border-neutral-800 shadow-xl flex items-end p-6 sm:p-10">
          <img
            src={activeCategory.image}
            alt={activeCategory.name}
            className="absolute inset-0 w-full h-full object-cover brightness-50"
          />
          <div className="relative z-10 space-y-2">
            <button
              onClick={() => setActivePage({ type: 'categories' })}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/60 hover:bg-black/90 text-neutral-300 hover:text-white text-xs font-semibold backdrop-blur-md mb-2 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Todas as Categorias</span>
            </button>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {activeCategory.name}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
              {activeCategory.description}
            </p>
            <div className="text-xs text-neutral-400 font-medium">
              {filteredVideos.length} vídeos catalogados nesta categoria
            </div>
          </div>
        </div>

        {/* Video Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-2">
          {filteredVideos.map(video => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>

        {filteredVideos.length === 0 && (
          <div className="py-16 text-center text-neutral-500 text-sm">
            Nenhum vídeo publicado nesta categoria até o momento.
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      <div className="flex items-center gap-3 pb-2 border-b border-neutral-800">
        <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500">
          <Folder className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Categorias de Conteúdo</h1>
          <p className="text-xs text-neutral-400">Explore produções organizadas por gênero e estética visual</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {categories.map(cat => {
          const count = videos.filter(v => v.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              onClick={() => setActivePage({ type: 'category', slug: cat.slug })}
              className="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 hover:border-neutral-600 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl"
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 brightness-60 group-hover:brightness-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-1">
                  {count} Vídeos
                </span>
                <h3 className="text-lg font-bold text-white group-hover:text-rose-400 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-neutral-300 line-clamp-2 mt-1 leading-snug">
                  {cat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
