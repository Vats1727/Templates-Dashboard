import React from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';

export default function DeleteConfirmModal({
  isOpen,
  confirmTarget,
  onClose,
  onConfirm
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-mask">
      <div className="glass-box" style={{ textAlign: 'center' }}>
        <ShieldAlert size={48} color="#ef4444" style={{ marginBottom: 12 }} />
        <h2 style={{ color: '#ef4444', marginBottom: 12 }}>Dangerous Action</h2>
        <p style={{ color: 'var(--text)', fontSize: '1.05rem', marginBottom: 30 }}>
          Permanently erase <strong>/{confirmTarget}/</strong> and purge all files from the device?
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-subtle" style={{ flex: 1 }} onClick={onClose}>Decline</button>
          <button className="btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg, #dc2626, #ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={onConfirm}>
            <Trash2 size={18} /> Purge Files
          </button>
        </div>
      </div>
    </div>
  );
}
