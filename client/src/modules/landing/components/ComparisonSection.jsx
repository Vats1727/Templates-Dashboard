import React from 'react';
import { Check, X, Zap, Clock, ShieldCheck, DollarSign } from 'lucide-react';

export default function ComparisonSection() {
  const comparisonMatrix = [
    { feature: "Dedicated Admin Panel Included", deployEngine: true, traditional: false },
    { feature: "100% Source Code & Data Ownership", deployEngine: true, traditional: false },
    { feature: "Zero Monthly Subscription Fees", deployEngine: true, traditional: false },
    { feature: "Instant 5-Minute ZIP Deployment", deployEngine: true, traditional: false },
    { feature: "Deploy Anywhere (AWS, VPS, cPanel)", deployEngine: true, traditional: true },
    { feature: "Pre-Configured REST API & Database", deployEngine: true, traditional: false },
  ];

  return (
    <section id="comparison" className="section-pad" style={{ background: 'var(--paper)' }}>
      <div className="landing-wrap">
        <div className="section-head center">
          <span className="kicker">Why Deploy Engine</span>
          <h2>Speed-to-Market Comparison</h2>
          <p>See how deploying a pre-built website application compares to custom development from scratch.</p>
        </div>

        {/* Visual Metric Bar Graph */}
        <div className="metric-graph-card" style={{
          background: '#0B1220',
          borderRadius: '20px',
          padding: '36px',
          color: '#ffffff',
          marginBottom: '40px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--cyan)', fontWeight: 700 }}>BENCHMARK METRIC</span>
              <h3 style={{ fontSize: '1.4rem', margin: '4px 0 0 0', color: '#ffffff' }}>Time-to-Launch Comparison</h3>
            </div>
            <div style={{ background: 'rgba(34, 211, 238, 0.15)', border: '1px solid rgba(34, 211, 238, 0.3)', padding: '8px 18px', borderRadius: '50px', color: 'var(--cyan)', fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Zap size={16} /> 95% Faster Deployment
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Traditional Custom Dev */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: 'rgba(255,255,255,0.7)' }}>
                <span>Traditional Custom Development</span>
                <span style={{ color: '#ef4444' }}>120+ Hours</span>
              </div>
              <div style={{ height: '14px', background: 'rgba(255,255,255,0.08)', borderRadius: '7px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '90%', background: 'linear-gradient(90deg, #ef4444, #f87171)', borderRadius: '7px' }}></div>
              </div>
            </div>

            {/* Deploy Engine */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '8px', color: '#ffffff' }}>
                <span>Deploy Engine Pre-Built App</span>
                <span style={{ color: 'var(--cyan)' }}>5 Minutes</span>
              </div>
              <div style={{ height: '14px', background: 'rgba(255,255,255,0.08)', borderRadius: '7px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '8%', background: 'linear-gradient(90deg, #2f6fed, #22d3ee)', borderRadius: '7px', boxShadow: '0 0 12px rgba(34, 211, 238, 0.8)' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Comparison Matrix Table Graphic */}
        <div className="table-wrap" style={{ background: '#ffffff', borderRadius: '20px', border: '1px solid var(--line)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--paper-2)', borderBottom: '1px solid var(--line)' }}>
                <th style={{ padding: '20px 24px', fontSize: '0.9rem', color: 'var(--ink)' }}>Platform Capability</th>
                <th style={{ padding: '20px 24px', fontSize: '0.9rem', color: 'var(--blue)', fontWeight: 700, textAlign: 'center' }}>Deploy Engine</th>
                <th style={{ padding: '20px 24px', fontSize: '0.9rem', color: 'var(--ink-soft)', textAlign: 'center' }}>Traditional Dev</th>
              </tr>
            </thead>
            <tbody>
              {comparisonMatrix.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: idx === comparisonMatrix.length - 1 ? 'none' : '1px solid var(--line)' }}>
                  <td style={{ padding: '18px 24px', fontSize: '0.92rem', fontWeight: 600, color: 'var(--ink)' }}>{row.feature}</td>
                  <td style={{ padding: '18px 24px', textAlign: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(47, 111, 237, 0.1)', color: 'var(--blue)', padding: '6px 14px', borderRadius: '50px', fontWeight: 700, fontSize: '0.82rem' }}>
                      <Check size={14} /> Yes
                    </span>
                  </td>
                  <td style={{ padding: '18px 24px', textAlign: 'center' }}>
                    {row.traditional ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--paper-2)', color: 'var(--ink-soft)', padding: '6px 14px', borderRadius: '50px', fontSize: '0.82rem' }}>
                        <Check size={14} /> Yes
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', padding: '6px 14px', borderRadius: '50px', fontSize: '0.82rem' }}>
                        <X size={14} /> Extra Work
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
