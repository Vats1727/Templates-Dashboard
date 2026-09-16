import React from 'react';
import { ArrowRight, ChevronDown, Package, Server, Sliders } from 'lucide-react';

export default function HeroSection({ onExploreClick, scrollToSection }) {
  return (
    <section className="hero">
      <div className="landing-wrap hero-grid">
        <div className="hero-copy">
          <span className="kicker">Production-ready website applications</span>
          <h1>Professional websites you can deploy anywhere.</h1>
          <p className="lede">
            Discover professionally built website applications with dedicated admin environments. Purchase a website, deploy it on your own infrastructure, and manage it through its own admin panel.
          </p>
          <div className="hero-ctas">
            <button type="button" className="landing-btn landing-btn-primary" onClick={onExploreClick}>
              <span>Explore Templates</span>
              <ArrowRight size={16} />
            </button>
            <button type="button" className="landing-btn landing-btn-ghost-dark" onClick={() => scrollToSection('how-it-works')}>
              <span>How It Works</span>
              <ChevronDown size={16} />
            </button>
          </div>
          <div className="hero-note">
            <div className="dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span>No subscription lock-in. Full source code included.</span>
          </div>
        </div>

        {/* Hero 3D Product Visual Mockup */}
        <div className="hero-visual">
          <div className="visual-tag tag-website">
            <span className="pip"></span> Website Application
          </div>

          <div className="browser">
            <div className="browser-bar">
              <span className="dot red"></span>
              <span className="dot yellow"></span>
              <span className="dot green"></span>
              <span className="url">https://yourdomain.com</span>
            </div>
            <div className="browser-main">
              <div className="fake-hero-block"></div>
              <div className="fake-hero-block short"></div>
              <div className="fake-row">
                <div className="fake-card card-accent-1"></div>
                <div className="fake-card card-accent-2"></div>
              </div>
              <div className="fake-cta"></div>
            </div>
          </div>

          {/* 3D Floating Layered Admin Window Preview */}
          <div className="browser admin-float">
            <div className="browser-bar">
              <span className="dot red"></span>
              <span className="dot yellow"></span>
              <span className="dot green"></span>
              <span className="url">yourdomain.com/admin</span>
            </div>
            <div className="browser-main">
              <div className="admin-side">
                <div className="admin-nav">
                  <div className="line active"></div>
                  <div className="line"></div>
                  <div className="line"></div>
                </div>
                <div className="admin-main">
                  <div className="admin-stat stat-active"></div>
                  <div className="admin-stat"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="visual-tag tag-admin">
            <span className="pip"></span> Dedicated Admin Environment
          </div>

          <div className="visual-tag tag-server">
            <span className="pip"></span> Dedicated Cloud Server
          </div>
        </div>
      </div>
    </section>
  );
}
