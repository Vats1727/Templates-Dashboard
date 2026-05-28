import React from 'react';
import { BookOpen, Sun, Moon, Plus } from 'lucide-react';

export default function Topbar({
  isLight,
  toggleTheme,
  activeView,
  setActiveView,
  isAuth,
  setIsModalOpen,
  openUserModal
}) {
  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setActiveView('projects')}>
        <img
          src={isLight ? "./Black_Text_logo.png" : "./White_Text_logo.png"}
          alt="Dashboard Logo"
          style={{ height: '40px', width: 'auto' }}
          onError={(e) => e.target.style.display = 'none'}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          onClick={() => setActiveView(activeView === 'guide' ? 'projects' : 'guide')}
          className="theme-toggle"
          title="Configuration Setup Guide"
          style={{
            fontSize: '0.85rem',
            fontWeight: '600',
            background: activeView === 'guide' ? 'var(--accent)' : 'var(--surface)',
            color: activeView === 'guide' ? '#ffffff' : 'var(--text)',
            border: activeView === 'guide' ? '1px solid var(--accent)' : '1px solid var(--border)',
            boxShadow: activeView === 'guide' ? '0 4px 12px rgba(6, 182, 212, 0.3)' : 'none',
          }}
        >
          <BookOpen size={16} style={{ color: activeView === 'guide' ? '#ffffff' : 'var(--accent)' }} />
          <span>Setup Guide</span>
        </button>

        <button onClick={toggleTheme} className="theme-toggle" title="Switch Scheme">
          {isLight ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {isAuth && (
          activeView === 'projects' ? (
            <button className="btn-primary" style={{ width: 'auto', height: '42px', display: 'flex', alignItems: 'center', gap: 6, padding: '0 20px' }} onClick={() => setIsModalOpen(true)}>
              <Plus size={18} /> Deploy
            </button>
          ) : activeView === 'users' ? (
            <button className="btn-primary" style={{ width: 'auto', height: '42px', display: 'flex', alignItems: 'center', gap: 6, padding: '0 20px' }} onClick={() => openUserModal()}>
              <Plus size={18} /> Add User
            </button>
          ) : null
        )}
      </div>
    </header>
  );
}
