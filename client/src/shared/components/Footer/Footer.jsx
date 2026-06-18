import React from 'react';

export default function Footer({ isAuth }) {
  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      padding: '14px 0 12px 0',
      background: 'transparent',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '20px',
      flexWrap: 'wrap',
      width: '100%',
      boxSizing: 'border-box',
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      marginTop: '40px'
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: '8px' }}>
          <img
            src="./Black_Text_logo.png"
            className="footer-logo-light"
            alt="Deploy Engine Logo"
            style={{ height: '24px', width: 'auto' }}
            onError={(e) => e.target.style.display = 'none'}
          />
          <img
            src="./White_Text_logo.png"
            className="footer-logo-dark"
            alt="Deploy Engine Logo"
            style={{ height: '24px', width: 'auto' }}
            onError={(e) => e.target.style.display = 'none'}
          />
        </div>
        <p style={{
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          margin: 0,
          opacity: 0.8
        }}>
          © {new Date().getFullYear()} DEPLOY ENGINE. All Rights Reserved. Crafted for Bespoke Cloud Architectures.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <span style={{
          fontSize: '0.78rem',
          color: 'var(--text-muted)',
          letterSpacing: '0.02em',
          fontWeight: '500',
          opacity: 0.8
        }}>
          Developed by Allysoft Solutions
        </span>
      </div>
    </footer>
  );
}
