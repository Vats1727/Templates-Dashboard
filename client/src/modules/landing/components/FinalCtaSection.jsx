import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function FinalCtaSection({ onExploreClick, scrollToSection }) {
  return (
    <section className="final-cta">
      <div className="landing-wrap">
        <h2>Find your next website.</h2>
        <p>Choose a professionally built template, purchase it, deploy it your way, and take control of your website.</p>
        <div className="final-ctas">
          <button type="button" className="landing-btn landing-btn-primary" onClick={onExploreClick}>
            <span>Explore Templates</span>
            <ArrowRight size={16} />
          </button>
          <button type="button" className="landing-btn landing-btn-ghost-dark" onClick={() => scrollToSection('industries')}>
            <span>Browse Industries</span>
          </button>
        </div>
      </div>
    </section>
  );
}
