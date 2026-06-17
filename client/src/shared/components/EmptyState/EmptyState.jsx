import React from 'react';

export default function EmptyState({ title = "No items found", description = "Get started by creating a new item." }) {
  return (
    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
      <h3>{title}</h3>
      <p style={{ fontSize: '0.9rem' }}>{description}</p>
    </div>
  );
}
