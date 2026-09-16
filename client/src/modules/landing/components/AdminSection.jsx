import React from 'react';
import { ShieldCheck, Cpu, Database, Lock, Server, Zap, Activity, HardDrive } from 'lucide-react';

export default function AdminSection() {
  return (
    <section id="admin" className="section-pad">
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Management Included</span>
          <h2>A dedicated admin environment for every website.</h2>
          <p>Unlike standard static templates, every Deploy Engine application includes its own backend administration panel for full control over content, media, and system settings.</p>
        </div>

        {/* Dynamic Telemetry Status Bar */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          background: 'var(--navy)',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '16px 16px 0 0',
          fontSize: '13px',
          fontWeight: 600,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399' }}></span>
              System Live
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.7)' }}>
              <Database size={14} style={{ color: 'var(--cyan)' }} /> DB: Connected
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.7)' }}>
              <Lock size={14} style={{ color: '#38bdf8' }} /> SSL: Active (256-bit)
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.7)' }}>
              <Zap size={14} style={{ color: '#fbbf24' }} /> API Latency: 18ms
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--cyan)' }}>
            <Activity size={14} /> 100% Isolated Environment
          </div>
        </div>

        <div className="admin-split" style={{ borderRadius: '0 0 24px 24px', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.15)', border: '1px solid var(--line)', overflow: 'hidden' }}>
          {/* Left Pane - Website Frontend */}
          <div className="split-pane left" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="split-head" style={{ padding: '16px 24px', background: 'var(--paper)', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Server size={16} style={{ color: 'var(--blue)' }} />
                <span className="label" style={{ fontSize: '14px', fontWeight: 600 }}>Public Frontend View</span>
              </div>
              <span className="path" style={{ fontSize: '12px', padding: '4px 12px', background: 'var(--surface)', borderRadius: '6px' }}>/index.html</span>
            </div>
            <div className="split-body" style={{ padding: '20px', background: 'var(--paper)', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--line)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)', background: '#ffffff' }}>
                <img
                  src="./website_frontend_preview.png"
                  alt="Website Frontend Preview"
                  style={{ width: '100%', height: '320px', display: 'block', objectFit: 'cover', objectPosition: 'top left' }}
                />
              </div>
              
              {/* Micro feature pills for frontend */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat( auto-fit, minmax(130px, 1fr) )', gap: '10px' }}>
                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--line)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--navy)' }}>Fast Loading</div>
                  <div style={{ color: 'var(--muted)', fontSize: '11px' }}>Under 0.8s FCP</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--line)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--navy)' }}>SEO Optimized</div>
                  <div style={{ color: 'var(--muted)', fontSize: '11px' }}>Meta & OpenGraph</div>
                </div>
                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--line)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--navy)' }}>Responsive</div>
                  <div style={{ color: 'var(--muted)', fontSize: '11px' }}>Mobile & Desktop</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Pane - Dedicated Admin Environment */}
          <div className="split-pane right" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="split-head" style={{ padding: '16px 24px', background: '#0b1220', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Cpu size={16} style={{ color: 'var(--cyan)' }} />
                <span className="label" style={{ color: 'var(--cyan)', fontSize: '14px', fontWeight: 600 }}>Dedicated Admin Dashboard</span>
              </div>
              <span className="path" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontSize: '12px', padding: '4px 12px', borderRadius: '6px', fontWeight: 600 }}>/admin/dashboard</span>
            </div>
            <div className="split-body" style={{ padding: '20px', background: '#080d1a', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.15)', boxShadow: '0 12px 32px rgba(0,0,0,0.5)', background: '#0b1220' }}>
                <img
                  src="./admin_environment_preview.png"
                  alt="Dedicated Admin Environment Preview"
                  style={{ width: '100%', height: '320px', display: 'block', objectFit: 'cover', objectPosition: 'top left' }}
                />
              </div>

              {/* Micro feature pills for admin */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat( auto-fit, minmax(130px, 1fr) )', gap: '10px' }}>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: '#ffffff' }}>Content CMS</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>No-code editing</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: '#ffffff' }}>Role Control</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>Multi-user access</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '12px' }}>
                  <div style={{ fontWeight: 600, color: '#ffffff' }}>Media Manager</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>Drag & drop uploads</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="admin-caveat" style={{ marginTop: '20px' }}>
          <ShieldCheck size={18} style={{ color: 'var(--blue)', flexShrink: 0 }} />
          <span>Each template includes a fully standalone admin control center. Manage text, images, products, and configurations securely without touching code files.</span>
        </div>
      </div>
    </section>
  );
}
