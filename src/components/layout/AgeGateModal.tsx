import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldAlert, CheckCircle2, XCircle, Lock } from 'lucide-react';

export const AgeGateModal: React.FC = () => {
  const { ageVerified, setAgeVerified, settings } = useApp();

  if (ageVerified) return null;

  const handleExit = () => {
    window.location.href = 'https://www.google.com';
  };

  const handleEnter = () => {
    setAgeVerified(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="max-w-lg w-full bg-[#181818] border border-neutral-800 rounded-2xl shadow-2xl p-6 sm:p-8 text-center text-neutral-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Warning Icon & Badge */}
        <div className="mx-auto w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-5 text-rose-500">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <Lock className="w-3.5 h-3.5" />
          Aviso de Conteúdo Adulto 18+
        </div>

        <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
          Verificação de Maioridade Legal
        </h2>

        <p className="text-sm text-neutral-400 leading-relaxed mb-6">
          Bem-vindo ao <span className="text-white font-semibold">{settings.siteName}</span>. Este site contém produções audiovisuais voltadas exclusivamente para o público adulto. Para continuar, você deve ter pelo menos 18 anos de idade (ou a maioridade legal em sua jurisdição).
        </p>

        {/* Compliance statement box */}
        <div className="bg-[#121212] border border-neutral-800/80 rounded-xl p-4 text-xs text-neutral-400 text-left mb-6 space-y-2">
          <p className="font-semibold text-neutral-300">Declaração de Conformidade & Consentimento:</p>
          <ul className="list-disc list-inside space-y-1 text-neutral-400">
            <li>Declaro ter 18 anos ou mais no momento deste acesso.</li>
            <li>Não permito o acesso de menores a este dispositivo.</li>
            <li>Concordo com os Termos de Uso, Política de Privacidade e Registro 18+.</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={handleExit}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-neutral-700 hover:border-neutral-600 bg-neutral-800/50 hover:bg-neutral-800 text-neutral-300 font-medium text-sm transition-all"
          >
            <XCircle className="w-4 h-4 text-neutral-400" />
            Sair do Site (Menor)
          </button>
          
          <button
            onClick={handleEnter}
            style={{ backgroundColor: settings.primaryColor }}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-semibold text-sm shadow-lg hover:brightness-110 active:scale-95 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            Tenho 18 anos ou mais
          </button>
        </div>

        <div className="mt-5 text-[11px] text-neutral-500">
          Operação em conformidade com as leis vigentes de proteção e certificação de consentimento de criadores.
        </div>
      </div>
    </div>
  );
};
