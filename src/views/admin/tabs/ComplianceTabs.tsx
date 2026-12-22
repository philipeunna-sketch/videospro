import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  ShieldAlert,
  AlertTriangle,
  FileText,
  Radio,
  Users,
  Globe,
  Check,
  X,
  ExternalLink,
  Plus,
  Trash2,
  Edit,
  Sparkles
} from 'lucide-react';
import { Report, RemovalRequest, DMCARequest, AdCampaign, CreatorProfile } from '../../../types';

interface ComplianceTabsProps {
  currentSection: 'reports' | 'removals' | 'dmca' | 'ads' | 'creators' | 'seo';
}

export const ComplianceTabs: React.FC<ComplianceTabsProps> = ({ currentSection }) => {
  const {
    reports,
    updateReportStatus,
    removals,
    updateRemovalStatus,
    dmca,
    updateDMCAStatus,
    ads,
    creators,
    deleteVideo
  } = useApp();

  return (
    <div className="space-y-6">
      
      {/* 1. DENÚNCIAS & MODERAÇÃO */}
      {currentSection === 'reports' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <span>Fila de Denúncias & Moderação de Conteúdo</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Triagem prioritária de denúncias conforme políticas 18+ e termos de uso
            </p>
          </div>

          <div className="space-y-3">
            {reports.map(r => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        r.status === 'pendente'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {r.status.toUpperCase()}
                    </span>
                    <span className="font-bold text-white text-sm">{r.targetTitle}</span>
                  </div>

                  <p className="text-neutral-400">
                    Motivo: <strong className="text-neutral-200">{r.reasonLabel}</strong> · Relator: {r.reporterEmail}
                  </p>
                  <p className="text-neutral-400 italic bg-[#1A1A1A] p-2 rounded-lg max-w-xl">
                    &quot;{r.details}&quot;
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => updateReportStatus(r.id, 'resolvido', 'Auditado e aprovado em conformidade.')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white font-semibold transition-colors cursor-pointer"
                  >
                    Resolver
                  </button>
                  <button
                    onClick={() => updateReportStatus(r.id, 'rejeitado', 'Denúncia sem fundamento.')}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Rejeitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SOLICITAÇÕES DE REMOÇÃO (2257) */}
      {currentSection === 'removals' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Solicitações de Remoção de Conteúdo (Canal 2257)</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Processamento expedito de remoção conforme conformidade legal e verificação de consentimento
            </p>
          </div>

          <div className="space-y-3">
            {removals.map(rm => (
              <div
                key={rm.id}
                className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold">
                      {rm.status.toUpperCase()}
                    </span>
                    <span className="font-bold text-white text-sm">{rm.name} ({rm.email})</span>
                  </div>

                  <p className="text-neutral-400">
                    URL em questão: <a href={rm.url} target="_blank" rel="noreferrer" className="text-rose-400 hover:underline">{rm.url}</a>
                  </p>
                  <p className="text-neutral-400 bg-[#1A1A1A] p-2 rounded-lg max-w-xl">
                    Mensagem: {rm.message}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => updateRemovalStatus(rm.id, 'removida')}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                  >
                    Deferir & Remover Vídeo
                  </button>
                  <button
                    onClick={() => updateRemovalStatus(rm.id, 'rejeitada')}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Rejeitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. DMCA COPYRIGHT */}
      {currentSection === 'dmca' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-400" />
              <span>Notificações DMCA & Direitos Autorais</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Notificações de infração de copyright recebidas de detentores oficiais
            </p>
          </div>

          <div className="space-y-3">
            {dmca.map(d => (
              <div
                key={d.id}
                className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold">
                      {d.status.toUpperCase()}
                    </span>
                    <span className="font-bold text-white text-sm">Reclamante: {d.claimantName} ({d.copyrightOwner})</span>
                  </div>

                  <p className="text-neutral-400">
                    Obra Original: <a href={d.originalWorkUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">{d.originalWorkUrl}</a>
                  </p>
                  <p className="text-neutral-400">
                    URL Infratora: <span className="font-mono text-neutral-200">{d.infringingUrl}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <button
                    onClick={() => updateDMCAStatus(d.id, 'aprovada')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    Aprovar Takedown
                  </button>
                  <button
                    onClick={() => updateDMCAStatus(d.id, 'rejeitada')}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Rejeitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. ADS & BANNERS */}
      {currentSection === 'ads' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Radio className="w-5 h-5 text-rose-500" />
              <span>Campanhas de Publicidade & Banners</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Controle de posições, impressões, cliques e conversões de anúncios
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ads.map(ad => (
              <div key={ad.id} className="p-4 rounded-2xl bg-[#141414] border border-neutral-800 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{ad.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold text-[10px]">
                    {ad.status.toUpperCase()}
                  </span>
                </div>

                <div className="text-[11px] text-neutral-400 space-y-1">
                  <p>Posição: <strong className="text-neutral-200">{ad.position}</strong> · Tipo: <strong className="text-neutral-200">{ad.type}</strong></p>
                  <p>Destino: <span className="font-mono text-neutral-300">{ad.targetUrl}</span></p>
                </div>

                <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>Impressões: <strong className="text-white">{ad.impressions.toLocaleString()}</strong></span>
                  <span>Cliques: <strong className="text-white">{ad.clicks.toLocaleString()}</strong></span>
                  <span className="text-emerald-400 font-bold">CTR: {((ad.clicks / (ad.impressions || 1)) * 100).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. CRIADORES OFICIAIS */}
      {currentSection === 'creators' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              <span>Perfis de Criadores & Produtoras Oficiais</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Contas de canais, selo de verificação e contagem de assinantes
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {creators.map(cr => (
              <div key={cr.id} className="p-4 rounded-2xl bg-[#141414] border border-neutral-800 flex items-center gap-3 text-xs">
                <img src={cr.avatar} alt={cr.name} className="w-12 h-12 rounded-full object-cover border border-neutral-700" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white truncate flex items-center gap-1">
                    {cr.name}
                    {cr.isVerified && <span className="text-blue-400 text-[10px]">✓</span>}
                  </h4>
                  <p className="text-[11px] text-neutral-400 font-mono">/{cr.slug}</p>
                  <p className="text-[10px] text-neutral-500 mt-1">
                    {cr.subscribersCount.toLocaleString()} inscritos · {cr.videoCount} vídeos
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. SEO & STRUCTURED DATA */}
      {currentSection === 'seo' && (
        <div className="space-y-4">
          <div className="pb-3 border-b border-neutral-800/80">
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              <span>SEO Avançado & Schema.org Structured Data</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Otimização para indexação semântica, meta tags OpenGraph e Twitter Cards
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#141414] border border-neutral-800 space-y-3 text-xs text-neutral-300">
            <h3 className="font-bold text-white">Schema.org WebApplication & VideoObject JSON-LD</h3>
            <p className="text-neutral-400 leading-relaxed">
              O portal injeta dados estruturados automáticos em cada página de vídeo contendo `name`, `uploadDate`, `duration`, `thumbnailUrl`, `contentUrl` e `embedUrl`, garantindo indexação rica em motores de busca e cartões sociais de alta fidelidade.
            </p>
            <div className="p-3 bg-black/60 rounded-xl font-mono text-[11px] text-neutral-400 border border-neutral-800">
              {`{ "@context": "https://schema.org", "@type": "VideoObject", "name": "VORTEX STREAM 4K", ... }`}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
