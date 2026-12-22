import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  Sliders,
  Palette,
  Shield,
  Cloud,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Save,
  Loader2,
  Upload,
  Image as ImageIcon,
  Trash2,
  Sparkles,
  Link as LinkIcon,
  Check,
  Eye,
  RefreshCw
} from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { settings, updateSettings, changeAdminPassword } = useApp();

  // Appearance & Platform Settings Form
  const [siteName, setSiteName] = useState(settings.siteName);
  const [siteDescription, setSiteDescription] = useState(settings.siteDescription);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [logoText, setLogoText] = useState(settings.logoText || 'VORTEX');
  const [logoImageUrl, setLogoImageUrl] = useState(settings.logoImageUrl || '');
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(settings.secondaryColor);
  const [backgroundColor, setBackgroundColor] = useState(settings.backgroundColor);
  const [cardColor, setCardColor] = useState(settings.cardColor);
  const [headerColor, setHeaderColor] = useState(settings.headerColor);

  const [allowRegistrations, setAllowRegistrations] = useState(settings.allowRegistrations);
  const [allowComments, setAllowComments] = useState(settings.allowComments);
  const [cdnUrl, setCdnUrl] = useState(settings.cdnUrl);
  const [storageBucket, setStorageBucket] = useState(settings.storageBucket);
  const [storageProvider, setStorageProvider] = useState(settings.storageProvider);

  // Logo upload state
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoUploadProgress, setLogoUploadProgress] = useState(0);
  const [logoError, setLogoError] = useState('');
  const [logoSuccess, setLogoSuccess] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [customLogoUrlInput, setCustomLogoUrlInput] = useState('');
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);

  const [settingsFeedback, setSettingsFeedback] = useState(false);

  // Sync state if settings change externally
  useEffect(() => {
    setSiteName(settings.siteName);
    setSiteDescription(settings.siteDescription);
    setContactEmail(settings.contactEmail);
    setLogoText(settings.logoText || 'VORTEX');
    setLogoImageUrl(settings.logoImageUrl || '');
    setPrimaryColor(settings.primaryColor);
    setSecondaryColor(settings.secondaryColor);
    setBackgroundColor(settings.backgroundColor);
    setCardColor(settings.cardColor);
    setHeaderColor(settings.headerColor);
    setAllowRegistrations(settings.allowRegistrations);
    setAllowComments(settings.allowComments);
    setCdnUrl(settings.cdnUrl);
    setStorageBucket(settings.storageBucket);
    setStorageProvider(settings.storageProvider);
  }, [settings]);

  const handleUploadLogoFile = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setLogoError('Formato inválido. Por favor selecione uma imagem PNG, JPG, SVG ou WebP.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setLogoError('O arquivo de imagem excede o limite máximo de 10MB.');
      return;
    }

    setLogoError('');
    setLogoSuccess('');
    setLogoUploading(true);
    setLogoUploadProgress(25);

    try {
      const formData = new FormData();
      formData.append('file', file);

      setLogoUploadProgress(65);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setLogoImageUrl(data.url);
        setLogoUploadProgress(100);
        setLogoSuccess(`Logotipo carregado com sucesso (${file.name})!`);
        updateSettings({ logoImageUrl: data.url });
      } else {
        throw new Error(data.error || 'Falha ao processar upload da imagem no servidor.');
      }
    } catch (err: any) {
      setLogoError(err.message || 'Erro de comunicação ao enviar imagem.');
    } finally {
      setLogoUploading(false);
    }
  };

  const handleLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadLogoFile(e.dataTransfer.files[0]);
    }
  };

  const handleApplyLogoUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customLogoUrlInput.trim()) return;
    const url = customLogoUrlInput.trim();
    setLogoImageUrl(url);
    updateSettings({ logoImageUrl: url });
    setLogoSuccess('URL do logotipo aplicada com sucesso!');
    setCustomLogoUrlInput('');
  };

  const handleRemoveLogo = () => {
    setLogoImageUrl('');
    updateSettings({ logoImageUrl: '' });
    setLogoSuccess('Logotipo removido. Ícone estilizado padrão reativado.');
  };

  // Sample curated logos for instant preview & testing
  const sampleLogos = [
    {
      name: 'Vortex Neon Core',
      desc: 'Gradiente magenta neon em alta fidelidade',
      url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80'
    },
    {
      name: 'Stream Crest Red',
      desc: 'Símbolo rubro cinematográfico 4K',
      url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=300&auto=format&fit=crop&q=80'
    },
    {
      name: 'Ultra Geometric Mark',
      desc: 'Emblema minimalista contemporâneo',
      url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&auto=format&fit=crop&q=80'
    }
  ];

  // Security: Change Admin Password Form
  const [newAdminPass, setNewAdminPass] = useState('');
  const [confirmAdminPass, setConfirmAdminPass] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      siteName,
      siteDescription,
      contactEmail,
      logoText,
      logoImageUrl,
      primaryColor,
      secondaryColor,
      backgroundColor,
      cardColor,
      headerColor,
      allowRegistrations,
      allowComments,
      cdnUrl,
      storageBucket,
      storageProvider: storageProvider as any
    });

    setSettingsFeedback(true);
    setTimeout(() => setSettingsFeedback(false), 2500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (newAdminPass.length < 8) {
      setPassError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }

    if (newAdminPass !== confirmAdminPass) {
      setPassError('A confirmação não confere com a nova senha digitada.');
      return;
    }

    setPassLoading(true);

    try {
      const res = await changeAdminPassword(newAdminPass);
      if (res.success) {
        setPassSuccess('Senha do administrador alterada com sucesso no banco de dados!');
        setNewAdminPass('');
        setConfirmAdminPass('');
      } else {
        setPassError(res.error || 'Erro ao alterar senha.');
      }
    } catch (err: any) {
      setPassError(err.message || 'Falha de comunicação.');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      
      {/* Header */}
      <div className="pb-3 border-b border-neutral-800/80">
        <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <span>Configurações do Portal</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-neutral-800 text-neutral-300 font-bold">
            GERAL & APARÊNCIA
          </span>
        </h2>
        <p className="text-xs text-neutral-400">
          Identidade visual, regras de maioridade 18+, armazenamento em nuvem e segurança da conta master
        </p>
      </div>

      {/* SECTION 1: APPEARANCE & BRANDING */}
      <form onSubmit={handleSaveSettings} className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-6 text-xs shadow-md">
        <div className="flex items-center gap-2 pb-3 border-b border-neutral-800 text-sm font-bold text-white">
          <Palette className="w-4 h-4 text-rose-500" />
          <span>Identidade Visual & Aparência</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
              Nome do Portal
            </label>
            <input
              type="text"
              value={siteName}
              onChange={e => setSiteName(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
              E-mail de Contato & Compliance
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
            Descrição do Portal (SEO & OpenGraph)
          </label>
          <textarea
            rows={2}
            value={siteDescription}
            onChange={e => setSiteDescription(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* LOGO IMAGE UPLOAD & BRANDING SECTION */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-[#181818] to-[#121212] border border-neutral-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-800/80">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  Logotipo Oficial da Plataforma
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30 uppercase">
                    Upload de Imagem
                  </span>
                </h3>
                <p className="text-[11px] text-neutral-400">
                  Faça upload do logotipo em PNG, SVG, WebP ou GIF transparente para exibição no topo, navegação e rodapé.
                </p>
              </div>
            </div>

            {logoImageUrl ? (
              <button
                type="button"
                onClick={handleRemoveLogo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors text-xs font-semibold cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover Logo</span>
              </button>
            ) : (
              <span className="text-[10px] font-semibold text-neutral-400 bg-neutral-800/60 px-2.5 py-1 rounded-lg border border-neutral-700/40 self-start sm:self-auto">
                Ícone Padrão Ativo
              </span>
            )}
          </div>

          {/* Feedback Alerts */}
          {logoError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{logoError}</span>
            </div>
          )}

          {logoSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{logoSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Upload Dropzone & Inputs (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Brand Text input */}
              <div>
                <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Texto da Marca / Complemento
                </label>
                <input
                  type="text"
                  placeholder="Ex: VORTEX"
                  value={logoText}
                  onChange={e => setLogoText(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-rose-500"
                />
                <span className="text-[10px] text-neutral-500 mt-1 block">
                  Exibido ao lado do logotipo ou como texto alternativo acessível.
                </span>
              </div>

              {/* Drag and Drop Upload Zone */}
              <div>
                <input
                  type="file"
                  ref={logoFileInputRef}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
                  className="hidden"
                  onChange={e => {
                    if (e.target.files && e.target.files[0]) {
                      handleUploadLogoFile(e.target.files[0]);
                    }
                  }}
                />

                <div
                  onDragOver={e => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleLogoDrop}
                  onClick={() => logoFileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
                    isDragging
                      ? 'border-rose-500 bg-rose-500/10 scale-[1.01]'
                      : 'border-neutral-700/80 hover:border-rose-500/60 bg-[#141414] hover:bg-[#181818]'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-700/60 flex items-center justify-center text-rose-500 shadow-md">
                      {logoUploading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
                      ) : (
                        <Upload className="w-6 h-6" />
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <p className="font-bold text-white text-xs">
                        {logoUploading ? 'Enviando imagem do logotipo...' : 'Clique para selecionar ou arraste o arquivo aqui'}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        PNG, SVG, WebP, JPG ou GIF (Recomendado fundo transparente, máx. 10MB)
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={logoUploading}
                      onClick={e => {
                        e.stopPropagation();
                        logoFileInputRef.current?.click();
                      }}
                      className="mt-1 px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{logoUploading ? 'Carregando...' : 'Fazer Upload de Nova Imagem'}</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar during upload */}
                {logoUploading && (
                  <div className="mt-2 space-y-1">
                    <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-rose-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${logoUploadProgress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>Processando no cluster...</span>
                      <span>{logoUploadProgress}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* URL Direct Input Option */}
              <div className="p-3 bg-[#161616] rounded-xl border border-neutral-800 space-y-2">
                <span className="text-[11px] font-bold text-neutral-300 flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Ou informe a URL direta da imagem (CDN / Nuvem / S3):</span>
                </span>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://exemplo.com/assets/logo.png"
                    value={customLogoUrlInput}
                    onChange={e => setCustomLogoUrlInput(e.target.value)}
                    className="flex-1 bg-[#1F1F1F] border border-neutral-700/80 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyLogoUrl()}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold border border-neutral-700 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Aplicar</span>
                  </button>
                </div>
              </div>

              {/* Quick Sample Presets */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Modelos de Demonstração (Clique para aplicar e testar):</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {sampleLogos.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setLogoImageUrl(s.url);
                        updateSettings({ logoImageUrl: s.url });
                        setLogoSuccess(`Modelo aplicado: ${s.name}`);
                      }}
                      className="p-2 rounded-xl bg-[#171717] hover:bg-[#1E1E1E] border border-neutral-800 hover:border-rose-500/50 text-left transition-all group cursor-pointer flex items-center gap-2"
                    >
                      <img src={s.url} alt={s.name} className="w-7 h-7 rounded-lg object-cover border border-neutral-700 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-white group-hover:text-rose-400 truncate">{s.name}</p>
                        <p className="text-[9px] text-neutral-400 truncate">Clique para testar</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Live Header Simulation & Transparency Inspector (5 cols) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-rose-500" />
                  <span>Pré-visualização em Tempo Real</span>
                </span>
                <span className="text-[10px] text-neutral-500">Live Header & Dark Mode</span>
              </div>

              {/* Simulation 1: Real Dark Header Bar */}
              <div className="p-3.5 rounded-2xl bg-[#0B0B0B] border border-neutral-800 shadow-xl space-y-2">
                <div className="flex items-center justify-between text-[9px] text-neutral-500 font-mono pb-1 border-b border-neutral-800/60">
                  <span>SIMULAÇÃO: BARRA DE NAVEGAÇÃO (HEADER)</span>
                  <span className="text-emerald-400">● 100% RESPONSIVO</span>
                </div>

                <div className="flex items-center gap-2.5 py-2 px-1">
                  {/* Fake Menu */}
                  <div className="w-6 h-6 rounded-md bg-neutral-800/80 flex items-center justify-center text-neutral-400">
                    <span className="text-xs">≡</span>
                  </div>

                  {/* The Logo Container */}
                  <div className="flex items-center gap-2 min-w-0">
                    {logoImageUrl ? (
                      <img
                        src={logoImageUrl}
                        alt="Preview Logo"
                        className="h-8 max-h-8 max-w-[130px] object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.opacity = '0.3';
                        }}
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: primaryColor }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-white text-xs shadow-md"
                      >
                        V
                      </div>
                    )}
                    <span className="font-extrabold text-sm tracking-tight text-white flex items-center gap-1">
                      {logoText || 'VORTEX'}
                      <span
                        style={{ color: primaryColor }}
                        className="text-[9px] font-semibold uppercase px-1 py-0.2 rounded bg-neutral-800 border border-neutral-700"
                      >
                        STREAM
                      </span>
                    </span>
                  </div>

                  {/* Fake Search */}
                  <div className="flex-1 max-w-[120px] ml-auto h-6 bg-neutral-900 border border-neutral-800 rounded-full flex items-center px-2 text-[9px] text-neutral-600 truncate">
                    Buscar...
                  </div>
                </div>
              </div>

              {/* Simulation 2: Checkerboard Transparency Inspector */}
              <div className="p-3 rounded-2xl bg-[#141414] border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span className="font-bold">Verificação de Transparência (Alpha)</span>
                  <span className="text-[9px] text-neutral-500">Ideal para PNG/SVG</span>
                </div>

                <div
                  className="h-24 rounded-xl flex items-center justify-center p-3 relative overflow-hidden border border-neutral-700/60"
                  style={{
                    backgroundImage: `linear-gradient(45deg, #222 25%, transparent 25%), linear-gradient(-45deg, #222 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #222 75%), linear-gradient(-45deg, transparent 75%, #222 75%)`,
                    backgroundSize: '16px 16px',
                    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                    backgroundColor: '#161616'
                  }}
                >
                  {logoImageUrl ? (
                    <img
                      src={logoImageUrl}
                      alt="Transparency Checker"
                      className="max-h-20 max-w-full object-contain filter drop-shadow-md"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center text-neutral-400 text-xs">
                      <ImageIcon className="w-5 h-5 mb-1 opacity-50 text-neutral-400" />
                      <span>Nenhuma imagem customizada</span>
                      <span className="text-[10px] text-neutral-500">Usando renderizador padrão</span>
                    </div>
                  )}
                </div>

                <div className="text-[10px] text-neutral-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Status Atual:</span>
                    <span className={logoImageUrl ? 'text-emerald-400 font-bold' : 'text-neutral-300'}>
                      {logoImageUrl ? 'Logotipo Personalizado Ativo' : 'Ícone Estilizado Padrão'}
                    </span>
                  </div>
                  {logoImageUrl && (
                    <div className="flex justify-between items-center text-[9px] text-neutral-500 truncate pt-1 border-t border-neutral-800">
                      <span className="truncate max-w-[200px]">{logoImageUrl}</span>
                      <a
                        href={logoImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-rose-400 hover:underline flex-shrink-0 ml-1"
                      >
                        Abrir arquivo ↗
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Color Palette customization */}
        <div>
          <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-2">
            Paleta de Cores Dinâmica
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <div>
              <span className="block text-[11px] text-neutral-400 mb-1">Cor Principal</span>
              <div className="flex items-center gap-2 bg-[#1A1A1A] border border-neutral-800 rounded-xl p-1.5">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={e => setPrimaryColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={e => setPrimaryColor(e.target.value)}
                  className="w-16 bg-transparent text-[11px] font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-neutral-400 mb-1">Cor Secundária</span>
              <div className="flex items-center gap-2 bg-[#1A1A1A] border border-neutral-800 rounded-xl p-1.5">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={e => setSecondaryColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={e => setSecondaryColor(e.target.value)}
                  className="w-16 bg-transparent text-[11px] font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-neutral-400 mb-1">Fundo Geral</span>
              <div className="flex items-center gap-2 bg-[#1A1A1A] border border-neutral-800 rounded-xl p-1.5">
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={e => setBackgroundColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={backgroundColor}
                  onChange={e => setBackgroundColor(e.target.value)}
                  className="w-16 bg-transparent text-[11px] font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-neutral-400 mb-1">Cards / Paineis</span>
              <div className="flex items-center gap-2 bg-[#1A1A1A] border border-neutral-800 rounded-xl p-1.5">
                <input
                  type="color"
                  value={cardColor}
                  onChange={e => setCardColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={cardColor}
                  onChange={e => setCardColor(e.target.value)}
                  className="w-16 bg-transparent text-[11px] font-mono text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-neutral-400 mb-1">Header Fixo</span>
              <div className="flex items-center gap-2 bg-[#1A1A1A] border border-neutral-800 rounded-xl p-1.5">
                <input
                  type="color"
                  value={headerColor}
                  onChange={e => setHeaderColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={headerColor}
                  onChange={e => setHeaderColor(e.target.value)}
                  className="w-16 bg-transparent text-[11px] font-mono text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: ACCESS RULES */}
        <div className="pt-4 border-t border-neutral-800 space-y-3">
          <span className="font-bold text-neutral-300 uppercase tracking-wider block">
            Políticas de Interação & Acesso
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A1A] border border-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowRegistrations}
                onChange={e => setAllowRegistrations(e.target.checked)}
                className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <span className="text-white font-semibold block">Permitir Novos Cadastros</span>
                <span className="text-[11px] text-neutral-400">Usuários podem criar contas públicas 18+</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#1A1A1A] border border-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowComments}
                onChange={e => setAllowComments(e.target.checked)}
                className="rounded border-neutral-700 text-rose-600 focus:ring-rose-500"
              />
              <div>
                <span className="text-white font-semibold block">Permitir Comentários</span>
                <span className="text-[11px] text-neutral-400">Habilita área de comentários nos vídeos</span>
              </div>
            </label>
          </div>
        </div>

        {/* SECTION 3: STORAGE S3 / R2 */}
        <div className="pt-4 border-t border-neutral-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Cloud className="w-4 h-4 text-cyan-400" />
            <span>Armazenamento & Streaming Desacoplado</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Provedor de Mídia
              </label>
              <select
                value={storageProvider}
                onChange={e => setStorageProvider(e.target.value as any)}
                className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
              >
                <option value="r2">Cloudflare R2 (Recomendado)</option>
                <option value="s3">Amazon S3</option>
                <option value="b2">Backblaze B2</option>
                <option value="bunny">Bunny Storage & Stream</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
                Bucket / Contêiner
              </label>
              <input
                type="text"
                value={storageBucket}
                onChange={e => setStorageBucket(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1">
                URL da CDN / Edge
              </label>
              <input
                type="text"
                value={cdnUrl}
                onChange={e => setCdnUrl(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 flex items-center justify-between border-t border-neutral-800">
          {settingsFeedback ? (
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Configurações salvas e aplicadas!
            </span>
          ) : <span />}

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Configurações</span>
          </button>
        </div>
      </form>

      {/* SECTION 4: SECURITY - CHANGE ADMIN PASSWORD */}
      <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-[#141414] border border-neutral-800 space-y-4 text-xs shadow-md">
        <div className="flex items-center gap-2 pb-3 border-b border-neutral-800 text-sm font-bold text-white">
          <Lock className="w-4 h-4 text-rose-500" />
          <span>Segurança da Conta: Alterar Senha Administrativa</span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Defina uma nova senha forte para a conta de administrador atual. A alteração é criptografada com salt e salva no banco de dados.
        </p>

        {passError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{passError}</span>
          </div>
        )}

        {passSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{passSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
              Nova Senha (Mínimo 8 caracteres)
            </label>
            <input
              type="password"
              value={newAdminPass}
              onChange={e => setNewAdminPass(e.target.value)}
              placeholder="••••••••••••"
              required
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
              Confirmar Nova Senha
            </label>
            <input
              type="password"
              value={confirmAdminPass}
              onChange={e => setConfirmAdminPass(e.target.value)}
              placeholder="••••••••••••"
              required
              className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={passLoading}
            className="px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            {passLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5 text-rose-400" />}
            <span>Atualizar Senha de Acesso</span>
          </button>
        </div>
      </form>

    </div>
  );
};
