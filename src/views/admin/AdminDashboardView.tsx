import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Film,
  Upload,
  Sparkles,
  Image as ImageIcon,
  Folder,
  Server,
  Sliders,
  History,
  LogOut,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Radio,
  Globe,
  Database,
  Lock,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { AdminSubTab } from '../../types';

// Tab components
import { OverviewTab } from './tabs/OverviewTab';
import { UsersTab } from './tabs/UsersTab';
import { VideosTab } from './tabs/VideosTab';
import { AddVideoTab } from './tabs/AddVideoTab';
import { AIVideosTab } from './tabs/AIVideosTab';
import { AIImagesTab } from './tabs/AIImagesTab';
import { ImageLibraryTab } from './tabs/ImageLibraryTab';
import { VideoLibraryTab } from './tabs/VideoLibraryTab';
import { CategoriesTab } from './tabs/CategoriesTab';
import { IntegrationsTab } from './tabs/IntegrationsTab';
import { SettingsTab } from './tabs/SettingsTab';
import { ProcessingLogsTab } from './tabs/ProcessingLogsTab';
import { ComplianceTabs } from './tabs/ComplianceTabs';
import { MustChangePasswordModal } from './tabs/MustChangePasswordModal';

interface AdminDashboardViewProps {
  initialSubTab?: AdminSubTab;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ initialSubTab = 'dashboard' }) => {
  const {
    adminUser,
    logoutAdmin,
    setActivePage,
    videos,
    users,
    reports,
    removals,
    settings
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminSubTab>(initialSubTab);
  const [showComplianceSubmenu, setShowComplianceSubmenu] = useState(false);

  const pendingReportsCount = reports.filter(r => r.status === 'pendente').length;
  const pendingRemovalsCount = removals.filter(r => r.status === 'aberta' || r.status === 'analisando').length;

  const handleLogout = async () => {
    if (confirm('Deseja realmente encerrar a sessão administrativa?')) {
      await logoutAdmin();
    }
  };

  // Primary 13 menu items from prompt
  const primaryMenuItems: { id: AdminSubTab; label: string; icon: any; badge?: number }[] = [
    { id: 'dashboard', label: '1. Visão Geral', icon: LayoutDashboard },
    { id: 'users', label: '2. Usuários', icon: Users, badge: users.length },
    { id: 'videos', label: '3. Vídeos', icon: Film, badge: videos.length },
    { id: 'upload', label: '4. Adicionar Vídeo', icon: Upload },
    { id: 'ai_videos', label: '5. Gerar Vídeos com IA', icon: Sparkles },
    { id: 'ai_images', label: '6. Gerar Imagens com IA', icon: ImageIcon },
    { id: 'image_library', label: '7. Biblioteca de Imagens', icon: ImageIcon },
    { id: 'video_library', label: '8. Biblioteca de Vídeos', icon: Film },
    { id: 'categories', label: '9. Categorias', icon: Folder },
    { id: 'integrations', label: '10. Integrações e APIs', icon: Server },
    { id: 'settings', label: '11. Configurações', icon: Sliders },
    { id: 'logs', label: '12. Logs de Processamento', icon: History }
  ];

  // Compliance sub-items
  const complianceItems: { id: AdminSubTab; label: string; icon: any; badge?: number }[] = [
    { id: 'reports', label: 'Denúncias & Moderação', icon: ShieldAlert, badge: pendingReportsCount },
    { id: 'removal', label: 'Solicitações de Remoção', icon: AlertTriangle, badge: pendingRemovalsCount },
    { id: 'dmca', label: 'Processos DMCA', icon: FileText },
    { id: 'ads', label: 'Publicidade & Ads', icon: Radio },
    { id: 'creators', label: 'Perfis de Criadores', icon: Users },
    { id: 'seo', label: 'SEO & Structured Data', icon: Globe }
  ];

  return (
    <div className="max-w-[1720px] mx-auto px-3 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
      
      {/* Obligatory Change Password Modal for first login */}
      <MustChangePasswordModal />

      {/* Sidebar Menu */}
      <aside className="w-full lg:w-72 flex-shrink-0 bg-[#161616] border border-neutral-800 rounded-3xl p-4 shadow-xl flex flex-col justify-between text-xs space-y-4">
        
        <div className="space-y-3">
          {/* Brand header in admin */}
          <div className="p-3 bg-neutral-900/90 rounded-2xl border border-neutral-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              {settings.logoImageUrl ? (
                <img
                  src={settings.logoImageUrl}
                  alt={settings.siteName || 'Logotipo'}
                  className="h-6 max-h-6 max-w-[120px] object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <div
                  style={{ backgroundColor: settings.primaryColor }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center font-black text-white text-xs flex-shrink-0"
                >
                  V
                </div>
              )}
              <span className="font-extrabold text-xs text-white tracking-tight truncate">
                {settings.logoText || 'VORTEX'}
              </span>
            </div>
            <button
              onClick={() => setActivePage({ type: 'home' })}
              title="Abrir portal público"
              className="text-[10px] text-neutral-400 hover:text-white px-2 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 transition-colors flex items-center gap-1 flex-shrink-0 cursor-pointer"
            >
              <span>Site</span>
              <span>↗</span>
            </button>
          </div>

          {/* Admin Profile Header */}
          <div className="p-3 bg-neutral-900/90 rounded-2xl border border-neutral-800/80">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={adminUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                  alt={adminUser?.name || 'Administrador'}
                  className="w-10 h-10 rounded-full object-cover border border-rose-500/40"
                />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-neutral-900 absolute bottom-0 right-0" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-white text-xs truncate">{adminUser?.name || 'Administrador Master'}</p>
                <p className="text-[10px] text-neutral-400 truncate">{adminUser?.email || 'admin@vortexstream.internal'}</p>
                <span className="inline-block mt-1 text-[9px] font-black uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  {adminUser?.role || 'SUPER_ADMIN'}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Navigation Menu */}
          <div className="space-y-1">
            <div className="px-3 py-1 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
              Menu Administrativo
            </div>

            {primaryMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30 shadow-sm'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-800/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-rose-400' : 'text-neutral-500'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-[10px] text-neutral-400 font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Compliance & Legal Dropdown Section */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowComplianceSubmenu(!showComplianceSubmenu)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-colors cursor-pointer text-xs"
              >
                <span className="font-semibold text-[11px] uppercase tracking-wider text-neutral-500">
                  Moderação & Compliance
                </span>
                {showComplianceSubmenu ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>

              {showComplianceSubmenu && (
                <div className="space-y-0.5 pl-2 pt-1 border-l border-neutral-800/80 ml-3">
                  {complianceItems.map(subItem => {
                    const SubIcon = subItem.icon;
                    const isSubActive = activeTab === subItem.id;
                    return (
                      <button
                        key={subItem.id}
                        onClick={() => setActiveTab(subItem.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                          isSubActive
                            ? 'bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30'
                            : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <SubIcon className="w-3.5 h-3.5" />
                          <span>{subItem.label}</span>
                        </div>
                        {subItem.badge !== undefined && subItem.badge > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                            {subItem.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="space-y-2 pt-4 border-t border-neutral-800">
          
          {/* Item 13: SAIR */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-neutral-900 hover:bg-rose-600/20 text-neutral-400 hover:text-rose-400 font-bold border border-neutral-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>13. Sair do Painel</span>
          </button>

          <button
            onClick={() => setActivePage({ type: 'home' })}
            className="w-full text-center py-2 text-[11px] font-semibold text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
          >
            ← Voltar para o Site Público
          </button>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-[#161616] border border-neutral-800 rounded-3xl p-5 sm:p-8 shadow-xl">
        
        {/* 1. VISÃO GERAL */}
        {activeTab === 'dashboard' && <OverviewTab onNavigateTab={tab => setActiveTab(tab)} />}

        {/* 2. USUÁRIOS */}
        {activeTab === 'users' && <UsersTab />}

        {/* 3. VÍDEOS */}
        {activeTab === 'videos' && <VideosTab onNavigateTab={tab => setActiveTab(tab)} />}

        {/* 4. ADICIONAR VÍDEO */}
        {activeTab === 'upload' && <AddVideoTab onSuccess={() => setActiveTab('videos')} />}

        {/* 5. GERAR VÍDEOS COM IA */}
        {activeTab === 'ai_videos' && <AIVideosTab onPublishVideoSuccess={() => setActiveTab('videos')} />}

        {/* 6. GERAR IMAGENS COM IA */}
        {activeTab === 'ai_images' && <AIImagesTab onSavedToLibrary={() => setActiveTab('image_library')} />}

        {/* 7. BIBLIOTECA DE IMAGENS */}
        {activeTab === 'image_library' && <ImageLibraryTab onNavigateTab={tab => setActiveTab(tab)} />}

        {/* 8. BIBLIOTECA DE VÍDEOS */}
        {activeTab === 'video_library' && <VideoLibraryTab onNavigateTab={tab => setActiveTab(tab)} />}

        {/* 9. CATEGORIAS */}
        {activeTab === 'categories' && <CategoriesTab />}

        {/* 10. INTEGRAÇÕES E APIS */}
        {activeTab === 'integrations' && <IntegrationsTab />}

        {/* 11. CONFIGURAÇÕES */}
        {activeTab === 'settings' && <SettingsTab />}

        {/* 12. LOGS DE PROCESSAMENTO */}
        {activeTab === 'logs' && <ProcessingLogsTab />}

        {/* COMPLIANCE & LEGAL SECTIONS */}
        {(activeTab === 'reports' || activeTab === 'removal' || activeTab === 'dmca' || activeTab === 'ads' || activeTab === 'creators' || activeTab === 'seo') && (
          <ComplianceTabs currentSection={activeTab === 'removal' ? 'removals' : (activeTab as any)} />
        )}

      </main>

    </div>
  );
};
