import React from 'react';
import { ChevronDown } from 'lucide-react';
import { faqItems } from '../models/landingModel';

export default function FaqSection({ openFaqIndices, toggleFaq }) {
  return (
    <section id="faq" className="section-pad">
      <div className="landing-wrap">
        <div className="section-head center">
          <span className="kicker">Got Questions?</span>
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about Deploy Engine website applications, licenses, and deployment.</p>
        </div>

        <div className="faq-grid">
          {faqItems.map((faq, idx) => {
            const isOpen = openFaqIndices.includes(idx);
            return (
              <div key={idx} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <div
                  className="faq-question"
                  onClick={() => toggleFaq(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleFaq(idx); }}
                >
                  <span>{faq.question}</span>
                  <ChevronDown className="faq-icon" />
                </div>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
