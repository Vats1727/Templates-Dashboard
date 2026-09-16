import React from 'react';
import { Stethoscope, Factory, Briefcase, ShoppingBag, ArrowRight, Sparkles, Building2 } from 'lucide-react';

export default function IndustriesSection({ onExploreClick }) {
  const industries = [
    {
      title: 'Healthcare & Wellness',
      desc: 'Clinical websites with online appointment booking, patient portal, and Hijama therapy management.',
      icon: <Stethoscope size={24} style={{ color: 'var(--blue)' }} />,
      tag: '8+ Templates',
      features: ['Appointment Booking', 'Patient CMS', 'HIPAA Ready']
    },
    {
      title: 'Industrial & Manufacturing',
      desc: 'High-conversion product showcases for brass components, hardware export, and B2B catalogs.',
      icon: <Factory size={24} style={{ color: '#f59e0b' }} />,
      tag: '6+ Templates',
      features: ['RFQs & Inquiries', 'B2B Product Catalog', 'Multi-Currency']
    },
    {
      title: 'Corporate & SaaS',
      desc: 'Modern landing pages for software platforms, agencies, IT consultancies, and enterprise services.',
      icon: <Briefcase size={24} style={{ color: 'var(--cyan-dark, #0284c7)' }} />,
      tag: '12+ Templates',
      features: ['Lead Generation', 'Pricing Tables', 'Dark Mode']
    },
    {
      title: 'E-Commerce & Retail',
      desc: 'Turnkey online stores with product catalog management, order processing, and payment gateways.',
      icon: <ShoppingBag size={24} style={{ color: '#10b981' }} />,
      tag: '10+ Templates',
      features: ['Inventory CMS', 'Payment Gateways', 'Order Tracking']
    }
  ];

  return (
    <section id="industries" className="section-pad">
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Industries</span>
          <h2>Built for real business verticals.</h2>
          <p>Explore production-ready template applications pre-tailored for a wide variety of business domains.</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '24px',
          marginTop: '32px'
        }}>
          {industries.map((ind, idx) => (
            <div key={idx} style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              border: '1px solid var(--line)',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: '14px',
                  background: 'var(--paper)',
                  border: '1px solid var(--line)',
                  display: 'grid',
                  placeItems: 'center'
                }}>
                  {ind.icon}
                </div>
                <span style={{ fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: '#f1f5f9', color: 'var(--navy)' }}>
                  {ind.tag}
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '18px', margin: '0 0 8px', color: 'var(--navy)', fontWeight: 700 }}>{ind.title}</h4>
                <p style={{ fontSize: '13px', margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>{ind.desc}</p>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {ind.features.map((feat, fIdx) => (
                  <span key={fIdx} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 8px', borderRadius: '6px', background: '#f8fafc', color: 'var(--navy)', border: '1px solid var(--line)' }}>
                    {feat}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={onExploreClick}
                style={{
                  marginTop: 'auto',
                  paddingTop: '12px',
                  background: 'none',
                  border: 'none',
                  borderTop: '1px dashed var(--line)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--blue)',
                  fontWeight: 600,
                  fontSize: '13px'
                }}
              >
                <span>Browse {ind.title} Templates</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
