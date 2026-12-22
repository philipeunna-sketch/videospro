import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Upload, CheckCircle2, Film, Image as ImageIcon, Sparkles, Loader2 } from 'lucide-react';
import { VideoResolution } from '../../types';

export const UploadModal: React.FC = () => {
  const {
    isUploadModalOpen,
    setIsUploadModalOpen,
    categories,
    creators,
    currentUser,
    addVideo,
    settings
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [creatorId, setCreatorId] = useState(creators[0]?.id || '');
  const [tagsInput, setTagsInput] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('15');
  const [resolution, setResolution] = useState<VideoResolution>('4K');
  const [isFeatured, setIsFeatured] = useState(false);
  const [allowComments, setAllowComments] = useState(true);

  // Upload/Processing pipeline simulation states: 'idle' | 'uploading' | 'processing' | 'ready'
  const [processState, setProcessState] = useState<'idle' | 'uploading' | 'processing' | 'ready'>('idle');
  const [progressPercent, setProgressPercent] = useState(0);

  if (!isUploadModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Start simulated asynchronous transcoding pipeline
    setProcessState('uploading');
    setProgressPercent(15);

    setTimeout(() => {
      setProgressPercent(45);
      setProcessState('processing');
    }, 1200);

    setTimeout(() => {
      setProgressPercent(80);
    }, 2400);

    setTimeout(() => {
      setProgressPercent(100);
      setProcessState('ready');

      const parsedDuration = parseInt(durationMinutes, 10) * 60 || 900;
      const formattedDuration = `${Math.floor(parsedDuration / 60)}:00`;
      const generatedSlug = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      const parsedTags = tagsInput
        ? tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
        : ['lancamento', 'hd', 'exclusivo'];

      // Final video source fallback if empty
      const finalThumb = thumbnailUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1000&auto=format&fit=crop&q=80';
      const finalVideo = videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4';

      addVideo({
        slug: `${generatedSlug}-${Date.now().toString().slice(-4)}`,
        title,
        description,
        categoryId: categoryId || categories[0]?.id,
        creatorId: creatorId || creators[0]?.id,
        tags: parsedTags,
        thumbnail: finalThumb,
        previewUrl: finalVideo,
        videoUrl: finalVideo,
        variants: [
          { resolution: '4K', url: finalVideo, bitrateKbps: 18000 },
          { resolution: '1080p', url: finalVideo, bitrateKbps: 6000 },
          { resolution: '720p', url: finalVideo, bitrateKbps: 3000 }
        ],
        duration: parsedDuration,
        durationFormatted: formattedDuration,
        resolution,
        status: 'ready',
        featured: isFeatured,
        allowComments,
        seoTitle: `${title} - Assistir em ${resolution}`,
        seoDescription: description.slice(0, 150)
      });

      setTimeout(() => {
        // Reset and close
        setProcessState('idle');
        setProgressPercent(0);
        setTitle('');
        setDescription('');
        setTagsInput('');
        setThumbnailUrl('');
        setVideoUrl('');
        setIsUploadModalOpen(false);
      }, 1500);

    }, 3800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="max-w-2xl w-full bg-[#181818] border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-200 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Publicar Novo Vídeo</h3>
              <p className="text-xs text-neutral-400">Processamento de mídia com HLS e multi-bitrate automático</p>
            </div>
          </div>
          <button
            onClick={() => setIsUploadModalOpen(false)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Processing State Feedback */}
        {processState !== 'idle' ? (
          <div className="py-12 px-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
              {processState === 'ready' ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              ) : (
                <Loader2 className="w-8 h-8 animate-spin" />
              )}
            </div>

            <div>
              <h4 className="text-base font-bold text-white">
                {processState === 'uploading' && 'Enviando original para armazenamento de objetos compatível com S3/R2...'}
                {processState === 'processing' && 'Transcodificando variantes HLS e gerando thumbnails 4K...'}
                {processState === 'ready' && 'Vídeo processado e publicado com sucesso!'}
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                {processState === 'processing' ? 'FFmpeg multi-threading em cluster desacoplado.' : 'Sincronizando com catálogo do portal.'}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden max-w-md mx-auto">
              <div
                className="bg-rose-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] font-mono text-neutral-400">{progressPercent}% concluído</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            {/* Title */}
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Título do Vídeo *</label>
              <input
                type="text"
                required
                placeholder="Ex: Sessão Noturna em 4K - Ritmo & Iluminação"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Descrição Detalhada</label>
              <textarea
                rows={3}
                placeholder="Detalhes sobre a produção, equipamentos utilizados, direção artística..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Category & Creator */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Categoria Principal</label>
                <select
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Perfil / Criador</label>
                <select
                  value={creatorId}
                  onChange={e => setCreatorId(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                >
                  {creators.map(cr => (
                    <option key={cr.id} value={cr.id}>{cr.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resolution & Estimated Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Resolução Máxima</label>
                <select
                  value={resolution}
                  onChange={e => setResolution(e.target.value as VideoResolution)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="4K">4K Ultra HD (2160p)</option>
                  <option value="1440p">Quad HD (1440p)</option>
                  <option value="1080p">Full HD (1080p)</option>
                  <option value="720p">HD (720p)</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Duração Estimada (Minutos)</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Tags (separadas por vírgula)</label>
              <input
                type="text"
                placeholder="4k, cinema, neon, estúdio, ensaio"
                value={tagsInput}
                onChange={e => setTagsInput(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Custom URLs or Storage Mock */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-300 font-semibold mb-1">URL da Thumbnail (Opcional)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={thumbnailUrl}
                  onChange={e => setThumbnailUrl(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">URL do Vídeo / HLS Stream (Opcional)</label>
                <input
                  type="url"
                  placeholder="https://...mp4 ou .m3u8"
                  value={videoUrl}
                  onChange={e => setVideoUrl(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="pt-2 flex flex-wrap items-center gap-6 text-neutral-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={e => setIsFeatured(e.target.checked)}
                  className="rounded border-neutral-700 accent-rose-500 w-4 h-4"
                />
                <span>Destacar na Página Inicial</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowComments}
                  onChange={e => setAllowComments(e.target.checked)}
                  className="rounded border-neutral-700 accent-rose-500 w-4 h-4"
                />
                <span>Permitir Comentários</span>
              </label>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-neutral-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-neutral-700 text-neutral-300 hover:bg-neutral-800 font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="px-5 py-2.5 rounded-xl text-white font-semibold flex items-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-lg"
              >
                <Upload className="w-4 h-4" />
                <span>Iniciar Envio & Transcodificação</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
