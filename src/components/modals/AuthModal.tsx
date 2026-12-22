import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Lock, User as UserIcon, Mail, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { INITIAL_USERS } from '../../data/seedData';
import { UserRole } from '../../types';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, setCurrentUser, settings, addAuditLog } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isAuthModalOpen) return null;

  // Age calculation helper
  const isAdult = (dateStr: string) => {
    const birth = new Date(dateStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 18;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    // Look up in initial demo users or match email
    const found = INITIAL_USERS.find(u => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase());
    if (found) {
      setCurrentUser(found);
      addAuditLog('USER_LOGIN', `Usuário ${found.username} (${found.role}) efetuou login com sucesso.`);
      setIsAuthModalOpen(false);
    } else {
      // Create user session with this email
      const newUser = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0],
        username: email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, ''),
        email,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
        role: 'USER' as UserRole,
        birthDate: '1998-05-15',
        isVerifiedAdult: true,
        createdAt: new Date().toISOString()
      };
      setCurrentUser(newUser);
      addAuditLog('USER_LOGIN', `Novo usuário autenticado: ${newUser.username}`);
      setIsAuthModalOpen(false);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isAdult(birthDate)) {
      setErrorMessage('Acesso restrito. É obrigatório ter pelo menos 18 anos de idade para se cadastrar.');
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: name || username,
      username: username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      email,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
      role: 'USER' as UserRole,
      birthDate,
      isVerifiedAdult: true,
      createdAt: new Date().toISOString()
    };

    setCurrentUser(newUser);
    addAuditLog('USER_REGISTERED', `Conta registrada com verificação de maioridade confirmada (${birthDate}).`);
    setIsAuthModalOpen(false);
  };

  // Quick switch demo profile buttons
  const switchDemoProfile = (role: 'SUPER_ADMIN' | 'MODERATOR' | 'USER') => {
    const profile = INITIAL_USERS.find(u => u.role === role) || INITIAL_USERS[0];
    setCurrentUser(profile);
    addAuditLog('SWITCH_DEMO_USER', `Alternado para perfil demonstrativo: ${profile.name} (${profile.role})`);
    setIsAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="max-w-md w-full bg-[#181818] border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
          <div className="flex items-center gap-2">
            <div
              style={{ backgroundColor: settings.primaryColor }}
              className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-xs"
            >
              V
            </div>
            <h3 className="font-bold text-white text-base">
              {mode === 'login' ? 'Entrar no Vortex' : 'Criar Conta de Membro'}
            </h3>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-900 rounded-xl mb-4 text-xs font-semibold">
          <button
            onClick={() => { setMode('login'); setErrorMessage(''); }}
            className={`py-2 rounded-lg transition-colors ${
              mode === 'login' ? 'bg-[#222222] text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => { setMode('register'); setErrorMessage(''); }}
            className={`py-2 rounded-lg transition-colors ${
              mode === 'register' ? 'bg-[#222222] text-white shadow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Cadastre-se (18+)
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">E-mail ou Usuário</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="admin@vortexstream.internal ou alexandre"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
                <Mail className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Senha</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
                <Lock className="w-4 h-4 text-neutral-500 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: settings.primaryColor }}
              className="w-full py-2.5 rounded-xl text-white font-semibold hover:brightness-110 active:scale-98 transition-all shadow-md mt-2"
            >
              Entrar na Conta
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3 text-xs">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Nome Completo</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Seu nome"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl py-2 pl-9 pr-3 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                />
                <UserIcon className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Nome de Usuário (@)</label>
              <input
                type="text"
                required
                placeholder="usuario_oficial"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">E-mail</label>
              <input
                type="email"
                required
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Senha Segura</label>
              <input
                type="password"
                required
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl p-2 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Birth date age check */}
            <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800">
              <label className="block text-neutral-200 font-semibold mb-1 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-rose-500" /> Data de Nascimento (Verificação 18+)
              </label>
              <input
                type="date"
                required
                max="2008-01-01"
                value={birthDate}
                onChange={e => setBirthDate(e.target.value)}
                className="w-full bg-[#121212] border border-neutral-700 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-rose-500"
              />
              <p className="text-[10px] text-neutral-400 mt-1.5">
                Exigência legal para conformidade com a política de proteção de menores.
              </p>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: settings.primaryColor }}
              className="w-full py-2.5 rounded-xl text-white font-semibold hover:brightness-110 active:scale-98 transition-all shadow-md mt-2"
            >
              Criar Conta e Confirmar 18+
            </button>
          </form>
        )}

        {/* Quick Demo Switcher Section */}
        <div className="mt-5 pt-4 border-t border-neutral-800">
          <div className="text-[11px] font-semibold text-neutral-400 mb-2 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
            <span>Alternar Conta de Demonstração Instantânea:</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => switchDemoProfile('SUPER_ADMIN')}
              className="py-1.5 px-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-rose-500/30 text-rose-400 text-[11px] font-medium transition-colors"
            >
              Super Admin
            </button>
            <button
              onClick={() => switchDemoProfile('MODERATOR')}
              className="py-1.5 px-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-amber-500/30 text-amber-400 text-[11px] font-medium transition-colors"
            >
              Moderador
            </button>
            <button
              onClick={() => switchDemoProfile('USER')}
              className="py-1.5 px-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 text-[11px] font-medium transition-colors"
            >
              Usuário Normal
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
