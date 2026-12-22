import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Film,
  Search,
  Plus,
  Play,
  Trash2,
  Edit,
  Eye,
  Heart,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Clock,
  X,
  Filter
} from 'lucide-react';
import { Video } from '../../../types';

interface VideosTabProps {
  onNavigateTab: (tab: any) => void;
}

export const VideosTab: React.FC<VideosTabProps> = ({ onNavigateTab }) => {
  const { videos, deleteVideo, updateVideo } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);

  // Edit Video Modal
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStatus, setEditStatus] = useState<'ready' | 'processing' | 'draft'>('ready');
  const [editFeatured, setEditFeatured] = useState(false);

  const filteredVideos = videos.filter(v => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchTitle = v.title.toLowerCase().includes(q);
      const matchDesc = v.description.toLowerCase().includes(q);
      const matchTags = v.tags.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchTags) return false;
    }
    if (statusFilter !== 'all' && v.status !== statusFilter) return false;
    return true;
  });

  const handleOpenEdit = (v: Video) => {
    setEditingVideo(v);
    setEditTitle(v.title);
    setEditDesc(v.description);
    setEditStatus(v.status as any);
    setEditFeatured(v.featured || false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo) return;
    updateVideo(editingVideo.id, {
      title: editTitle,
      description: editDesc,
      status: editStatus,
      featured: editFeatured
    });
    setEditingVideo(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja remover este vídeo do portal?')) {
      deleteVideo(id);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Catálogo de Vídeos</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
              {videos.length} títulos
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            Gerenciamento de títulos, metadados SEO, destaques e reprodução adaptativa
          </p>
        </div>

        <button
          onClick={() => onNavigateTab('upload')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-xs shadow-lg shadow-rose-950/40 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Vídeo</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#141414] p-3 rounded-2xl border border-neutral-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Pesquisar por título, tags ou palavras-chave..."
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
          >
            <option value="all">Status: Todos</option>
            <option value="ready">Pronto / Publicado</option>
            <option value="processing">Processando HLS</option>
            <option value="draft">Rascunho</option>
          </select>
        </div>
      </div>

      {/* Videos Table */}
      <div className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181818] border-b border-neutral-800 text-neutral-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Vídeo & Thumbnail</th>
                <th className="py-3 px-4">Duração & Formato</th>
                <th className="py-3 px-4">Métricas</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Destaque</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
              {filteredVideos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-neutral-500">
                    Nenhum vídeo encontrado para o filtro especificado.
                  </td>
                </tr>
              ) : (
                filteredVideos.map(v => (
                  <tr key={v.id} className="hover:bg-neutral-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 max-w-sm">
                        <div
                          onClick={() => setPreviewVideo(v)}
                          className="relative w-20 h-12 flex-shrink-0 rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900 group cursor-pointer"
                        >
                          <img
                            src={v.thumbnail}
                            alt={v.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-white text-xs truncate">{v.title}</p>
                          <p className="text-[11px] text-neutral-500 truncate">/{v.slug}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <span className="font-mono text-neutral-300">{v.durationFormatted}</span>
                        <div className="flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] font-bold text-neutral-400">
                            {v.resolution}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-0.5 text-[11px]">
                        <span className="text-white font-medium flex items-center gap-1">
                          <Eye className="w-3 h-3 text-neutral-500" />
                          {(v.views || 0).toLocaleString()} views
                        </span>
                        <span className="text-emerald-400 flex items-center gap-1">
                          <Heart className="w-3 h-3 text-rose-500" />
                          {(v.likes || 0).toLocaleString()} likes
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === 'ready'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : v.status === 'processing'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                            : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                        }`}
                      >
                        {v.status === 'ready' ? 'Publicado' : v.status === 'processing' ? 'Processando' : 'Rascunho'}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => updateVideo(v.id, { featured: !v.featured })}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors cursor-pointer ${
                          v.featured
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-neutral-800 text-neutral-500 hover:text-neutral-300'
                        }`}
                      >
                        {v.featured ? '★ Em Destaque' : 'Comum'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setPreviewVideo(v)}
                          className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                          title="Visualizar Reprodução"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(v)}
                          className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                          title="Editar Metadados"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(v.id)}
                          className="p-1.5 rounded-lg border border-neutral-700 bg-neutral-800 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                          title="Excluir Vídeo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PREVIEW VIDEO MODAL */}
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

      {/* EDIT VIDEO MODAL */}
      {editingVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#181818] border border-neutral-800 rounded-3xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit className="w-4 h-4 text-rose-500" />
                <span>Editar Vídeo</span>
              </h3>
              <button
                onClick={() => setEditingVideo(null)}
                className="text-neutral-500 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-400 font-semibold mb-1">Título do Vídeo</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  required
                  className="w-full bg-[#111111] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-400 font-semibold mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                  className="w-full bg-[#111111] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-400 font-semibold mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as any)}
                    className="w-full bg-[#111111] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="ready">Publicado / Pronto</option>
                    <option value="processing">Processando</option>
                    <option value="draft">Rascunho</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFeatured}
                      onChange={e => setEditFeatured(e.target.checked)}
                      className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
                    />
                    <span className="text-neutral-300 font-medium">Exibir no Destaque</span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
