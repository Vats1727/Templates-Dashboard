import React from 'react';
import { getCategoryCount } from '../../../shared/utils/helpers';

export default function CategoryBar({
  selectedCategory,
  setSelectedCategory,
  dbCategories = [],
  projects = []
}) {
  const catNames = (dbCategories || []).map(c => c.name);
  if (!catNames.some(n => n.toLowerCase() === 'general')) {
    catNames.unshift('General');
  }

  const allCategories = ['All', ...catNames];

  return (
    <div className="category-bar" style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: 15 }}>
      {allCategories.map(cat => {
        const count = getCategoryCount(cat, projects, dbCategories);
        const isSelected = selectedCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            className={`cat-tab ${isSelected ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: '500',
              cursor: 'pointer',
              background: isSelected ? 'var(--accent)' : 'var(--surface)',
              color: isSelected ? '#ffffff' : 'var(--text-muted)',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: isSelected ? '0 4px 12px rgba(6, 182, 212, 0.3)' : 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>{cat}</span>
            <span style={{
              background: isSelected ? 'rgba(255, 255, 255, 0.25)' : 'var(--input-bg)',
              color: isSelected ? '#ffffff' : 'var(--accent)',
              borderRadius: '12px',
              padding: '2px 8px',
              fontSize: '0.75rem',
              fontWeight: '700'
            }}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
