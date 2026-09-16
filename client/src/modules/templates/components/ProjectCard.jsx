import React from 'react';
import { Globe, Key, Package, CheckCircle2, X } from 'lucide-react';
import CredentialEditor from './CredentialEditor';

export default function ProjectCard({
  project,
  isAuth,
  openSettingsCardIds,
  setOpenSettingsCardIds,
  handleProjectUpdate,
  promptDelete,
  setCheckoutTarget,
  getIconUrl,
  getDeployedUrl,
  API_URL,
  dbCategories = [],
  onViewDetails,
  onDownload,
  showToast
}) {
  const p = project;

  // Resolve Category IDs to Display Names
  const getCategoryTags = () => {
    const ids = p.category ? p.category.split(',').map(c => c.trim()) : [];
    if (ids.length === 0) {
      return ['General'];
    }
    return ids.map(idStr => {
      const match = dbCategories.find(c => String(c.id) === idStr);
      return match ? match.name : 'General';
    });
  };

  return (
    <div className="p-card" style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden', borderRadius: '16px', background: 'var(--surface-solid)', border: '1px solid var(--border)', height: 'auto' }}>
      {/* Site Preview Screenshot / Dynamic Mockup */}
      <div style={{ position: 'relative', width: '100%', height: '160px', cursor: 'pointer', background: 'var(--input-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: '16px 16px 0 0' }} onClick={() => onViewDetails && onViewDetails(p)}>
        {p.previewImage ? (
          <img src={getIconUrl(p.previewImage)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : (
          <div style={{ width: '100%', height: '160px', overflow: 'hidden', position: 'relative', background: 'var(--surface-solid)', borderRadius: '16px 16px 0 0' }}>
            <iframe
              src={getDeployedUrl(p.path)}
              style={{
                width: '200%',
                height: '320px',
                border: 'none',
                transform: 'scale(0.5)',
                transformOrigin: '0 0',
                pointerEvents: 'none',
                opacity: 0.95
              }}
            />
            <div style={{ position: 'absolute', inset: 0, zIndex: 2 }} />
          </div>
        )}
        {/* Category Badges */}
        <div style={{
          position: 'absolute',
          top: 10,
          left: 10,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 4,
          maxWidth: '80%',
          zIndex: 9
        }}>
          {getCategoryTags().map((catName, idx) => (
            <span key={idx} style={{
              background: 'var(--accent, #06b6d4)',
              color: '#ffffff',
              padding: '3px 8px',
              borderRadius: '10px',
              fontSize: '0.7rem',
              fontWeight: '600',
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap'
            }}>
              {catName}
            </span>
          ))}
        </div>
        {/* Delete button (If admin auth is active) */}
        {isAuth && (
          <button className="purge-btn" onClick={(e) => { e.stopPropagation(); promptDelete(p.id); }} title="Destroy Deployment" style={{ top: 10, right: 10, position: 'absolute', background: 'rgba(239, 68, 68, 0.9)', color: '#fff', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10 }}>
            <X size={16} />
          </button>
        )}
      </div>

      {/* Template Info & Metadata */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12, flexGrow: 1 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="icon-circle" style={{ width: '38px', height: '38px', minWidth: '38px', background: p.icon ? 'var(--surface)' : 'transparent', border: p.icon ? '1px solid var(--border)' : '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', overflow: 'hidden' }}>
            {p.icon ? (
              <img src={getIconUrl(p.icon)} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} onError={(e) => e.target.style.display = 'none'} />
            ) : (
              <Package size={18} className="text-muted" style={{ opacity: 0.6 }} />
            )}
          </div>
          <div style={{ overflow: 'hidden', cursor: 'pointer' }} onClick={() => onViewDetails && onViewDetails(p)}>
            <h3 style={{ fontSize: '1rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', margin: 0, color: 'var(--text)' }}>{p.displayName}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>ID: {p.id}</p>
          </div>
        </div>

        {/* Standard Deployed Access buttons */}
        <div className="action-row" style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <a href={getDeployedUrl(p.path)} target="_blank" rel="noopener noreferrer" className="btn-subtle" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0', fontSize: '0.8rem', borderRadius: '30px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text)' }}>
            <Globe size={14} /> App
          </a>
          <a href={getDeployedUrl(p.adminPath)} target="_blank" rel="noopener noreferrer" className="btn-accent-alt" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0', fontSize: '0.8rem', borderRadius: '30px', border: '1px solid var(--accent)', background: 'rgba(6, 182, 212, 0.04)', color: 'var(--accent)' }}>
            <Key size={14} /> Admin
          </a>
        </div>

        {/* Premium Pay & Download Area */}
        <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 12, marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price</span>
            <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text)' }}>
              {p.price ? `₹${p.price.toFixed(2)}` : '₹19.99'}
            </span>
          </div>
          {isAuth ? (
            <button onClick={(e) => { e.stopPropagation(); if (onDownload) onDownload(p.id); }} className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: '38px', fontSize: '0.8rem', padding: '0 12px', borderRadius: '30px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 10px rgba(16, 185, 129, 0.2)', color: '#fff', border: 'none', cursor: 'pointer' }}>
              <Package size={14} /> Download ZIP
            </button>
          ) : (
            <button onClick={() => setCheckoutTarget(p)} className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: '38px', fontSize: '0.8rem', padding: '0 12px', borderRadius: '30px', background: 'var(--accent-gradient)', boxShadow: '0 4px 12px rgba(6, 182, 212, 0.25)', color: '#ffffff', border: 'none', cursor: 'pointer' }}>
              <CheckCircle2 size={14} /> Buy Now
            </button>
          )}
        </div>

        {/* Admin Credentials Panel */}
        {isAuth && (
          <CredentialEditor
            project={p}
            onSave={handleProjectUpdate}
            isAuth={isAuth}
            isOpen={!!openSettingsCardIds[p.id]}
            onToggle={() => setOpenSettingsCardIds(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
            dbCategories={dbCategories}
            API_URL={API_URL}
            showToast={showToast}
          />
        )}
      </div>
    </div>
  );
}
