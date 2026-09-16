import React, { useState, useEffect } from 'react';

export default function UploadModal({
  isOpen,
  onClose,
  onSubmit,
  dbCategories = []
}) {
  const [selectedUploadCategories, setSelectedUploadCategories] = useState([]);

  // Reset category selection when modal is opened or closed, defaulting to 'General' ID
  useEffect(() => {
    if (isOpen) {
      const generalCat = dbCategories.find(c => c.name.toLowerCase() === 'general');
      setSelectedUploadCategories(generalCat ? [generalCat.id] : []);
    }
  }, [isOpen, dbCategories]);

  if (!isOpen) return null;

  const fallbackId = dbCategories.find(c => c.name.toLowerCase() === 'general')?.id || '';

  return (
    <div className="modal-mask">
      <form className="glass-box" onSubmit={onSubmit}>
        <h2 style={{ marginBottom: 15 }}>Initiate Launch</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.9rem' }}>Select a ready production .zip bundle to inject directly into your cloud engine.</p>
        <div className="input-wrap">
          <input name="projectName" className="input-field" placeholder="Internal Label (Display Name)" required />
        </div>
        <div className="input-wrap">
          <input name="price" type="number" step="0.01" min="0" className="input-field" placeholder="Price (Rupee)" required />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Select Categories (Select multiple)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {dbCategories.map(cat => {
              const isSelected = selectedUploadCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedUploadCategories(prev => prev.filter(id => id !== cat.id));
                    } else {
                      setSelectedUploadCategories(prev => [...prev, cat.id]);
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '16px',
                    border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                    fontSize: '0.8rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    background: isSelected ? 'var(--accent)' : 'transparent',
                    color: isSelected ? '#ffffff' : 'var(--text-muted)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
          <input
            type="hidden"
            name="category"
            value={selectedUploadCategories.length > 0 ? selectedUploadCategories.join(', ') : fallbackId}
          />
        </div>
        <div className="input-wrap" style={{ marginBottom: 20 }}>
          <input
            type="file"
            name="zipFile"
            accept=".zip"
            className="input-field"
            style={{ padding: '10px' }}
            required
            onChange={(e) => {
              const file = e.target.files[0];
              if (file && /\s/.test(file.name)) {
                setZipNotice(`Notice: '${file.name}' has spaces. It will be cleanly formatted to '${file.name.replace(/\s+/g, '_')}' for deployment.`);
              } else {
                setZipNotice('');
              }
            }}
          />
          {zipNotice && (
            <span style={{ fontSize: '0.78rem', color: 'var(--accent)', marginTop: 6, display: 'block', fontWeight: 500 }}>
              {zipNotice}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 2 }}>Extract & Deploy</button>
        </div>
      </form>
    </div>
  );
}
