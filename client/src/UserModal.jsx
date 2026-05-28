import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

export default function UserModal({
  isOpen,
  onClose,
  editingUser,
  apiUrl,
  showToast,
  onSuccess
}) {
  const [uFormName, setUFormName] = useState('');
  const [uFormEmail, setUFormEmail] = useState('');
  const [uFormPass, setUFormPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync state with editingUser when modal opens or editingUser changes
  useEffect(() => {
    if (isOpen) {
      setUFormName(editingUser ? editingUser.name : '');
      setUFormEmail(editingUser ? editingUser.email : '');
      setUFormPass('');
      setShowPass(false);
    }
  }, [isOpen, editingUser]);

  if (!isOpen) return null;

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingUser;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${apiUrl}/users/${editingUser.id}` : `${apiUrl}/users`;

    setSubmitting(true);
    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: uFormName, email: uFormEmail, password: uFormPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast(isEdit ? "User updated." : "User created.");
        onSuccess();
        onClose();
      } else {
        showToast(data.message);
      }
    } catch {
      showToast("Connection issue.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-mask">
      <form className="glass-box" onSubmit={handleUserSubmit}>
        <h2 style={{ marginBottom: 15 }}>{editingUser ? 'Modify Profile' : 'Assign New User'}</h2>
        <div className="input-wrap">
          <input
            type="text"
            className="input-field"
            placeholder="Access Name (Display)"
            value={uFormName}
            onChange={e => setUFormName(e.target.value)}
            required
            disabled={submitting}
          />
        </div>
        <div className="input-wrap">
          <input
            type="email"
            className="input-field"
            placeholder="Registered Email Address"
            value={uFormEmail}
            onChange={e => setUFormEmail(e.target.value)}
            required
            disabled={submitting}
          />
        </div>
        <div className="input-wrap" style={{ marginBottom: editingUser ? '8px' : '20px' }}>
          <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type={showPass ? "text" : "password"}
            style={{ paddingLeft: 44 }}
            autoComplete="new-password"
            placeholder={editingUser ? "Type new password to overwrite..." : "Set Initial Password"}
            className="input-field"
            value={uFormPass}
            onChange={e => setUFormPass(e.target.value)}
            required={!editingUser}
            disabled={submitting}
          />
          <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowPass(!showPass)}>
            {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {editingUser && <small style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '20px' }}>Leave empty to retain current password.</small>}

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={onClose} disabled={submitting}>Close</button>
          <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
