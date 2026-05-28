import React from 'react';

export default function Footer({ isAuth }) {
  const handleLogout = () => {
    localStorage.removeItem('dash_auth');
    window.location.reload();
  };

  const handleSignIn = () => {
    window.location.hash = '#login';
    window.location.reload();
  };

  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      padding: '40px 80px',
      background: 'var(--surface-solid)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '30px',
      flexWrap: 'wrap',
      width: '100%',
      boxSizing: 'border-box',
      fontFamily: "'Didact Gothic', sans-serif"
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', marginBottom: '12px' }}>
          <img
            src="./Black_Text_logo.png"
            className="footer-logo-light"
            alt="Deploy Engine Logo"
            style={{ height: '36px', width: 'auto' }}
            onError={(e) => e.target.style.display = 'none'}
          />
          <img
            src="./White_Text_logo.png"
            className="footer-logo-dark"
            alt="Deploy Engine Logo"
            style={{ height: '36px', width: 'auto' }}
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
        <p style={{
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          margin: '0 0 12px 0'
        }}>
          © {new Date().getFullYear()} DEPLOY ENGINE. All Rights Reserved. Crafted for Bespoke Cloud Architectures.
        </p>

        {isAuth && (
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#ef4444',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              transition: 'all 0.2s',
              outline: 'none'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'}
          >
            SIGN OUT SESSION
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <span style={{
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          letterSpacing: '0.05em'
        }}>
          Develope by Allysoft Solutions
        </span>
      </div>
    </footer>
  );
}
