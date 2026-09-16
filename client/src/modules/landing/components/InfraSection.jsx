import React from 'react';
import { Server, Cpu, Cloud, Container, HardDrive, Laptop, Zap } from 'lucide-react';

export default function InfraSection() {
  const infraOptions = [
    { title: "cPanel / Shared Hosting", badge: "Instant Zip Extract", icon: <Server size={20} />, tag: "PHP / HTML" },
    { title: "VPS (DigitalOcean / Linode)", badge: "Root Access", icon: <Cpu size={20} />, tag: "Nginx / Apache" },
    { title: "AWS Cloud Infrastructure", badge: "Auto-Scalable", icon: <Cloud size={20} />, tag: "EC2 / Lightsail" },
    { title: "Docker Container Engines", badge: "Cloud Native", icon: <Container size={20} />, tag: "Docker Compose" },
    { title: "Custom Bare-Metal Servers", badge: "Max Security", icon: <HardDrive size={20} />, tag: "Dedicated Hardware" },
    { title: "Localhost / On-Premise", badge: "Offline Mode", icon: <Laptop size={20} />, tag: "XAMPP / Node" },
  ];

  return (
    <section id="deploy" className="section-pad infra-section">
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Infrastructure Freedom</span>
          <h2>Deploy anywhere you choose.</h2>
          <p>No proprietary platforms or vendor lock-in. Your website application runs on standard web servers and infrastructure you already trust.</p>
        </div>

        <div className="infra-grid">
          {infraOptions.map((item, idx) => (
            <div key={idx} className="infra-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="infra-icon">
                  {item.icon}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, background: 'rgba(34, 211, 238, 0.14)', color: 'var(--cyan)', padding: '4px 10px', borderRadius: '50px', border: '1px solid rgba(34, 211, 238, 0.3)' }}>
                  {item.badge}
                </span>
              </div>
              <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#ffffff' }}>{item.title}</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.55)', marginTop: 'auto' }}>
                <Zap size={13} style={{ color: 'var(--cyan)' }} />
                <span>{item.tag}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="infra-note" style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.03)', padding: '16px 20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Zap size={18} style={{ color: 'var(--cyan)' }} />
          <span>Deploy Engine provides the complete application package and source code. You deploy and host it on your own server or hosting provider with total freedom.</span>
        </div>
      </div>
    </section>
  );
}
