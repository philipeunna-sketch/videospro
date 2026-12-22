import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Upload,
  Film,
  Sparkles,
  Youtube,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Folder,
  Users,
  Sliders,
  Tag,
  Link as LinkIcon
} from 'lucide-react';
import { VideoResolution } from '../../../types';

interface AddVideoTabProps {
  onSuccess: () => void;
}

export const AddVideoTab: React.FC<AddVideoTabProps> = ({ onSuccess }) => {
  const { categories, creators, addVideo } = useApp();

  const [sourceType, setSourceType] = useState<'upload' | 'youtube' | 'url'>('upload');

  // Video Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('4k, exclusivo, streaming');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [creatorId, setCreatorId] = useState(creators[0]?.id || '');
  const [resolution, setResolution] = useState<VideoResolution>('4K');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [duration, setDuration] = useState(1200);
  const [durationFormatted, setDurationFormatted] = useState('20:00');
  const [featured, setFeatured] = useState(true);
  const [allowComments, setAllowComments] = useState(true);

  // YouTube Fetcher state
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [ytLoading, setYtLoading] = useState(false);
  const [ytFeedback, setYtFeedback] = useState<string | null>(null);

  // File Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  // AI Copilot state
  const [aiGenerating, setAiGenerating] = useState<'title' | 'description' | 'tags' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle YouTube Fetch
  const handleFetchYoutube = async () => {
    if (!youtubeUrl.trim()) return;
    setYtLoading(true);
    setYtFeedback(null);
    try {
      const res = await fetch('/api/youtube/fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: youtubeUrl.trim() })
      });
      const data = await res.json();
      if (res.ok) {
        setTitle(data.title || title);
        setDescription(data.description || description);
        if (Array.isArray(data.tags) && data.tags.length > 0) {
          setTagsInput(data.tags.join(', '));
        }
        if (data.thumbnail) {
          setThumbnailUrl(data.thumbnail);
        }
        if (data.durationFormatted) {
          setDurationFormatted(data.durationFormatted);
          setDuration(data.durationSeconds || 600);
        }
        setVideoUrl(`https://www.youtube.com/watch?v=${data.id}`);
        setYtFeedback(`Dados importados do YouTube com sucesso: "${data.title}"`);
      } else {
        setErrorMessage(data.error || 'Não foi possível extrair dados do vídeo do YouTube.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao conectar ao extrator do YouTube.');
    } finally {
      setYtLoading(false);
    }
  };

  // Handle Direct File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setUploading(true);
    setUploadProgress(20);

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadProgress(60);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setVideoUrl(data.url);
        setUploadProgress(100);
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
        }
      } else {
        setErrorMessage(data.error || 'Erro no envio do arquivo.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Falha no upload do arquivo.');
    } finally {
      setUploading(false);
    }
  };

  // AI Copilot Generator
  const handleGenerateAI = async (type: 'title' | 'description' | 'tags') => {
    setAiGenerating(type);
    setErrorMessage('');
    try {
      const promptContext = title || description || 'Vídeo de alta produção audiovisual em 4K';
      const res = await fetch('/api/ai/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptContext, type })
      });
      const data = await res.json();
      if (res.ok && data.text) {
        if (type === 'title') setTitle(data.text);
        if (type === 'description') setDescription(data.text);
        if (type === 'tags') setTagsInput(data.text);
      } else {
        setErrorMessage(data.error || 'Erro ao consultar IA.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Falha ao contatar serviço de IA.');
    } finally {
      setAiGenerating(null);
    }
  };

  // Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Informe o título do vídeo.');
      return;
    }

    const effectiveVideoUrl =
      videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
    const effectiveThumb =
      thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1000&auto=format&fit=crop&q=80';
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

    const tagsArray = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    setIsSubmitting(true);

    try {
      addVideo({
        slug,
        title: title.trim(),
        description: description.trim() || 'Produção audiovisual em alta definição.',
        categoryId: categoryId || categories[0]?.id || 'cat-1',
        creatorId: creatorId || creators[0]?.id || 'creator-1',
        tags: tagsArray,
        thumbnail: effectiveThumb,
        previewUrl: effectiveVideoUrl,
        videoUrl: effectiveVideoUrl,
        variants: [
          { resolution: '4K', url: effectiveVideoUrl, bitrateKbps: 18000 },
          { resolution: '1080p', url: effectiveVideoUrl, bitrateKbps: 6000 }
        ],
        duration,
        durationFormatted,
        resolution,
        status: 'ready',
        featured,
        allowComments,
        seoTitle: `${title} - Streaming Ultra HD`,
        seoDescription: description || `Assista ${title} em alta resolução 4K no portal.`
      });

      setFeedbackSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || 'Erro ao publicar vídeo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="pb-3 border-b border-neutral-800/80">
        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Adicionar Vídeo ao Portal</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            NOVO CADASTRO
          </span>
        </h2>
        <p className="text-xs text-neutral-400">
          Suporte para upload direto, importação de metadados do YouTube e copiloto de redação com IA
        </p>
      </div>

      {/* Error & Success Alerts */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {feedbackSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
          <span>Vídeo cadastrado com sucesso! Redirecionando para a biblioteca...</span>
        </div>
      )}

      {/* Source Selector Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#141414] border border-neutral-800 w-fit">
        <button
          type="button"
          onClick={() => setSourceType('upload')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            sourceType === 'upload'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload de Arquivo</span>
        </button>

        <button
          type="button"
          onClick={() => setSourceType('youtube')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            sourceType === 'youtube'
              ? 'bg-red-600 text-white shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Youtube className="w-4 h-4" />
          <span>Importar do YouTube</span>
        </button>

        <button
          type="button"
          onClick={() => setSourceType('url')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            sourceType === 'url'
              ? 'bg-neutral-800 text-white shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <LinkIcon className="w-4 h-4" />
          <span>URL Externa / HLS</span>
        </button>
      </div>

      {/* SOURCE 1: YOUTUBE IMPORTER */}
      {sourceType === 'youtube' && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/20 to-neutral-900 border border-red-500/30 space-y-3">
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-wider">
            <Youtube className="w-4 h-4" />
            <span>Extrator de Metadados YouTube Data API</span>
          </div>
          <p className="text-xs text-neutral-300">
            Cole o link de qualquer vídeo do YouTube para extrair automaticamente título, descrição, tags, duração e thumbnail em alta resolução.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={youtubeUrl}
              onChange={e => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 bg-[#111111] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
            />
            <button
              type="button"
              onClick={handleFetchYoutube}
              disabled={ytLoading}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {ytLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Importar Dados</span>
            </button>
          </div>
          {ytFeedback && (
            <p className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{ytFeedback}</span>
            </p>
          )}
        </div>
      )}

      {/* SOURCE 2: FILE UPLOAD */}
      {sourceType === 'upload' && (
        <div className="p-6 rounded-2xl bg-[#141414] border-2 border-dashed border-neutral-800 hover:border-rose-500/40 text-center space-y-3 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">Arraste ou selecione o arquivo de vídeo</p>
            <p className="text-[11px] text-neutral-500 mt-0.5">MP4, WebM, MKV até 500MB</p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold cursor-pointer transition-colors">
            <span>Escolher Arquivo</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {uploading && (
            <div className="max-w-xs mx-auto space-y-1">
              <div className="flex justify-between text-[10px] text-neutral-400">
                <span>Enviando arquivo...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-rose-500 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
          {videoUrl && !uploading && (
            <p className="text-xs text-emerald-400 font-medium">
              ✓ Arquivo pronto para vinculação: <span className="font-mono">{videoUrl}</span>
            </p>
          )}
        </div>
      )}

      {/* MAIN FORM */}
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-5 text-xs">
        
        {/* Title with AI Helper */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Título do Vídeo *
            </label>
            <button
              type="button"
              onClick={() => handleGenerateAI('title')}
              disabled={aiGenerating === 'title'}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
            >
              {aiGenerating === 'title' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Gerar Título com IA</span>
            </button>
          </div>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="ex: Sessão Cinematográfica 4K - Volume 1"
            required
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Description with AI Helper */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Descrição & Ficha Técnica
            </label>
            <button
              type="button"
              onClick={() => handleGenerateAI('description')}
              disabled={aiGenerating === 'description'}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
            >
              {aiGenerating === 'description' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Gerar Descrição SEO</span>
            </button>
          </div>
          <textarea
            rows={4}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Detalhes, ficha técnica, elenco e contexto do ensaio..."
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Tags with AI Helper */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Tags / Palavras-chave (separadas por vírgula)
            </label>
            <button
              type="button"
              onClick={() => handleGenerateAI('tags')}
              disabled={aiGenerating === 'tags'}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
            >
              {aiGenerating === 'tags' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Gerar Tags com IA</span>
            </button>
          </div>
          <input
            type="text"
            value={tagsInput}
            onChange={e => setTagsInput(e.target.value)}
            placeholder="4k, ultra hd, ensaio, lancamento"
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Thumbnail & Video URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              URL da Thumbnail (Capa)
            </label>
            <input
              type="text"
              value={thumbnailUrl}
              onChange={e => setThumbnailUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              URL do Vídeo / Stream
            </label>
            <input
              type="text"
              value={videoUrl}
              onChange={e => setVideoUrl(e.target.value)}
              placeholder="https://...mp4 ou HLS .m3u8"
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        {/* Category, Creator, Resolution, Duration */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Categoria
            </label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Canal / Criador
            </label>
            <select
              value={creatorId}
              onChange={e => setCreatorId(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              {creators.map(cr => (
                <option key={cr.id} value={cr.id}>
                  {cr.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Resolução Máxima
            </label>
            <select
              value={resolution}
              onChange={e => setResolution(e.target.value as VideoResolution)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              <option value="4K">4K (2160p)</option>
              <option value="1440p">1440p (QHD)</option>
              <option value="1080p">1080p (Full HD)</option>
              <option value="720p">720p (HD)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
              Duração Formatada
            </label>
            <input
              type="text"
              value={durationFormatted}
              onChange={e => setDurationFormatted(e.target.value)}
              placeholder="ex: 18:45"
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-neutral-800">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
              className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
            />
            <span className="text-neutral-300 font-semibold">Exibir na Seção Destaque da Home</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={allowComments}
              onChange={e => setAllowComments(e.target.checked)}
              className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
            />
            <span className="text-neutral-300 font-semibold">Habilitar Comentários Públicos</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-xs shadow-lg shadow-rose-950/40 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Gravando no Banco Neon...</span>
              </>
            ) : (
              <>
                <Film className="w-4 h-4" />
                <span>Publicar Vídeo Agora</span>
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
};
