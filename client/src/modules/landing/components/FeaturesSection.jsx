import React from 'react';
import { Layout, ShieldCheck, Server, Package, ArrowUpRight, Zap, CheckCircle2 } from 'lucide-react';
import { featureCards } from '../models/landingModel';

export default function FeaturesSection() {
  const getIcon = (id) => {
    switch (id) {
      case 'frontend': return <Layout size={22} style={{ color: 'var(--blue)' }} />;
      case 'admin': return <ShieldCheck size={22} style={{ color: 'var(--cyan)' }} />;
      case 'backend': return <Server size={22} style={{ color: '#a855f7' }} />;
      case 'package': return <Package size={22} style={{ color: '#34d399' }} />;
      default: return <Layout size={22} style={{ color: 'var(--blue)' }} />;
    }
  };

  const getTags = (id) => {
    switch (id) {
      case 'frontend': return ['React / HTML5', 'Responsive', 'SEO Pre-baked'];
      case 'admin': return ['Standalone CMS', 'JWT Secured', 'Media Manager'];
      case 'backend': return ['REST Endpoints', 'JSON APIs', 'Fast Latency'];
      case 'package': return ['Complete Source', 'Zero Lock-in', '1-Click Zip'];
      default: return ['Production Ready'];
    }
  };

  return (
    <section id="features" className="section-pad" style={{ background: '#f8fafc' }}>
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Application Stack</span>
          <h2>What you get with every application.</h2>
          <p>Every website template on Deploy Engine is a complete application package built for simple deployment and ongoing administration.</p>
        </div>

        <div className="get-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          {featureCards.map((feat) => (
            <div key={feat.id} className="get-card" style={{
              background: '#ffffff',
              borderRadius: '16px',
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
                  {getIcon(feat.id)}
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', background: 'var(--surface)', padding: '4px 10px', borderRadius: '20px' }}>
                  INCLUDED
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '18px', margin: '0 0 8px', color: 'var(--navy)', fontWeight: 700 }}>{feat.title}</h4>
                <p style={{ fontSize: '14px', margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>{feat.desc}</p>
              </div>

              {/* Visual Tech Stack Tags */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '12px', borderTop: '1px dashed var(--line)' }}>
                {getTags(feat.id).map((tag, idx) => (
                  <span key={idx} style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '4px 8px',
                    borderRadius: '6px',
                    background: '#f1f5f9',
                    color: '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <CheckCircle2 size={12} style={{ color: 'var(--blue)' }} /> {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
