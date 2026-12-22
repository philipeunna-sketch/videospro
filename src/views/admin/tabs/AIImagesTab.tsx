import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Image as ImageIcon,
  Sparkles,
  Download,
  Copy,
  Check,
  Save,
  Loader2,
  AlertCircle,
  ExternalLink,
  Layers,
  Wand2
} from 'lucide-react';

interface AIImagesTabProps {
  onSavedToLibrary?: () => void;
}

export const AIImagesTab: React.FC<AIImagesTabProps> = ({ onSavedToLibrary }) => {
  const { refreshAdminMetrics } = useApp();

  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Cinematográfico');
  const [format, setFormat] = useState('16:9');
  const [resolution, setResolution] = useState('1920x1080');
  const [model, setModel] = useState('DALL-E 3 (OpenAI)');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Enhance prompt with AI
  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await fetch('/api/ai/generate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Melhore este prompt para geração de imagem artística e de alta qualidade: "${prompt}". Adicione detalhes de iluminação, textura e ângulo fotográfico.`,
          type: 'description'
        })
      });
      const data = await res.json();
      if (res.ok && data.text) {
        setPrompt(data.text);
      }
    } catch {} finally {
      setIsEnhancingPrompt(false);
    }
  };

  // Generate Image
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setErrorMessage('');
    setSavedSuccess(false);

    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          format,
          style
        })
      });

      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
      } else {
        setErrorMessage(data.error || 'Erro na geração da imagem.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Falha ao contatar gerador de imagens.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save to Library
  const handleSaveToLibrary = async () => {
    if (!generatedImageUrl) return;
    setSaveLoading(true);

    try {
      const res = await fetch('/api/ai/save-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: prompt.slice(0, 40) + '...',
          prompt,
          format,
          resolution,
          style,
          provider: model,
          imageUrl: generatedImageUrl
        })
      });

      if (res.ok) {
        setSavedSuccess(true);
        refreshAdminMetrics();
        if (onSavedToLibrary) onSavedToLibrary();
      }
    } catch {} finally {
      setSaveLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (!generatedImageUrl) return;
    navigator.clipboard.writeText(generatedImageUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="pb-3 border-b border-neutral-800/80">
        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Gerar Imagens com IA</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
            DALL-E 3 & IMAGEN
          </span>
        </h2>
        <p className="text-xs text-neutral-400">
          Crie thumbnails em 16:9 de alta conversão, capas para criadores e pôsteres exclusivos
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleGenerate} className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-4 text-xs">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Prompt da Imagem *
            </label>
            <button
              type="button"
              onClick={handleEnhancePrompt}
              disabled={isEnhancingPrompt || !prompt.trim()}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
            >
              {isEnhancingPrompt ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>Otimizar Prompt com IA</span>
            </button>
          </div>
          <textarea
            rows={3}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ex: Ensaio fotográfico cinematográfico com iluminação neon dramática, reflexos de chuva e bokeh suave..."
            required
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Estilo Visual
            </label>
            <select
              value={style}
              onChange={e => setStyle(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="Cinematográfico">Cinematográfico 4K</option>
              <option value="Fotorrealista">Fotorrealista Studio</option>
              <option value="Cyberpunk">Cyberpunk Neon</option>
              <option value="3D Render">3D Render Octane</option>
              <option value="Editorial">Editorial de Moda</option>
              <option value="Anime">Anime / Ilustração</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Formato / Proporção
            </label>
            <select
              value={format}
              onChange={e => {
                setFormat(e.target.value);
                if (e.target.value === '16:9') setResolution('1920x1080');
                if (e.target.value === '1:1') setResolution('1024x1024');
                if (e.target.value === '9:16') setResolution('1080x1920');
              }}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="16:9">16:9 (Thumbnail de Vídeo)</option>
              <option value="1:1">1:1 (Capa / Quadrada)</option>
              <option value="9:16">9:16 (Shorts / Mobile)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Resolução
            </label>
            <input
              type="text"
              value={resolution}
              readOnly
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-neutral-300 font-mono"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Modelo / Motor
            </label>
            <select
              value={model}
              onChange={e => setModel(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="DALL-E 3 (OpenAI)">DALL-E 3 (OpenAI)</option>
              <option value="Gemini Imagen 3">Google Gemini Imagen</option>
              <option value="OpenRouter Flux">OpenRouter Flux.1</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isGenerating}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold text-xs shadow-lg shadow-amber-950/40 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sintetizando Imagem...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Gerar Imagem com IA</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Generated Result Preview */}
      {generatedImageUrl && (
        <div className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Imagem Gerada com Sucesso</span>
            </h3>

            {savedSuccess && (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                ✓ Salva na Biblioteca de Imagens!
              </span>
            )}
          </div>

          <div
            className={`rounded-2xl overflow-hidden border border-neutral-800 bg-black flex items-center justify-center ${
              format === '16:9' ? 'aspect-video' : format === '9:16' ? 'max-w-xs mx-auto aspect-[9/16]' : 'aspect-square max-w-md mx-auto'
            }`}
          >
            <img
              src={generatedImageUrl}
              alt="Generated"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-[11px] text-neutral-400">
              Formato: <strong className="text-white">{format}</strong> ({resolution}) · Estilo: <strong className="text-white">{style}</strong>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveToLibrary}
                disabled={saveLoading || savedSuccess}
                className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                {saveLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>{savedSuccess ? 'Salvo no Banco' : 'Salvar na Biblioteca'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
