import React from 'react';
import { ArrowRight, Code, Server, Database, Shield, Cpu, Layers, CheckCircle2, Globe } from 'lucide-react';

export default function AudienceSection({ onExploreClick }) {
  return (
    <>
      {/* SYSTEM ARCHITECTURE DIAGRAM SECTION */}
      <section className="audience-section" id="architecture" style={{ background: 'var(--navy)', color: '#ffffff', padding: '80px 0', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="landing-wrap">
          <div className="section-head" style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="kicker" style={{ color: 'var(--cyan)' }}>System Architecture</span>
            <h2 style={{ color: '#ffffff' }}>End-to-End Enterprise Architecture Out-of-the-Box</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '680px', margin: '12px auto 0' }}>
              Every template is structured with decoupled layers ensuring speed, data privacy, and effortless scalability.
            </p>
          </div>

          {/* Node Diagram Visual Flow */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            position: 'relative'
          }}>
            {/* Node 1 */}
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 42, height: 42, borderRadius: '12px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', display: 'grid', placeItems: 'center' }}>
                  <Globe size={22} />
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8' }}>STEP 01</span>
              </div>
              <h3 style={{ fontSize: '18px', color: '#ffffff', margin: 0, fontWeight: 700 }}>Client Frontend</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.5 }}>
                Blazing fast static or hybrid UI with pre-rendered pages &amp; dynamic hydration.
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto' }}>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>Vanilla / React</span>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>SEO Ready</span>
              </div>
            </div>

            {/* Node 2 */}
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 42, height: 42, borderRadius: '12px', background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', display: 'grid', placeItems: 'center' }}>
                  <Server size={22} />
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' }}>STEP 02</span>
              </div>
              <h3 style={{ fontSize: '18px', color: '#ffffff', margin: 0, fontWeight: 700 }}>REST API Gateway</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.5 }}>
                Secure API routing layer with input validation, JWT auth, &amp; CORS protection.
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto' }}>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>PHP / Node</span>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>JWT Auth</span>
              </div>
            </div>

            {/* Node 3 */}
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 42, height: 42, borderRadius: '12px', background: 'rgba(52, 211, 153, 0.15)', color: '#34d399', display: 'grid', placeItems: 'center' }}>
                  <Database size={22} />
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: 'rgba(52, 211, 153, 0.2)', color: '#34d399' }}>STEP 03</span>
              </div>
              <h3 style={{ fontSize: '18px', color: '#ffffff', margin: 0, fontWeight: 700 }}>Private Storage</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.5 }}>
                Isolated database storage with automated schema migrations &amp; query optimization.
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto' }}>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>MySQL / SQLite</span>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>Encrypted</span>
              </div>
            </div>

            {/* Node 4 */}
            <div style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(251, 191, 36, 0.3)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 42, height: 42, borderRadius: '12px', background: 'rgba(251, 191, 36, 0.15)', color: '#fbbf24', display: 'grid', placeItems: 'center' }}>
                  <Cpu size={22} />
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: 'rgba(251, 191, 36, 0.2)', color: '#fbbf24' }}>STEP 04</span>
              </div>
              <h3 style={{ fontSize: '18px', color: '#ffffff', margin: 0, fontWeight: 700 }}>Dedicated Admin</h3>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.5 }}>
                Full-featured control panel to edit content, manage media, and monitor traffic live.
              </p>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto' }}>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>CMS Control</span>
                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', color: 'rgba(255,255,255,0.8)' }}>Zero Code</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEVELOPERS & AGENCIES ROLE CARDS */}
      <section className="audience-section" id="developers" style={{ padding: '80px 0' }}>
        <div className="landing-wrap">
          <div className="audience-row">
            <div className="audience-copy">
              <span className="kicker">For Developers &amp; Agencies</span>
              <h2>Built for developers. Ready for businesses.</h2>
              <p>Stop wasting weeks re-building auth, database schemas, and admin panels for every client project.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', margin: '24px 0 32px' }}>
                <div style={{ padding: '16px', background: 'var(--paper)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--blue)' }}>80%</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>Development Time Saved</div>
                </div>
                <div style={{ padding: '16px', background: 'var(--paper)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--blue)' }}>100%</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>Source Code Ownership</div>
                </div>
              </div>

              <button type="button" className="landing-btn landing-btn-primary" onClick={onExploreClick}>
                <span>Explore Templates</span>
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="audience-visual">
              <div style={{ display: 'grid', gap: '16px', width: '100%' }}>
                <div style={{ background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid var(--line)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(37, 99, 235, 0.1)', color: 'var(--blue)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Code size={22} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--navy)' }}>Clean Modular Code</h4>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted)' }}>Structured cleanly for effortless customization and extension.</p>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid var(--line)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(56, 189, 248, 0.1)', color: 'var(--cyan-dark, #0284c7)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Layers size={22} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--navy)' }}>Multi-Tenant Ready</h4>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted)' }}>Deploy separate instances per client with custom branding.</p>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid var(--line)', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(34, 197, 94, 0.1)', color: '#16a34a', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--navy)' }}>1-Click Deployment</h4>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted)' }}>Host anywhere on cPanel, VPS, AWS, or Docker containers.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
