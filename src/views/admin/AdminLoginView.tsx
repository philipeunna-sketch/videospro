import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  KeyRound,
  ArrowLeft
} from 'lucide-react';

export const AdminLoginView: React.FC = () => {
  const { loginAdmin, setActivePage, settings } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Password Recovery state
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryFeedback, setRecoveryFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim()) {
      setErrorMessage('Por favor, informe seu endereço de e-mail institucional.');
      return;
    }
    if (!password) {
      setErrorMessage('Por favor, digite sua senha de acesso.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginAdmin(email.trim(), password);

      if (result.success) {
        setSuccessMessage('Autenticação autorizada! Redirecionando para o painel operacional...');
        setTimeout(() => {
          setActivePage({ type: 'admin', subTab: 'dashboard' });
        }, 800);
      } else {
        setErrorMessage(result.error || 'Acesso negado. Credenciais incorretas ou conta inativa.');
      }
    } catch (err: any) {
      setErrorMessage('Erro ao estabelecer conexão segura com o servidor de autenticação.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryFeedback(null);

    if (!recoveryEmail.trim()) {
      setRecoveryFeedback({
        type: 'error',
        message: 'Informe o e-mail administrativo para verificação de credenciais.'
      });
      return;
    }

    setRecoveryLoading(true);

    // Simulated secure token dispatch / administrative audit
    setTimeout(() => {
      setRecoveryLoading(false);
      setRecoveryFeedback({
        type: 'success',
        message:
          'Se o e-mail corresponder a uma conta de administrador ativa, as instruções criptografadas de redefinição foram despachadas para o endereço informado ou registradas no log de segurança do servidor.'
      });
    }, 1200);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#161616] border border-neutral-800 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-2 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 blur-sm rounded-full" />

        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-neutral-900 border border-neutral-800 text-rose-500 mb-4 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Acesso Administrativo
          </h1>
          <p className="text-xs text-neutral-400 mt-1.5">
            Painel restrito a operadores, moderadores e administradores do {settings.siteName}.
          </p>
        </div>

        {!isRecovering ? (
          /* LOGIN FORM */
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Error Banner */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-400 animate-fadeIn">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Banner */}
            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-400 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-500" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* E-mail field */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                E-mail Institucional
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@vortexstream.internal"
                  autoComplete="username"
                  required
                  className="w-full bg-[#111111] border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500 transition-colors"
                />
              </div>
            </div>

            {/* Senha field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                  Senha de Acesso
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsRecovering(true);
                    setErrorMessage('');
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Recuperar senha?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full bg-[#111111] border border-neutral-800 rounded-xl pl-10 pr-11 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
                  title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-bold text-sm shadow-lg shadow-rose-950/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Validando credenciais...</span>
                </>
              ) : (
                <>
                  <span>Entrar no Painel</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Initial Admin Credentials Helper Note */}
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800/80 text-[11px] text-neutral-400 leading-relaxed">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-300 mb-1">
                <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                <span>Credenciais Padrão do Sistema</span>
              </div>
              <p>
                Primeiro login do administrador master:<br />
                <span className="font-mono text-neutral-300">admin@vortexstream.internal</span> / <span className="font-mono text-neutral-300">Admin@Vortex2026!</span>
              </p>
              <p className="text-[10px] text-neutral-500 mt-1">
                * Uma solicitação obrigatória de troca de senha será apresentada no primeiro acesso.
              </p>
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setActivePage({ type: 'home' })}
                className="text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                ← Retornar à navegação pública
              </button>
            </div>

          </form>
        ) : (
          /* PASSWORD RECOVERY FORM */
          <form onSubmit={handleRecoverySubmit} className="space-y-5 animate-fadeIn">
            
            {recoveryFeedback && (
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs leading-relaxed ${
                  recoveryFeedback.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}
              >
                {recoveryFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                )}
                <span>{recoveryFeedback.message}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                E-mail para Redefinição
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={recoveryEmail}
                  onChange={e => setRecoveryEmail(e.target.value)}
                  placeholder="admin@vortexstream.internal"
                  required
                  className="w-full bg-[#111111] border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-rose-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={recoveryLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              {recoveryLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando registros...</span>
                </>
              ) : (
                <span>Enviar Instruções de Recuperação</span>
              )}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsRecovering(false);
                  setRecoveryFeedback(null);
                }}
                className="text-xs text-rose-400 hover:text-rose-300 transition-colors inline-flex items-center gap-1.5 cursor-pointer font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para tela de login</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
