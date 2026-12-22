import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { MobileNav } from './components/layout/MobileNav';
import { SidebarDrawer } from './components/layout/SidebarDrawer';
import { Footer } from './components/layout/Footer';
import { AgeGateModal } from './components/layout/AgeGateModal';
import { UploadModal } from './components/modals/UploadModal';
import { ShareModal } from './components/modals/ShareModal';
import { ReportModal } from './components/modals/ReportModal';
import { AuthModal } from './components/modals/AuthModal';

import { HomeView } from './views/HomeView';
import { VideoDetailView } from './views/VideoDetailView';
import { ShortsView } from './views/ShortsView';
import { CategoriesView } from './views/CategoriesView';
import { CreatorProfileView } from './views/CreatorProfileView';
import { SearchView } from './views/SearchView';
import { UserAccountView } from './views/UserAccountView';
import { AdminDashboardView } from './views/admin/AdminDashboardView';
import { AdminLoginView } from './views/admin/AdminLoginView';
import { InstitutionalView } from './views/InstitutionalView';

const AppContent: React.FC = () => {
  const { activePage, isAdminAuthenticated } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-neutral-100 font-sans">
      
      {/* 18+ Age Gate Legal Verification Modal */}
      <AgeGateModal />

      {/* Fixed Header */}
      <Header onToggleSidebar={() => setIsSidebarOpen(true)} />

      {/* Collapsible Sidebar Navigation Drawer */}
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Page Content Body */}
      <main className="flex-1 w-full">
        {activePage.type === 'home' && <HomeView />}

        {activePage.type === 'video' && <VideoDetailView slug={activePage.slug} />}

        {activePage.type === 'shorts' && <ShortsView initialId={activePage.currentId} />}

        {activePage.type === 'categories' && <CategoriesView />}

        {activePage.type === 'category' && <CategoriesView selectedSlug={activePage.slug} />}

        {activePage.type === 'creators' && <CreatorProfileView />}

        {activePage.type === 'creator' && <CreatorProfileView slug={activePage.slug} />}

        {activePage.type === 'search' && (
          <SearchView initialQuery={activePage.query} initialFilter={activePage.filter} />
        )}

        {activePage.type === 'account' && <UserAccountView initialTab={activePage.tab} />}

        {activePage.type === 'admin_login' && <AdminLoginView />}

        {activePage.type === 'admin' && (
          isAdminAuthenticated ? (
            <AdminDashboardView initialSubTab={activePage.subTab} />
          ) : (
            <AdminLoginView />
          )
        )}

        {activePage.type === 'institutional' && <InstitutionalView page={activePage.page} />}
      </main>

      {/* Institutional Compliance & Footer (Hidden when on 9:16 Shorts view) */}
      {activePage.type !== 'shorts' && <Footer />}

      {/* Mobile Fixed Bottom Navigation Bar */}
      <MobileNav />

      {/* Modals */}
      <UploadModal />
      <ShareModal />
      <ReportModal />
      <AuthModal />

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
