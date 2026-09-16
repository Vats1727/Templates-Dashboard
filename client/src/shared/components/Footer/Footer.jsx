import React from 'react';

export default function Footer({ isAuth, setActiveView }) {
  return (
    <footer className="landing-footer" style={{
      background: '#0B1220',
      color: 'rgba(255, 255, 255, .7)',
      borderTop: '1px solid rgba(255, 255, 255, .1)',
      borderLeft: 'none',
      borderRight: 'none',
      borderBottom: 'none',
      borderRadius: '0',
      marginTop: '60px',
      padding: '0 40px',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      <div className="footer-top" style={{ padding: '44px 0 32px' }}>
        <div className="footer-brand">
          <img src="./White_Text_logo.png" alt="Deploy Engine Logo" style={{ height: '38px', width: 'auto', marginBottom: '14px' }} onError={(e) => e.target.src = "./Black_Text_logo.png"} />
          <p style={{ fontSize: '13.8px', color: 'rgba(255, 255, 255, .5)', maxWidth: '280px', margin: 0, lineHeight: '1.6' }}>
            Production-ready website template solutions featuring dedicated administration environments for full control over content and deployment architecture.
          </p>
        </div>

        <div className="footer-col">
          <h5 style={{ fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '.06em', color: 'rgba(255, 255, 255, .4)', marginBottom: '14px', fontWeight: 600 }}>Architecture</h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Bespoke Cloud Infrastructure</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Dedicated Admin Environment</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Production Installer</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Full Control System</span></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 style={{ fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '.06em', color: 'rgba(255, 255, 255, .4)', marginBottom: '14px', fontWeight: 600 }}>Platform</h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Instant Deployment Engine</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Production Ready Templates</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Live Interactive Simulator</span></li>
            <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Multi-Category Showcase</span></li>
          </ul>
        </div>

        <div className="footer-col">
          <h5 style={{ fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '.06em', color: 'rgba(255, 255, 255, .4)', marginBottom: '14px', fontWeight: 600 }}>Navigation</h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {setActiveView && (
              <>
                <li><button type="button" onClick={() => setActiveView('landing')} style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, .68)', padding: 0, font: 'inherit', fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}>Home</button></li>
                <li><button type="button" onClick={() => setActiveView('projects')} style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, .68)', padding: 0, font: 'inherit', fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}>Template Vault</button></li>
                <li><button type="button" onClick={() => setActiveView('guide')} style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, .68)', padding: 0, font: 'inherit', fontSize: '14px', cursor: 'pointer', textAlign: 'left' }}>Setup Guide</button></li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="footer-bottom" style={{ borderTop: '1px solid rgba(255, 255, 255, .08)', padding: '20px 0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'rgba(255, 255, 255, .42)', flexWrap: 'wrap', gap: '10px' }}>
        <span>© {new Date().getFullYear()} DEPLOY ENGINE. All Rights Reserved.</span>
        <span>Developed by Allysoft Solutions</span>
      </div>
    </footer>
  );
}
