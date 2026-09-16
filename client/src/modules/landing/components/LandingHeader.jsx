import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function LandingHeader({
  isMobileMenuOpen,
  toggleMobileMenu,
  closeMobileMenu,
  scrollToSection,
  onExploreClick
}) {
  return (
    <header className="landing-header">
      <div className="landing-wrap landing-nav">
        <a href="#top" className="landing-brand" aria-label="Deploy Engine home" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <img src="./White_Text_logo.png" alt="Deploy Engine Logo" style={{ height: '48px', width: 'auto' }} onError={(e) => e.target.src = "./Black_Text_logo.png"} />
        </a>

        <nav className="nav-links">
          <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
          <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
          <a href="#deploy" onClick={(e) => { e.preventDefault(); scrollToSection('deploy'); }}>Deploy Anywhere</a>
          <a href="#admin" onClick={(e) => { e.preventDefault(); scrollToSection('admin'); }}>Admin System</a>
          <a href="#ownership" onClick={(e) => { e.preventDefault(); scrollToSection('ownership'); }}>Ownership</a>
          <a href="#industries" onClick={(e) => { e.preventDefault(); scrollToSection('industries'); }}>Industries</a>
          <a href="#comparison" onClick={(e) => { e.preventDefault(); scrollToSection('comparison'); }}>Comparison</a>
          <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }}>FAQ</a>
        </nav>

        <div className="nav-right">
          <button type="button" className="landing-btn landing-btn-primary landing-btn-sm" onClick={onExploreClick}>
            <span>Explore Templates</span>
            <ArrowRight size={14} />
          </button>

          <button
            type="button"
            className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}
            aria-label="Toggle navigation menu"
            onClick={toggleMobileMenu}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
        <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
        <a href="#deploy" onClick={(e) => { e.preventDefault(); scrollToSection('deploy'); }}>Deploy Anywhere</a>
        <a href="#admin" onClick={(e) => { e.preventDefault(); scrollToSection('admin'); }}>Admin System</a>
        <a href="#ownership" onClick={(e) => { e.preventDefault(); scrollToSection('ownership'); }}>Ownership</a>
        <a href="#industries" onClick={(e) => { e.preventDefault(); scrollToSection('industries'); }}>Industries</a>
        <a href="#comparison" onClick={(e) => { e.preventDefault(); scrollToSection('comparison'); }}>Comparison</a>
        <a href="#faq" onClick={(e) => { e.preventDefault(); scrollToSection('faq'); }}>FAQ</a>

        <div className="mm-actions">
          <button type="button" className="landing-btn landing-btn-primary landing-btn-block" onClick={onExploreClick}>
            <span>Explore Templates</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}
