import React from 'react';

export default function LandingFooter({ scrollToSection, onExploreClick }) {
  return (
    <footer className="landing-footer">
      <div className="landing-wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <img src="./White_Text_logo.png" alt="Deploy Engine Logo" style={{ height: '44px', width: 'auto' }} onError={(e) => e.target.src = "./Black_Text_logo.png"} />
            <p>Production-ready website applications with dedicated admin environments. Deploy anywhere you choose.</p>
          </div>

          <div className="footer-col">
            <h5>Navigation</h5>
            <ul>
              <li><a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a></li>
              <li><a href="#deploy" onClick={(e) => { e.preventDefault(); scrollToSection('deploy'); }}>Deploy Anywhere</a></li>
              <li><a href="#admin" onClick={(e) => { e.preventDefault(); scrollToSection('admin'); }}>Admin System</a></li>
              <li><a href="#comparison" onClick={(e) => { e.preventDefault(); scrollToSection('comparison'); }}>Comparison</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Platform</h5>
            <ul>
              <li><a href="#industries" onClick={(e) => { e.preventDefault(); scrollToSection('industries'); }}>Industries</a></li>
              <li><a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }}>FAQ</a></li>
              <li><button type="button" onClick={onExploreClick} style={{ background: 'none', border: 'none', color: 'inherit', padding: 0, font: 'inherit', cursor: 'pointer', textAlign: 'left' }}>Template Vault</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Architecture</h5>
            <ul>
              <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Bespoke Cloud Infrastructure</span></li>
              <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Dedicated Admin Panel</span></li>
              <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Production Installer</span></li>
              <li><span style={{ fontSize: '14px', color: 'rgba(255, 255, 255, .68)' }}>Full Control System</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 DEPLOY ENGINE. All Rights Reserved.</span>
          <span>Developed by Allysoft Solutions</span>
        </div>
      </div>
    </footer>
  );
}
