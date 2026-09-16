import React from 'react';
import { XCircle, CheckCircle2, ShieldCheck, Database, HardDrive, Key, Sparkles } from 'lucide-react';

export default function OwnershipSection() {
  return (
    <section id="ownership" className="section-pad" style={{ background: 'var(--paper)' }}>
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Ownership &amp; Control</span>
          <h2>Complete ownership. Zero monthly platform tax.</h2>
          <p>No platform lock-in, no recurring monthly software fees for hosting your own site, and no restrictions on custom code modifications.</p>
        </div>

        {/* Visual SaaS vs Deploy Engine Comparison Card Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
          marginTop: '32px'
        }}>
          {/* Traditional SaaS Platform */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid #fee2e2',
            boxShadow: '0 10px 30px rgba(239, 68, 68, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#ef4444', letterSpacing: '0.05em' }}>TRADITIONAL SAAS BUILDERS</span>
              <span style={{ fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: '#fef2f2', color: '#ef4444' }}>
                Subscription Lock-In
              </span>
            </div>

            <h3 style={{ fontSize: '20px', margin: 0, color: 'var(--navy)', fontWeight: 700 }}>Rental Model</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--muted)' }}>
                <XCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                <span>Monthly recurring fees ($29 - $299/mo forever)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--muted)' }}>
                <XCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                <span>No source code access — locked into proprietary builder</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--muted)' }}>
                <XCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                <span>Data stored on shared third-party servers</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--muted)' }}>
                <XCircle size={18} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                <span>If you stop paying, your website shuts down completely</span>
              </div>
            </div>
          </div>

          {/* Deploy Engine Model */}
          <div style={{
            background: 'var(--navy)',
            color: '#ffffff',
            borderRadius: '20px',
            padding: '28px',
            border: '2px solid var(--blue)',
            boxShadow: '0 20px 50px rgba(37, 99, 235, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--cyan)', letterSpacing: '0.05em' }}>DEPLOY ENGINE MODEL</span>
              <span style={{ fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px', background: 'rgba(56, 189, 248, 0.15)', color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Sparkles size={12} /> 100% Full Ownership
              </span>
            </div>

            <h3 style={{ fontSize: '20px', margin: 0, color: '#ffffff', fontWeight: 700 }}>One-Time Purchase</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
                <span><strong>Pay once, host forever:</strong> Zero recurring software fees</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
                <span><strong>Full source code access:</strong> Modify frontend &amp; admin panel freely</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
                <span><strong>100% Data Privacy:</strong> User leads stored on your private server</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle2 size={18} style={{ color: '#34d399', flexShrink: 0, marginTop: 2 }} />
                <span><strong>Host anywhere:</strong> cPanel, VPS, AWS, Docker, or bare metal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
