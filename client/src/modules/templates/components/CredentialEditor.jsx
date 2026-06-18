import React, { useState, useEffect } from 'react';
import { Key, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function CredentialEditor({ project, onSave, isAuth, isOpen, onToggle, dbCategories = [], API_URL, showToast }) {
  const [name, setName] = useState(project.displayName || '');
  const [price, setPrice] = useState(project.price || 19.99);
  const [email, setEmail] = useState(project.adminEmail || '');
  const [pass, setPass] = useState(project.adminPassword || '');
  const [categories, setCategories] = useState(project.category ? project.category.split(',').map(c => c.trim()) : []);
  const [hasChanges, setHasChanges] = useState(false);
  const [visible, setVisible] = useState(false);
  
  // States for direct cash payment registration
  const [cashEmail, setCashEmail] = useState('');
  const [registeringCash, setRegisteringCash] = useState(false);

  useEffect(() => {
    setName(project.displayName || '');
    setPrice(project.price || 19.99);
    setEmail(project.adminEmail || '');
    setPass(project.adminPassword || '');
    setCategories(project.category ? project.category.split(',').map(c => c.trim()) : []);
  }, [project.displayName, project.price, project.adminEmail, project.adminPassword, project.category]);

  useEffect(() => {
    const originalCats = project.category ? project.category.split(',').map(c => c.trim()) : [];
    const catsChanged = JSON.stringify([...categories].sort()) !== JSON.stringify([...originalCats].sort());
    setHasChanges(
      name !== (project.displayName || '') ||
      parseFloat(price) !== parseFloat(project.price || 19.99) ||
      email !== (project.adminEmail || '') ||
      pass !== (project.adminPassword || '') ||
      catsChanged
    );
  }, [name, price, email, pass, categories, project]);

  const doSave = () => {
    onSave(project.id, {
      displayName: name,
      price: parseFloat(price),
      adminEmail: email,
      adminPassword: pass,
      category: categories.join(', ')
    });
    setHasChanges(false);
  };

  const generalId = dbCategories.find(c => c.name.toLowerCase() === 'general')?.id || '';

  return (
    <div style={{ marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          fontWeight: '600',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          padding: '4px 0',
          outline: 'none'
        }}
      >
        <Key size={12} /> {isOpen ? 'Hide Settings & Admin' : 'Manage Settings & Admin'}
      </button>

      {isOpen && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
          {/* Template Display Name Edit */}
          {isAuth && (
            <div className="input-wrap" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="input-field"
                placeholder="Template Display Name"
                style={{ fontSize: '0.8rem', height: '32px', borderRadius: '6px' }}
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          )}

          {/* Template Price Edit */}
          {isAuth && (
            <div className="input-wrap" style={{ marginBottom: 0 }}>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                placeholder="Price (Rupee)"
                style={{ fontSize: '0.8rem', height: '32px', borderRadius: '6px' }}
                value={price}
                onChange={e => setPrice(e.target.value)}
                required
              />
            </div>
          )}

          {/* Categories Multi-Select Editor */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '4px 0' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>
              Categories {isAuth ? '(Select multiple)' : ''}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {dbCategories.map(cat => {
                const catIdStr = String(cat.id);
                const isSelected = categories.includes(catIdStr);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={!isAuth}
                    onClick={() => {
                      if (isSelected) {
                        setCategories(prev => prev.filter(c => c !== catIdStr));
                      } else {
                        setCategories(prev => [...prev, catIdStr]);
                      }
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      cursor: isAuth ? 'pointer' : 'default',
                      background: isSelected ? 'var(--accent)' : 'transparent',
                      color: isSelected ? '#ffffff' : 'var(--text-muted)',
                      transition: 'all 0.2s ease',
                      opacity: isAuth ? 1 : 0.85
                    }}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="input-wrap" style={{ marginBottom: 0 }}>
            <Mail size={13} className="text-muted" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.7 }} />
            <input
              type="email"
              className="input-field"
              placeholder={isAuth ? "Admin Email Reference" : "No email saved"}
              style={{ paddingLeft: 30, fontSize: '0.8rem', height: '32px', borderRadius: '6px', cursor: isAuth ? 'text' : 'not-allowed', opacity: isAuth ? 1 : 0.85 }}
              value={email}
              onChange={e => setEmail(e.target.value)}
              readOnly={!isAuth}
            />
          </div>
          <div className="input-wrap" style={{ marginBottom: 0 }}>
            <Lock size={13} className="text-muted" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.7 }} />
            <input
              type={visible ? "text" : "password"}
              className="input-field"
              placeholder={isAuth ? "Admin Password Reference" : "No password"}
              style={{ paddingLeft: 30, paddingRight: 26, fontSize: '0.8rem', height: '32px', borderRadius: '6px', cursor: isAuth ? 'text' : 'not-allowed', opacity: isAuth ? 1 : 0.85 }}
              value={pass}
              onChange={e => setPass(e.target.value)}
              readOnly={!isAuth}
            />
            <button
              type="button"
              style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
          </div>

          {/* Direct Cash Purchase Registration Section */}
          {isAuth && (
            <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 12, marginTop: 8 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Direct Cash Purchase Registration (E-delivery)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <div className="input-wrap" style={{ marginBottom: 0, flex: 1 }}>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="Buyer's email address..."
                    style={{ fontSize: '0.8rem', height: '32px', borderRadius: '6px' }}
                    value={cashEmail}
                    onChange={e => setCashEmail(e.target.value)}
                    disabled={registeringCash}
                  />
                </div>
                <button 
                  type="button" 
                  onClick={async () => {
                    if (!cashEmail.trim()) {
                      showToast("Please enter a buyer email address.", "error");
                      return;
                    }
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cashEmail.trim())) {
                      showToast("Please enter a valid email address.", "error");
                      return;
                    }
                    setRegisteringCash(true);
                    try {
                      const res = await fetch(`${API_URL}/pay`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          id: project.id,
                          email: cashEmail.trim(),
                          payment_mode: 'cash'
                        })
                      });
                      const data = await res.json();
                      if (data.status === 'success') {
                        showToast("Cash purchase registered! License details and download link emailed to buyer.", "success");
                        setCashEmail('');
                      } else {
                        showToast(data.message || "Failed to register cash sale.", "error");
                      }
                    } catch (err) {
                      showToast("Network connection error.", "error");
                    } finally {
                      setRegisteringCash(false);
                    }
                  }}
                  disabled={registeringCash}
                  className="btn-primary" 
                  style={{ 
                    width: 'auto', 
                    padding: '0 16px', 
                    height: '32px', 
                    fontSize: '0.75rem', 
                    borderRadius: '6px',
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    boxShadow: '0 2px 6px rgba(245, 158, 11, 0.25)',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  {registeringCash ? 'Sending...' : 'Send'}
                </button>
              </div>
            </div>
          )}

          {isAuth && hasChanges && (
            <button className="btn-primary" style={{ padding: '4px', height: '28px', fontSize: '0.75rem', marginTop: 2 }} onClick={doSave}>
              Save Details
            </button>
          )}
        </div>
      )}
    </div>
  );
}
