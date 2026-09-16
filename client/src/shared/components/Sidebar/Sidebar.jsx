import React from 'react';
import { ChevronRight, ChevronLeft, LayoutDashboard, BookOpen, Users, LogOut, Lock, Tag, CreditCard, Home } from 'lucide-react';

export default function Sidebar({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  activeView,
  setActiveView,
  isAuth,
  isLight,
  handleLogout,
  setShowLogin
}) {
  if (!isAuth) return null;

  return (
    <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo" onClick={() => setActiveView('landing')} style={{ cursor: 'pointer' }} title="Go to Landing Page">
          <img
            src={isLight ? "./Black_Text_logo.png" : "./White_Text_logo.png"}
            alt="Logo"
            style={{ height: '32px', width: 'auto' }}
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
        <button className="sidebar-toggle" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} title="Toggle Sidebar">
          {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        <div
          className={`nav-item ${activeView === 'landing' ? 'active' : ''}`}
          onClick={() => setActiveView('landing')}
          title="Home Landing Page"
        >
          <Home size={20} />
          <span className="nav-label">Home</span>
        </div>

        <div
          className={`nav-item ${activeView === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveView('projects')}
          title="Projects Vault"
        >
          <LayoutDashboard size={20} />
          <span className="nav-label">Project Vault</span>
        </div>

        <div
          className={`nav-item ${activeView === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveView('guide')}
          title="Configuration Guide"
        >
          <BookOpen size={20} />
          <span className="nav-label">Setup Guide</span>
        </div>

        {isAuth && (
          <div
            className={`nav-item ${activeView === 'users' ? 'active' : ''}`}
            onClick={() => setActiveView('users')}
            title="Manage Credentials"
          >
            <Users size={20} />
            <span className="nav-label">Team Access</span>
          </div>
        )}

        {isAuth && (
          <div
            className={`nav-item ${activeView === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveView('categories')}
            title="Manage Categories"
          >
            <Tag size={20} />
            <span className="nav-label">Create Category</span>
          </div>
        )}

        {isAuth && (
          <div
            className={`nav-item ${activeView === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveView('payments')}
            title="Payments Log"
          >
            <CreditCard size={20} />
            <span className="nav-label">Payments Log</span>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        {isAuth ? (
          <div className="logout-item" onClick={handleLogout} title="Terminate Session">
            <LogOut size={20} />
            <span className="nav-label">Sign Out</span>
          </div>
        ) : (
          <div className="logout-item" style={{ color: 'var(--accent)' }} onClick={() => window.location.href = './login.html'} title="System Authorization">
            <Lock size={20} />
            <span className="nav-label">Sign In / Unlock</span>
          </div>
        )}
      </div>
    </aside>
  );
}
