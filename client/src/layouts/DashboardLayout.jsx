import React from 'react';
import Sidebar from '../shared/components/Sidebar/Sidebar';
import Topbar from '../shared/components/Topbar/Topbar';
import Footer from '../shared/components/Footer/Footer';

export default function DashboardLayout({
  children,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  activeView,
  setActiveView,
  isAuth,
  isLight,
  toggleTheme,
  handleLogout,
  setShowLogin,
  setIsModalOpen,
  openUserModal,
  toasts = []
}) {
  return (
    <div className="dashboard-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="dashboard-body" style={{ display: 'flex', flex: 1, width: '100%' }}>
        <Sidebar
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          activeView={activeView}
          setActiveView={setActiveView}
          isAuth={isAuth}
          isLight={isLight}
          handleLogout={handleLogout}
          setShowLogin={setShowLogin}
        />

        <main className="dashboard-main" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
          <Topbar
            isLight={isLight}
            toggleTheme={toggleTheme}
            activeView={activeView}
            setActiveView={setActiveView}
            isAuth={isAuth}
            setIsModalOpen={setIsModalOpen}
            openUserModal={openUserModal}
          />

          <div className="container" style={{ flex: 1, padding: '32px 40px' }}>
            {children}
          </div>

          <Footer isAuth={isAuth} setActiveView={setActiveView} />
        </main>
      </div>

      <div className="toast-bin">
        {toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}
      </div>
    </div>
  );
}
