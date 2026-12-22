import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Film,
  Play,
  Search,
  Filter,
  Trash2,
  ExternalLink,
  Sparkles,
  Upload,
  Youtube,
  Clock,
  Eye,
  CheckCircle2,
  X
} from 'lucide-react';
import { Video } from '../../../types';

interface VideoLibraryTabProps {
  onNavigateTab: (tab: any) => void;
}

export const VideoLibraryTab: React.FC<VideoLibraryTabProps> = ({ onNavigateTab }) => {
  const { videos, deleteVideo, updateVideo } = useApp();

  const [filterSource, setFilterSource] = useState<'all' | 'ia' | 'upload' | 'youtube'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);

  const filteredVideos = videos.filter(v => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      if (!v.title.toLowerCase().includes(q) && !v.tags.some(t => t.toLowerCase().includes(q))) {
        return false;
      }
    }

    if (filterSource === 'ia') {
      const isAI = v.tags.includes('ia') || v.slug.startsWith('ia-') || v.description.toLowerCase().includes('inteligência artificial');
      if (!isAI) return false;
    } else if (filterSource === 'youtube') {
      const isYT = v.videoUrl.includes('youtube') || v.previewUrl.includes('youtube');
      if (!isYT) return false;
    } else if (filterSource === 'upload') {
      const isAI = v.tags.includes('ia') || v.slug.startsWith('ia-');
      const isYT = v.videoUrl.includes('youtube');
      if (isAI || isYT) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Biblioteca de Vídeos</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
              {filteredVideos.length} mídias
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            Repositório unificado de transmissões, renders neurais e produções originais
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('upload')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-xs shadow-lg shadow-rose-950/40 cursor-pointer"
        >
          <Film className="w-4 h-4" />
          <span>Cadastrar Novo Vídeo</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#141414] p-3 rounded-2xl border border-neutral-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Filtrar por título, tags ou identificador..."
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Source Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#1A1A1A] border border-neutral-800">
          <button
            onClick={() => setFilterSource('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filterSource === 'all' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Todos ({videos.length})
          </button>
          <button
            onClick={() => setFilterSource('ia')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              filterSource === 'ia' ? 'bg-purple-600/30 text-purple-400 border border-purple-500/30' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Gerados por IA</span>
          </button>
          <button
            onClick={() => setFilterSource('upload')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              filterSource === 'upload' ? 'bg-rose-600/30 text-rose-400 border border-rose-500/30' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Uploads</span>
          </button>
          <button
            onClick={() => setFilterSource('youtube')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              filterSource === 'youtube' ? 'bg-red-600/30 text-red-400 border border-red-500/30' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Youtube className="w-3.5 h-3.5 text-red-500" />
            <span>YouTube</span>
          </button>
        </div>
      </div>

      {/* Videos Grid */}
      {filteredVideos.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141414] border border-neutral-800 text-center text-xs text-neutral-500">
          Nenhum vídeo encontrado para esta categoria de filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredVideos.map(v => {
            const isAI = v.tags.includes('ia') || v.slug.startsWith('ia-');
            return (
              <div
                key={v.id}
                className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 transition-all flex flex-col group"
              >
                <div
                  onClick={() => setPreviewVideo(v)}
                  className="aspect-video relative bg-black overflow-hidden cursor-pointer"
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>

                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[10px] text-white">
                    {v.durationFormatted}
                  </span>

                  <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-neutral-900/90 border border-neutral-700 text-[10px] font-bold text-rose-400">
                    {v.resolution}
                  </span>

                  {isAI && (
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-purple-600/90 text-white font-bold text-[10px] flex items-center gap-1 shadow">
                      <Sparkles className="w-3 h-3" /> IA
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between text-xs space-y-2">
                  <div>
                    <h4 className="font-bold text-white text-xs line-clamp-1 group-hover:text-rose-400 transition-colors">
                      {v.title}
                    </h4>
                    <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                      {v.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3 text-neutral-500" />
                        {(v.views || 0).toLocaleString()}
                      </span>
                      <span>·</span>
                      <span className={v.status === 'ready' ? 'text-emerald-400 font-bold' : 'text-neutral-500'}>
                        {v.status === 'ready' ? 'Pronto' : 'Rascunho'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateVideo(v.id, { status: v.status === 'ready' ? 'draft' : 'ready' })}
                        className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] text-neutral-300 cursor-pointer"
                        title="Alternar Status"
                      >
                        {v.status === 'ready' ? 'Despublicar' : 'Publicar'}
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Deseja excluir este vídeo?')) deleteVideo(v.id);
                        }}
                        className="p-1 hover:text-rose-400 cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Video Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#141414] border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl relative">
            <div className="p-4 bg-[#181818] border-b border-neutral-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm truncate pr-4">
                {previewVideo.title}
              </h3>
              <button
                onClick={() => setPreviewVideo(null)}
                className="text-neutral-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                src={previewVideo.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-4 text-xs text-neutral-400 flex items-center justify-between">
              <span>Resolução: <strong className="text-white">{previewVideo.resolution}</strong></span>
              <span>Duração: <strong className="text-white">{previewVideo.durationFormatted}</strong></span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
