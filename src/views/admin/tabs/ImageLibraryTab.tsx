import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Image as ImageIcon,
  Search,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  Plus,
  RefreshCw,
  X,
  Filter,
  Sparkles
} from 'lucide-react';
import { AIGeneratedImage } from '../../../types';

interface ImageLibraryTabProps {
  onNavigateTab: (tab: any) => void;
}

export const ImageLibraryTab: React.FC<ImageLibraryTabProps> = ({ onNavigateTab }) => {
  const { refreshAdminMetrics } = useApp();

  const [images, setImages] = useState<AIGeneratedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formatFilter, setFormatFilter] = useState('all');
  const [selectedImage, setSelectedImage] = useState<AIGeneratedImage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/images');
      if (res.ok) {
        const data = await res.json();
        setImages(data);
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja remover esta imagem da biblioteca?')) return;
    try {
      const res = await fetch(`/api/ai/images/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setImages(prev => prev.filter(img => img.id !== id));
        if (selectedImage?.id === id) setSelectedImage(null);
        refreshAdminMetrics();
      }
    } catch {}
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredImages = images.filter(img => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      if (!img.prompt.toLowerCase().includes(q) && !img.name.toLowerCase().includes(q)) return false;
    }
    if (formatFilter !== 'all' && img.format !== formatFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Biblioteca de Imagens</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
              {images.length} salvas
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            Repositório de capas, thumbnails e artes geradas por inteligência artificial
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('ai_images')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-xs shadow-lg shadow-amber-950/40 transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Gerar Nova Imagem</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#141414] p-3 rounded-2xl border border-neutral-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por descrição ou palavras-chave..."
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={formatFilter}
            onChange={e => setFormatFilter(e.target.value)}
            className="bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="all">Formato: Todos</option>
            <option value="16:9">16:9 (Thumbnails)</option>
            <option value="1:1">1:1 (Quadradas)</option>
            <option value="9:16">9:16 (Shorts/Mobile)</option>
          </select>

          <button
            onClick={fetchImages}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-neutral-800 text-neutral-400 hover:text-white"
            title="Atualizar Biblioteca"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid */}
      {filteredImages.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#141414] border border-neutral-800 text-center text-xs text-neutral-500 space-y-2">
          <ImageIcon className="w-8 h-8 mx-auto text-neutral-600 mb-2" />
          <p>Nenhuma imagem encontrada na biblioteca.</p>
          <button
            onClick={() => onNavigateTab('ai_images')}
            className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline"
          >
            Gerar primeira imagem com IA →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredImages.map(img => (
            <div
              key={img.id}
              className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all group flex flex-col"
            >
              <div
                onClick={() => setSelectedImage(img)}
                className={`relative bg-black overflow-hidden cursor-pointer ${
                  img.format === '16:9' ? 'aspect-video' : img.format === '9:16' ? 'aspect-[9/16]' : 'aspect-square'
                }`}
              >
                <img
                  src={img.imageUrl}
                  alt={img.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-bold text-white border border-neutral-700">
                  {img.format}
                </span>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between text-xs space-y-2">
                <p className="text-neutral-300 font-medium line-clamp-2 text-[11px] leading-relaxed">
                  &quot;{img.prompt}&quot;
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-neutral-800/60 text-[10px] text-neutral-400">
                  <span>{img.style || 'Cinematográfico'}</span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyUrl(img.imageUrl, img.id)}
                      className="p-1 hover:text-white rounded transition-colors cursor-pointer"
                      title="Copiar URL"
                    >
                      {copiedId === img.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleDelete(img.id)}
                      className="p-1 hover:text-rose-400 rounded transition-colors cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#141414] border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl relative">
            <div className="p-4 bg-[#181818] border-b border-neutral-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">
                Detalhes da Imagem Sintetizada
              </h3>
              <button
                onClick={() => setSelectedImage(null)}
                className="text-neutral-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[60vh] bg-black flex items-center justify-center p-2">
              <img
                src={selectedImage.imageUrl}
                alt="Enlarged"
                className="max-h-[55vh] object-contain rounded-xl"
              />
            </div>

            <div className="p-5 bg-[#181818] border-t border-neutral-800 space-y-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-neutral-500">Prompt Original:</span>
                <p className="text-neutral-200 mt-0.5 leading-relaxed font-serif text-sm">
                  &quot;{selectedImage.prompt}&quot;
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-neutral-800 text-[11px] text-neutral-400">
                <div>
                  Proporção: <strong className="text-white">{selectedImage.format}</strong> · Resolução: <strong className="text-white">{selectedImage.resolution}</strong> · Provedor: <strong className="text-white">{selectedImage.provider}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyUrl(selectedImage.imageUrl, selectedImage.id)}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar URL</span>
                  </button>
                  <button
                    onClick={() => handleDelete(selectedImage.id)}
                    className="px-3 py-1.5 rounded-xl bg-rose-600/20 text-rose-400 hover:bg-rose-600 hover:text-white font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
