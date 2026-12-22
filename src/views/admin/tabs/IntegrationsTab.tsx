import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Server,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  Youtube,
  Database,
  Cloud,
  Check,
  RefreshCw,
  Sliders,
  ExternalLink
} from 'lucide-react';

interface AIConfigItem {
  id: string;
  configType: string;
  provider: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  selectedModel: string;
  isDefault: boolean;
  status: 'ativo' | 'inativo';
}

export const IntegrationsTab: React.FC = () => {
  const [configs, setConfigs] = useState<AIConfigItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Active testing states per provider
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, { success: boolean; message: string; models?: string[] }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedSuccessId, setSavedSuccessId] = useState<string | null>(null);

  // Password visibility map
  const [showKeyMap, setShowKeyMap] = useState<Record<string, boolean>>({});

  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/configs');
      if (res.ok) {
        const data = await res.json();
        setConfigs(data.map((c: any) => ({
          id: c.id,
          configType: c.config_type || c.configType,
          provider: c.provider,
          name: c.name,
          apiKey: c.api_key || c.apiKey || '',
          baseUrl: c.base_url || c.baseUrl || '',
          selectedModel: c.selected_model || c.selectedModel || '',
          isDefault: c.is_default || c.isDefault || false,
          status: c.status || 'ativo'
        })));
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleFieldChange = (id: string, field: keyof AIConfigItem, value: any) => {
    setConfigs(prev =>
      prev.map(c => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const handleTestConnection = async (config: AIConfigItem) => {
    setTestingId(config.id);
    try {
      const res = await fetch('/api/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: config.provider,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          configType: config.configType
        })
      });

      const data = await res.json();
      setTestResult(prev => ({
        ...prev,
        [config.id]: {
          success: res.ok && data.success,
          message: data.message || (res.ok ? 'Conexão validada com sucesso!' : 'Falha ao autenticar chave.'),
          models: data.models
        }
      }));

      // If models were returned and config has no model set
      if (data.models && data.models.length > 0 && !config.selectedModel) {
        handleFieldChange(config.id, 'selectedModel', data.models[0]);
      }
    } catch (err: any) {
      setTestResult(prev => ({
        ...prev,
        [config.id]: {
          success: false,
          message: err.message || 'Erro de comunicação de rede.'
        }
      }));
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveConfig = async (config: AIConfigItem) => {
    setSavingId(config.id);
    setSavedSuccessId(null);

    try {
      const res = await fetch('/api/ai/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: config.id,
          configType: config.configType,
          provider: config.provider,
          name: config.name,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          selectedModel: config.selectedModel,
          isDefault: config.isDefault,
          status: config.status
        })
      });

      if (res.ok) {
        setSavedSuccessId(config.id);
        setTimeout(() => setSavedSuccessId(null), 2500);
      }
    } catch {} finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Integrações e Conectores de APIs</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
              MULTI-PROVEDOR
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            Gerencie chaves secretas de IA, endpoints de geração, modelos e APIs externas com validação em tempo real
          </p>
        </div>

        <button
          onClick={fetchConfigs}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Recarregar Configurações</span>
        </button>
      </div>

      {/* Integration Cards List */}
      <div className="space-y-5">
        {configs.map(c => {
          const isShowKey = Boolean(showKeyMap[c.id]);
          const result = testResult[c.id];
          const isTesting = testingId === c.id;
          const isSaving = savingId === c.id;
          const isSavedSuccess = savedSuccessId === c.id;

          const isYoutube = c.configType === 'youtube';
          const isImage = c.configType === 'images';

          return (
            <div
              key={c.id}
              className="p-5 sm:p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-4 hover:border-neutral-700 transition-all shadow-md"
            >
              {/* Card Title & Badge */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl ${
                      isYoutube
                        ? 'bg-red-500/10 text-red-500'
                        : isImage
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-purple-500/10 text-purple-400'
                    }`}
                  >
                    {isYoutube ? (
                      <Youtube className="w-5 h-5" />
                    ) : isImage ? (
                      <Sparkles className="w-5 h-5" />
                    ) : (
                      <Server className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base leading-tight">
                      {c.name}
                    </h3>
                    <p className="text-[11px] text-neutral-400">
                      Provedor: <strong className="text-neutral-300 capitalize">{c.provider}</strong> · Tipo: <span className="font-mono">{c.configType}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      c.status === 'ativo'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-neutral-800 text-neutral-500'
                    }`}
                  >
                    {c.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleFieldChange(c.id, 'status', c.status === 'ativo' ? 'inativo' : 'ativo')}
                    className="text-[11px] text-neutral-400 hover:text-white underline cursor-pointer"
                  >
                    {c.status === 'ativo' ? 'Pausar' : 'Ativar'}
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* API Key */}
                <div>
                  <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Chave de API (Secret Key)</span>
                    <button
                      type="button"
                      onClick={() => setShowKeyMap(prev => ({ ...prev, [c.id]: !isShowKey }))}
                      className="text-[10px] text-neutral-400 hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
                    >
                      {isShowKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{isShowKey ? 'Ocultar' : 'Exibir'}</span>
                    </button>
                  </label>
                  <div className="relative">
                    <input
                      type={isShowKey ? 'text' : 'password'}
                      value={c.apiKey}
                      onChange={e => handleFieldChange(c.id, 'apiKey', e.target.value)}
                      placeholder="sk-or-v1-... ou AIzaSy..."
                      className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                {/* Base URL (if applicable) */}
                <div>
                  <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                    Endpoint Base (URL)
                  </label>
                  <input
                    type="text"
                    value={c.baseUrl}
                    onChange={e => handleFieldChange(c.id, 'baseUrl', e.target.value)}
                    placeholder="https://api.openai.com/v1"
                    className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Model selection if not youtube */}
              {!isYoutube && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                      Modelo Padrão Selecionado
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={c.selectedModel}
                        onChange={e => handleFieldChange(c.id, 'selectedModel', e.target.value)}
                        placeholder="ex: openai/gpt-4o-mini ou dall-e-3"
                        className="flex-1 bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-rose-500"
                      />
                      {result?.models && result.models.length > 0 && (
                        <select
                          onChange={e => handleFieldChange(c.id, 'selectedModel', e.target.value)}
                          className="bg-[#1A1A1A] border border-neutral-800 rounded-xl px-2.5 py-2 text-white text-xs max-w-[140px] truncate"
                          title="Modelos disponíveis retornados pela API"
                        >
                          <option value="">+ Modelos ({result.models.length})</option>
                          {result.models.map(m => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center pt-5">
                    <label className="flex items-center gap-2 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={c.isDefault}
                        onChange={e => handleFieldChange(c.id, 'isDefault', e.target.checked)}
                        className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="text-neutral-300 font-medium">Definir como Provedor Primário desta Categoria</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Test Connection Banner */}
              {result && (
                <div
                  className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                    result.success
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}
                >
                  {result.success ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  )}
                  <span>{result.message}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800/80">
                <button
                  type="button"
                  onClick={() => handleTestConnection(c)}
                  disabled={isTesting || !c.apiKey}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Validando Conexão...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Testar Conexão</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  {isSavedSuccess && (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Salvo no banco!
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSaveConfig(c)}
                    disabled={isSaving}
                    className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    <span>Salvar Configuração</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
