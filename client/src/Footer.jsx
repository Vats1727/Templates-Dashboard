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
