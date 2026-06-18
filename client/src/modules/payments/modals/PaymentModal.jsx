import React, { useState, useEffect } from 'react';

export default function PaymentModal({
  isOpen,
  onClose,
  payment,
  templates,
  apiUrl,
  showToast,
  onSuccess
}) {
  const [templateId, setTemplateId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [licenseUsed, setLicenseUsed] = useState(0);
  const [licenseDomain, setLicenseDomain] = useState('');
  const [licenseActivatedAt, setLicenseActivatedAt] = useState('');
  const [paymentMode, setPaymentMode] = useState('online');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (payment) {
        setTemplateId(payment.template_id || '');
        setName(payment.name || '');
        setEmail(payment.email || '');
        setPhone(payment.phone || '');
        setPaymentId(payment.payment_id || '');
        setLicenseKey(payment.license_key || '');
        setLicenseUsed(parseInt(payment.license_used) || 0);
        setLicenseDomain(payment.license_domain || '');
        setLicenseActivatedAt(payment.license_activated_at || '');
        setPaymentMode(payment.payment_mode || 'online');
      } else {
        // Pre-fill a dummy manual payment ID for convenience
        setTemplateId(templates.length > 0 ? templates[0].id : '');
        setName('');
        setEmail('');
        setPhone('');
        setPaymentId('pay_manual_' + Math.random().toString(36).substring(2, 11).toUpperCase());
        setLicenseKey('');
        setLicenseUsed(0);
        setLicenseDomain('');
        setLicenseActivatedAt('');
        setPaymentMode('cash'); // Default manual admin logs to cash
      }
    }
  }, [isOpen, payment, templates]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!payment;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${apiUrl}/payments/${payment.id}` : `${apiUrl}/payments`;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    const payload = {
      template_id: templateId,
      name: name,
      email: email,
      phone: phone,
      payment_id: paymentId,
      license_key: licenseKey,
      payment_mode: paymentMode
    };

    if (isEdit) {
      payload.license_used = licenseUsed;
      payload.license_domain = licenseDomain;
      payload.license_activated_at = licenseActivatedAt;
    }

    setSubmitting(true);
    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast(isEdit ? "Payment record updated." : "Payment record created.");
        onSuccess();
        onClose();
      } else {
        showToast(data.message || "Failed to save record.", "error");
      }
    } catch (err) {
      showToast("Network connection error.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-mask" style={{ zIndex: 100000 }}>
      <form className="glass-box" onSubmit={handleSubmit} style={{ maxWidth: '460px', width: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}>
        <h2 style={{ marginBottom: 20, fontSize: '1.25rem', fontWeight: 'bold' }}>
          {payment ? `Modify Payment #${payment.id}` : 'Create Manual Payment'}
        </h2>

        {/* Template Selection Dropdown */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Template ID</label>
          <select 
            value={templateId} 
            onChange={e => setTemplateId(e.target.value)}
            className="input-field" 
            style={{ width: '100%', display: 'block', margin: 0 }}
            required
            disabled={submitting}
          >
            {templates.length === 0 ? (
              <option value="">No templates available</option>
            ) : (
              templates.map(t => (
                <option key={t.id} value={t.id}>{t.displayName || t.id} ({t.id})</option>
              ))
            )}
          </select>
        </div>

        {/* Customer Name */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Customer Name</label>
          <input
            type="text"
            className="input-field"
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            disabled={submitting}
            style={{ margin: 0 }}
          />
        </div>

        {/* Email Address */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Email Address</label>
          <input
            type="email"
            className="input-field"
            placeholder="email@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            disabled={submitting}
            style={{ margin: 0 }}
          />
        </div>

        {/* Phone */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Contact Number</label>
          <input
            type="text"
            className="input-field"
            placeholder="Phone Number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
            disabled={submitting}
            style={{ margin: 0 }}
          />
        </div>

        {/* Payment ID */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Payment / Transaction ID</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. pay_manual_..."
            value={paymentId}
            onChange={e => setPaymentId(e.target.value)}
            required
            disabled={submitting}
            style={{ margin: 0 }}
          />
        </div>

        {/* Payment Mode */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Payment Mode</label>
          <select 
            value={paymentMode} 
            onChange={e => setPaymentMode(e.target.value)}
            className="input-field" 
            style={{ width: '100%', display: 'block', margin: 0 }}
            required
            disabled={submitting}
          >
            <option value="online">Online</option>
            <option value="cash">Cash</option>
          </select>
        </div>

        {/* License Key */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
            License Key {payment ? '' : '(Leave blank to auto-generate)'}
          </label>
          <input
            type="text"
            className="input-field"
            placeholder={payment ? "License Key" : "Auto-generated if left empty"}
            value={licenseKey}
            onChange={e => setLicenseKey(e.target.value)}
            required={!!payment}
            disabled={submitting}
            style={{ margin: 0, fontFamily: 'monospace' }}
          />
        </div>

        {/* EDIT ONLY: License Active, Domain & Activation Date */}
        {payment && (
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 16, marginBottom: 20 }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: 'var(--text)' }}>License Deployment Status</h4>
            
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Status</label>
              <select
                value={licenseUsed}
                onChange={e => setLicenseUsed(parseInt(e.target.value))}
                className="input-field"
                style={{ width: '100%', margin: 0 }}
                disabled={submitting}
              >
                <option value="0">Unused (Available)</option>
                <option value="1">Used (Active)</option>
              </select>
            </div>

            {licenseUsed === 1 && (
              <>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Active Domain</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. example.com"
                    value={licenseDomain}
                    onChange={e => setLicenseDomain(e.target.value)}
                    required={licenseUsed === 1}
                    disabled={submitting}
                    style={{ margin: 0 }}
                  />
                </div>
                
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Activation Timestamp</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="YYYY-MM-DD HH:MM:SS"
                    value={licenseActivatedAt}
                    onChange={e => setLicenseActivatedAt(e.target.value)}
                    disabled={submitting}
                    style={{ margin: 0 }}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Record'}
          </button>
        </div>
      </form>
    </div>
  );
}
