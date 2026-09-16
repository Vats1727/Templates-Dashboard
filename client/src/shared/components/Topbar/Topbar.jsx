import React from 'react';
import { BookOpen, Sun, Moon, Plus, Home } from 'lucide-react';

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
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setActiveView('landing')} title="Go to Home Landing Page">
        <img
          src="./White_Text_logo.png"
          alt="Dashboard Logo"
          style={{ height: '40px', width: 'auto' }}
          onError={(e) => e.target.src = "./Black_Text_logo.png"}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          onClick={() => setActiveView(activeView === 'landing' ? 'projects' : 'landing')}
          className="landing-btn landing-btn-sm"
          title="Return to Home Landing Page"
          style={{
            fontSize: '0.85rem',
            fontWeight: '600',
            background: activeView === 'landing' ? 'linear-gradient(135deg, var(--blue), var(--blue-deep))' : 'rgba(255, 255, 255, 0.08)',
            color: '#ffffff',
            border: activeView === 'landing' ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '999px',
            padding: '8px 18px'
          }}
        >
          <Home size={15} style={{ color: '#ffffff' }} />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveView(activeView === 'guide' ? 'projects' : 'guide')}
          className="landing-btn landing-btn-sm"
          title="Configuration Setup Guide"
          style={{
            fontSize: '0.85rem',
            fontWeight: '600',
            background: activeView === 'guide' ? 'linear-gradient(135deg, var(--blue), var(--blue-deep))' : 'rgba(255, 255, 255, 0.08)',
            color: '#ffffff',
            border: activeView === 'guide' ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '999px',
            padding: '8px 18px'
          }}
        >
          <BookOpen size={15} style={{ color: '#ffffff' }} />
          <span>Setup Guide</span>
        </button>

        <button
          onClick={toggleTheme}
          title="Switch Scheme"
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          {isLight ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {isAuth && (
          activeView === 'projects' ? (
            <button
              className="landing-btn landing-btn-primary landing-btn-sm"
              style={{ padding: '9px 20px', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 600 }}
              onClick={() => setIsModalOpen(true)}
            >
              <Plus size={16} /> Deploy
            </button>
          ) : activeView === 'users' ? (
            <button
              className="landing-btn landing-btn-primary landing-btn-sm"
              style={{ padding: '9px 20px', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 600 }}
              onClick={() => openUserModal()}
            >
              <Plus size={16} /> Add User
            </button>
          ) : null
        )}
      </div>
    </header>
  );
}
