import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Report } from '../../types';

export const ReportModal: React.FC = () => {
  const { isReportModalOpen, closeReportModal, reportTarget, submitReport, settings } = useApp();

  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [reason, setReason] = useState<Report['reason']>('sem_consentimento');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isReportModalOpen || !reportTarget) return null;

  const reasonOptions: { value: Report['reason']; label: string }[] = [
    { value: 'menores_proibido', label: 'Material envolvendo menores ou suspeita de menoridade (Tolerância Zero)' },
    { value: 'sem_consentimento', label: 'Conteúdo sem consentimento explícito dos participantes' },
    { value: 'direitos_autorais', label: 'Violação de propriedade intelectual ou direitos de imagem' },
    { value: 'violencia_ilegal', label: 'Violência, coerção ou conteúdo ilícito' },
    { value: 'outro', label: 'Spam, fraude ou outra violação das diretrizes' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedOption = reasonOptions.find(o => o.value === reason);

    submitReport({
      targetType: reportTarget.type,
      targetId: reportTarget.id,
      targetTitle: reportTarget.title,
      reporterName: reporterName || 'Anônimo',
      reporterEmail,
      reason,
      reasonLabel: selectedOption?.label || 'Outro',
      details
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDetails('');
      setReporterEmail('');
      setReporterName('');
      closeReportModal();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="max-w-lg w-full bg-[#181818] border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-200 animate-in fade-in zoom-in-95 duration-150">
        
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
          <div className="flex items-center gap-2 text-rose-500">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="font-bold text-white text-base">Canal de Denúncia & Compliance</h3>
          </div>
          <button
            onClick={closeReportModal}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-base">Denúncia Registrada</h4>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto">
              Nossa equipe de moderação e auditoria foi notificada imediatamente. A análise prioriza casos de conformidade legal.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3">
              <span className="text-neutral-500 text-[10px] uppercase font-semibold">Alvo da Denúncia:</span>
              <p className="text-xs font-semibold text-white truncate mt-0.5">{reportTarget.title}</p>
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Motivo Principal *</label>
              <select
                value={reason}
                onChange={e => setReason(e.target.value as Report['reason'])}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
              >
                {reasonOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-300 font-semibold mb-1">Seu Nome (Opcional)</label>
                <input
                  type="text"
                  placeholder="Nome do denunciante"
                  value={reporterName}
                  onChange={e => setReporterName(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-semibold mb-1">E-mail para Retorno *</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={reporterEmail}
                  onChange={e => setReporterEmail(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Informações Adicionais *</label>
              <textarea
                required
                rows={3}
                placeholder="Descreva detalhes específicos, minutos do vídeo onde ocorre o fato ou informações para verificação..."
                value={details}
                onChange={e => setDetails(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="text-[11px] text-neutral-500">
              Registros falsos intencionais estão sujeitos a bloqueio e medidas cabíveis conforme termos de uso.
            </div>

            <div className="pt-3 border-t border-neutral-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeReportModal}
                className="px-4 py-2 rounded-xl border border-neutral-700 text-neutral-300 hover:bg-neutral-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                style={{ backgroundColor: settings.primaryColor }}
                className="px-4 py-2 rounded-xl text-white font-semibold hover:brightness-110 active:scale-95 transition-all shadow"
              >
                Enviar Denúncia Formal
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
