import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VideoCard } from '../components/video/VideoCard';
import { Search, Filter, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import { VideoResolution } from '../types';

interface SearchViewProps {
  initialQuery?: string;
  initialFilter?: string;
}

export const SearchView: React.FC<SearchViewProps> = ({ initialQuery = '', initialFilter = '' }) => {
  const { videos, categories, creators, settings } = useApp();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCreator, setSelectedCreator] = useState<string>('all');
  const [selectedDuration, setSelectedDuration] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [selectedQuality, setSelectedQuality] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'views' | 'recent' | 'likes' | 'trending'>(() => {
    if (initialFilter === 'recentes') return 'recent';
    if (initialFilter === 'em_alta') return 'trending';
    return 'relevance';
  });
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  // Filter videos
  const filteredVideos = videos.filter(v => {
    // 1. Text Query
    if (query.trim()) {
      const q = query.toLowerCase();
      const matchTitle = v.title.toLowerCase().includes(q);
      const matchDesc = v.description.toLowerCase().includes(q);
      const matchTag = v.tags.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchTag) return false;
    }

    // 2. Category
    if (selectedCategory !== 'all' && v.categoryId !== selectedCategory) {
      return false;
    }

    // 3. Creator
    if (selectedCreator !== 'all' && v.creatorId !== selectedCreator) {
      return false;
    }

    // 4. Quality
    if (selectedQuality !== 'all' && v.resolution !== selectedQuality) {
      return false;
    }

    // 5. Duration
    if (selectedDuration === 'short' && v.duration > 600) return false; // <10 min
    if (selectedDuration === 'medium' && (v.duration < 600 || v.duration > 1500)) return false; // 10-25 min
    if (selectedDuration === 'long' && v.duration < 1500) return false; // >25 min

    return true;
  });

  // Sorting
  filteredVideos.sort((a, b) => {
    if (sortBy === 'views') return b.views - a.views;
    if (sortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'likes') return b.likes - a.likes;
    if (sortBy === 'trending') {
      const scoreA = a.views * 0.4 + a.likes * 2 + (a.retentionStats.completed * 3);
      const scoreB = b.views * 0.4 + b.likes * 2 + (b.retentionStats.completed * 3);
      return scoreB - scoreA;
    }
    return 0; // relevance / natural
  });

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedCreator('all');
    setSelectedDuration('all');
    setSelectedQuality('all');
    setSortBy('relevance');
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedCreator !== 'all' || selectedDuration !== 'all' || selectedQuality !== 'all' || sortBy !== 'relevance';

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      
      {/* Search Header Bar */}
      <div className="bg-[#181818] border border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              placeholder="Digite termos de busca..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-[#121212] border border-neutral-700 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500 transition-colors"
            />
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
          </div>

          <button
            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer w-full sm:w-auto justify-center ${
              showFilterDrawer || hasActiveFilters
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtros Avançados</span>
            {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-rose-500" />}
          </button>
        </div>

        {/* Filter Controls Row (Expandable) */}
        {showFilterDrawer && (
          <div className="pt-4 border-t border-neutral-800/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs animate-in fade-in duration-150">
            
            {/* Category */}
            <div>
              <label className="block text-neutral-400 font-semibold mb-1">Categoria</label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none"
              >
                <option value="all">Todas as Categorias</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Creator */}
            <div>
              <label className="block text-neutral-400 font-semibold mb-1">Criador / Perfil</label>
              <select
                value={selectedCreator}
                onChange={e => setSelectedCreator(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none"
              >
                <option value="all">Todos os Criadores</option>
                {creators.map(cr => (
                  <option key={cr.id} value={cr.id}>{cr.name}</option>
                ))}
              </select>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-neutral-400 font-semibold mb-1">Duração</label>
              <select
                value={selectedDuration}
                onChange={e => setSelectedDuration(e.target.value as any)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none"
              >
                <option value="all">Qualquer Duração</option>
                <option value="short">Curtos (&lt; 10 min)</option>
                <option value="medium">Médios (10 a 25 min)</option>
                <option value="long">Longos (&gt; 25 min)</option>
              </select>
            </div>

            {/* Quality */}
            <div>
              <label className="block text-neutral-400 font-semibold mb-1">Qualidade Mínima</label>
              <select
                value={selectedQuality}
                onChange={e => setSelectedQuality(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none"
              >
                <option value="all">Todas as Resoluções</option>
                <option value="4K">4K Ultra HD</option>
                <option value="1080p">1080p Full HD</option>
                <option value="720p">720p HD</option>
              </select>
            </div>

            {/* Sorting */}
            <div>
              <label className="block text-neutral-400 font-semibold mb-1">Ordenar Por</label>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none"
              >
                <option value="relevance">Mais Relevantes</option>
                <option value="recent">Mais Recentes</option>
                <option value="views">Mais Visualizados</option>
                <option value="likes">Mais Curtidos</option>
                <option value="trending">Em Alta (Trending)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <div className="col-span-full pt-2 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="text-xs text-rose-400 hover:underline font-medium"
                >
                  Limpar todos os filtros
                </button>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <div>
          <span>Encontrados <strong className="text-white">{filteredVideos.length}</strong> resultados</span>
          {query && <span> para &quot;<strong className="text-white">{query}</strong>&quot;</span>}
        </div>
      </div>

      {/* Grid of Results */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredVideos.map(video => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>

      {filteredVideos.length === 0 && (
        <div className="py-20 text-center space-y-3">
          <p className="text-neutral-400 text-sm font-semibold">Nenhum vídeo encontrado com estes critérios.</p>
          <button
            onClick={clearFilters}
            className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-semibold hover:bg-neutral-700"
          >
            Redefinir Filtros
          </button>
        </div>
      )}

    </div>
  );
};
