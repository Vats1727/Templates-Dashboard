import React from 'react';

export default function CategoryBar({
  selectedCategory,
  setSelectedCategory,
  availableCategories
}) {
  return (
    <div className="category-bar" style={{ display: 'flex', gap: 10, marginBottom: 25, flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: 15 }}>
      {['All', ...availableCategories.filter(c => c !== 'General')].map(cat => (
        <button
          key={cat}
          className={`cat-tab ${selectedCategory === cat ? 'active' : ''}`}
          onClick={() => setSelectedCategory(cat)}
          style={{
            padding: '8px 16px',
            borderRadius: '20px',
            border: 'none',
            fontSize: '0.85rem',
            fontWeight: '500',
            cursor: 'pointer',
            background: selectedCategory === cat ? 'var(--accent)' : 'var(--surface)',
            color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: selectedCategory === cat ? '0 4px 12px rgba(99, 102, 241, 0.3)' : 'none',
          }}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
