import React from 'react';
import { valueCards } from '../models/landingModel';

export default function ValueStrip() {
  return (
    <section className="value-strip">
      <div className="landing-wrap" style={{ padding: '36px 28px' }}>
        <div className="value-grid">
          {valueCards.map((item, idx) => (
            <div key={idx} className="value-item">
              <div className="check">✓</div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
