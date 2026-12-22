import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Lock, AlertCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings, setActivePage, isAdminAuthenticated } = useApp();

  return (
    <footer className="bg-[#0B0B0B] border-t border-neutral-800/80 text-neutral-400 text-xs mt-16 pt-12 pb-24 lg:pb-12">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6">
        
        {/* Compliance 18+ Highlight Notice */}
        <div className="bg-[#141414] border border-neutral-800 rounded-2xl p-5 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 flex-shrink-0 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">
                Conformidade Rigorosa 18+ & Registro de Consentimento
              </h4>
              <p className="text-xs text-neutral-400 max-w-3xl leading-relaxed">
                Todos os criadores, modelos e participantes exibidos neste portal tinham 18 anos de idade ou mais no momento da produção. É estritamente proibido qualquer material envolvendo menores, abuso ou conteúdo sem consentimento mútuo formal. Solicitações de remoção ou notificação DMCA são processadas com prioridade absoluta.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
            <button
              onClick={() => setActivePage({ type: 'institutional', page: 'remocao' })}
              className="px-3 py-1.5 rounded-lg border border-neutral-700 bg-neutral-800 text-neutral-200 hover:text-white hover:bg-neutral-700 transition-colors text-xs font-semibold cursor-pointer"
            >
              Canal de Remoção
            </button>
            <button
              onClick={() => setActivePage({ type: 'institutional', page: 'dmca' })}
              className="px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors text-xs font-semibold cursor-pointer"
            >
              DMCA / Copyright
            </button>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Brand Info */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              {settings.logoImageUrl ? (
                <img
                  src={settings.logoImageUrl}
                  alt={settings.siteName || 'Logotipo'}
                  className="h-7 max-h-7 max-w-[130px] object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div
                  style={{ backgroundColor: settings.primaryColor }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-white text-sm"
                >
                  V
                </div>
              )}
              <span className="font-extrabold text-white text-base tracking-tight">{settings.siteName}</span>
            </div>
            <p className="text-neutral-400 text-xs leading-relaxed max-w-sm mb-4">
              {settings.siteDescription}
            </p>
            <div className="flex items-center gap-2 text-neutral-500 text-[11px]">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Infraestrutura desacoplada com CDN e HLS multi-bitrate.</span>
            </div>
          </div>

          {/* Navegação */}
          <div>
            <h5 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">Navegação</h5>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActivePage({ type: 'home' })} className="hover:text-white transition-colors">Início</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'search', query: '', filter: 'recentes' })} className="hover:text-white transition-colors">Novos Lançamentos</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'search', query: '', filter: 'em_alta' })} className="hover:text-white transition-colors">Em Alta</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'categories' })} className="hover:text-white transition-colors">Categorias</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'creators' })} className="hover:text-white transition-colors">Criadores & Perfis</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'shorts' })} className="hover:text-white transition-colors">Vídeos Curtos</button>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h5 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">Legal & 2257</h5>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'termos' })} className="hover:text-white transition-colors">Termos de Uso</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'privacidade' })} className="hover:text-white transition-colors">Privacidade</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'cookies' })} className="hover:text-white transition-colors">Cookies</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'dmca' })} className="hover:text-white transition-colors">Aviso de DMCA</button>
              </li>
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'remocao' })} className="hover:text-white transition-colors">Solicitar Remoção</button>
              </li>
            </ul>
          </div>

          {/* Suporte & Contato */}
          <div>
            <h5 className="font-semibold text-white uppercase text-[11px] tracking-wider mb-3">Suporte</h5>
            <ul className="space-y-2">
              <li>
                <button onClick={() => setActivePage({ type: 'institutional', page: 'contato' })} className="hover:text-white transition-colors">Fale Conosco</button>
              </li>
              <li>
                <span className="text-neutral-400">E-mail de Compliance:</span>
                <p className="text-neutral-300 font-mono text-[11px] mt-0.5">{settings.contactEmail}</p>
              </li>
              <li className="pt-2">
                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-400">
                  <AlertCircle className="w-3 h-3 text-amber-500" />
                  <span>Conteúdo Fictício de Demonstração</span>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-neutral-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-400">
          <div>
            &copy; {new Date().getFullYear()} {settings.siteName}. Todos os direitos reservados.
          </div>
          <div className="flex flex-wrap items-center gap-4 text-neutral-400">
            <span>U.S.C. § 2257 Record-Keeping Exemption</span>
            <span>·</span>
            <span>Proteção SSL 256-bit</span>
            <span>·</span>
            <button
              onClick={() => {
                if (isAdminAuthenticated) {
                  setActivePage({ type: 'admin', subTab: 'dashboard' });
                } else {
                  setActivePage({ type: 'admin_login' });
                }
              }}
              className="text-neutral-500 hover:text-neutral-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer font-medium"
              title="Área Restrita Administrativa"
            >
              <Lock className="w-3 h-3 text-neutral-500" />
              <span>Acesso Administrativo</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
