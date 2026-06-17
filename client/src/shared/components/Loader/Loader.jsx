import React from 'react';
import { RefreshCw } from 'lucide-react';

export default function Loader({ message = "Loading..." }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', color: 'var(--text-muted)' }}>
      <RefreshCw className="spin" size={32} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
      <p style={{ fontSize: '0.95rem' }}>{message}</p>
    </div>
  );
}
