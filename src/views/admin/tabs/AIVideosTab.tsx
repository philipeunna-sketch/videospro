import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Sparkles,
  Play,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Trash2,
  RefreshCw,
  Plus,
  Film,
  Send,
  Sliders,
  ExternalLink
} from 'lucide-react';
import { AIVideoTask } from '../../../types';

interface AIVideosTabProps {
  onPublishVideoSuccess?: () => void;
}

export const AIVideosTab: React.FC<AIVideosTabProps> = ({ onPublishVideoSuccess }) => {
  const { addVideo, categories, creators, refreshAdminMetrics } = useApp();

  const [tasks, setTasks] = useState<AIVideoTask[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState('OpenRouter (Luma Ray 2)');
  const [format, setFormat] = useState('16:9');
  const [duration, setDuration] = useState(15);
  const [resolution, setResolution] = useState('1080p');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewTask, setPreviewTask] = useState<AIVideoTask | null>(null);

  // Poll tasks from DB API
  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/ai/video-tasks');
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch {}
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleStartGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/ai/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || 'Cena Gerada com IA',
          prompt: prompt.trim(),
          format,
          duration,
          resolution,
          provider
        })
      });

      if (res.ok) {
        setTitle('');
        setPrompt('');
        fetchTasks();
        refreshAdminMetrics();
      }
    } catch {} finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/ai/video-tasks/${taskId}`, { method: 'DELETE' });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
        refreshAdminMetrics();
      }
    } catch {}
  };

  const handlePublishToPortal = (task: AIVideoTask) => {
    if (!task.videoUrl) return;
    const slug = `ia-${task.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

    addVideo({
      slug,
      title: task.title,
      description: `Produção sintética de alta resolução gerada com Inteligência Artificial. Prompt original: "${task.prompt}"`,
      categoryId: categories[0]?.id || 'cat-1',
      creatorId: creators[0]?.id || 'creator-1',
      tags: ['ia', 'gerado por ia', 'sintetico', 'ray-2', '4k'],
      thumbnail: task.thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1000&auto=format&fit=crop&q=80',
      previewUrl: task.videoUrl,
      videoUrl: task.videoUrl,
      variants: [
        { resolution: '1080p', url: task.videoUrl, bitrateKbps: 8000 }
      ],
      duration: task.duration || 15,
      durationFormatted: `00:${task.duration < 10 ? '0' + task.duration : task.duration}`,
      resolution: (task.resolution as any) || '1080p',
      status: 'ready',
      featured: true,
      allowComments: true
    });

    alert('Vídeo gerado por IA publicado com sucesso no catálogo oficial do portal!');
    if (onPublishVideoSuccess) onPublishVideoSuccess();
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-3 border-b border-neutral-800/80">
        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Geração de Vídeos com IA</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold">
            CLUSTER NEURAL
          </span>
        </h2>
        <p className="text-xs text-neutral-400">
          Crie vídeos cinematográficos a partir de prompts de texto usando modelos como Luma Ray 2, Runway e Sora
        </p>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleStartGeneration} className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-4 text-xs">
        <div>
          <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
            Título do Vídeo
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="ex: Movimento Noturno em Tóquio - Cyberpunk 4K"
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        <div>
          <label className="block font-bold text-neutral-300 uppercase tracking-wider mb-1.5">
            Prompt da Cena / Descrição Visual *
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Descreva a iluminação, ambiente, movimento de câmera, detalhes texturais e estética desejada..."
            required
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Provedor & Modelo
            </label>
            <select
              value={provider}
              onChange={e => setProvider(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="OpenRouter (Luma Ray 2)">OpenRouter (Ray 2)</option>
              <option value="Runway Gen-2">Runway Gen-2</option>
              <option value="OpenAI Sora">OpenAI Sora API</option>
              <option value="Gemini Flash Video">Google Gemini Video</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Formato de Tela
            </label>
            <select
              value={format}
              onChange={e => setFormat(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="16:9">16:9 (Widescreen)</option>
              <option value="9:16">9:16 (Shorts / Mobile)</option>
              <option value="1:1">1:1 (Quadrado)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Duração da Cena
            </label>
            <select
              value={duration}
              onChange={e => setDuration(parseInt(e.target.value, 10))}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value={15}>15 segundos</option>
              <option value={30}>30 segundos</option>
              <option value={60}>60 segundos</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Resolução
            </label>
            <select
              value={resolution}
              onChange={e => setResolution(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
            >
              <option value="1080p">1080p (Full HD)</option>
              <option value="720p">720p (HD Rápido)</option>
              <option value="4K">4K (Ultra HD)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-bold text-xs shadow-lg shadow-purple-950/40 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enviando Tarefa...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Iniciar Geração com IA</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Queue & Tasks Monitor */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
            <span>Fila de Tarefas & Vídeos Sintetizados</span>
            <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 text-[10px]">
              {tasks.length} tarefas
            </span>
          </h3>

          <button
            onClick={fetchTasks}
            className="text-neutral-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Atualizar Fila</span>
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#141414] border border-neutral-800 text-center text-xs text-neutral-500">
            Nenhuma tarefa de geração disparada ainda. Utilize o formulário acima para criar seu primeiro vídeo com IA.
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map(t => {
              const isFinished = t.status === 'Concluído';
              const isFailed = t.status === 'Falhou';
              return (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl bg-[#141414] border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {t.thumbnailUrl ? (
                      <div
                        onClick={() => isFinished && setPreviewTask(t)}
                        className={`w-20 h-14 rounded-xl overflow-hidden bg-black flex-shrink-0 border border-neutral-800 relative ${
                          isFinished ? 'cursor-pointer group' : ''
                        }`}
                      >
                        <img src={t.thumbnailUrl} alt={t.title} className="w-full h-full object-cover" />
                        {isFinished && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-4 h-4 text-white fill-white" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="w-20 h-14 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-purple-400 flex-shrink-0">
                        <Sparkles className="w-5 h-5 animate-pulse" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-sm truncate">{t.title}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-[10px] text-neutral-400 font-medium">
                          {t.resolution} · {t.format} · {t.duration}s
                        </span>
                      </div>

                      <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                        &quot;{t.prompt}&quot;
                      </p>

                      {/* Progress Bar & Status */}
                      <div className="mt-2 space-y-1 max-w-md">
                        <div className="flex justify-between text-[10px]">
                          <span className={isFinished ? 'text-emerald-400 font-bold' : isFailed ? 'text-rose-400 font-bold' : 'text-purple-400 font-medium'}>
                            {t.statusMessage || t.status}
                          </span>
                          <span className="text-neutral-500 font-mono">{t.progressPercent}%</span>
                        </div>
                        <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              isFinished ? 'bg-emerald-500' : isFailed ? 'bg-rose-500' : 'bg-purple-500'
                            }`}
                            style={{ width: `${t.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    {isFinished && t.videoUrl && (
                      <>
                        <button
                          onClick={() => setPreviewTask(t)}
                          className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Assistir</span>
                        </button>
                        <button
                          onClick={() => handlePublishToPortal(t)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>Publicar no Portal</span>
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => handleDeleteTask(t.id)}
                      className="p-2 rounded-xl bg-neutral-800 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Excluir Tarefa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Preview Modal */}
      {previewTask && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#141414] border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl relative">
            <div className="p-4 bg-[#181818] border-b border-neutral-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm truncate pr-4">
                {previewTask.title}
              </h3>
              <button
                onClick={() => setPreviewTask(null)}
                className="text-neutral-400 hover:text-white p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                src={previewTask.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-4 bg-[#181818] border-t border-neutral-800 flex items-center justify-between">
              <p className="text-xs text-neutral-400 italic">
                &quot;{previewTask.prompt}&quot;
              </p>
              <button
                onClick={() => {
                  handlePublishToPortal(previewTask);
                  setPreviewTask(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Film className="w-4 h-4" />
                <span>Publicar Agora</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
