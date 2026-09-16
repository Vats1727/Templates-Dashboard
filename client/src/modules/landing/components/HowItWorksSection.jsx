import React from 'react';
import { ShoppingBag, Settings2, Rocket, ShieldCheck, ArrowRight } from 'lucide-react';

export default function HowItWorksSection() {
  const steps = [
    {
      num: '01',
      title: 'Pick Template',
      desc: 'Browse our curated vault of industry-tailored website application templates.',
      icon: <ShoppingBag size={22} style={{ color: 'var(--blue)' }} />,
      tag: 'Browse Vault'
    },
    {
      num: '02',
      title: 'Customize & Config',
      desc: 'Tailor brand logos, colors, content fields, and settings to fit your needs.',
      icon: <Settings2 size={22} style={{ color: 'var(--cyan)' }} />,
      tag: 'Zero Code'
    },
    {
      num: '03',
      title: 'One-Click Deploy',
      desc: 'Export production code package or deploy directly to your hosting server.',
      icon: <Rocket size={22} style={{ color: '#a855f7' }} />,
      tag: '< 5 Mins'
    },
    {
      num: '04',
      title: 'Manage via Admin',
      desc: 'Use your dedicated admin panel to update text, products, and media live.',
      icon: <ShieldCheck size={22} style={{ color: '#34d399' }} />,
      tag: 'Instant Control'
    }
  ];

  return (
    <section id="how-it-works" className="section-pad">
      <div className="landing-wrap">
        <div className="section-head center">
          <span className="kicker">Simple Process</span>
          <h2>How Deploy Engine works.</h2>
          <p>Four straightforward steps from selection to complete management of your website application.</p>
        </div>

        {/* Visual 4-Step Pipeline Flow */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px',
          marginTop: '40px',
          position: 'relative'
        }}>
          {steps.map((step, idx) => (
            <div key={step.num} style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '28px 24px',
              border: '1px solid var(--line)',
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{
                  width: 50,
                  height: 50,
                  borderRadius: '16px',
                  background: 'var(--paper)',
                  border: '1px solid var(--line)',
                  display: 'grid',
                  placeItems: 'center'
                }}>
                  {step.icon}
                </div>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '20px',
                  background: '#f1f5f9',
                  color: 'var(--navy)'
                }}>
                  {step.tag}
                </span>
              </div>

              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--blue)', letterSpacing: '0.05em' }}>STEP {step.num}</span>
                <h4 style={{ fontSize: '18px', margin: '4px 0 8px', color: 'var(--navy)', fontWeight: 700 }}>{step.title}</h4>
                <p style={{ fontSize: '13px', margin: 0, color: 'var(--muted)', lineHeight: 1.5 }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
