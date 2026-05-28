import React, { useState, useEffect } from 'react';
import { Package, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function CheckoutModal({
  checkoutTarget,
  onClose,
  apiUrl,
  showToast,
  onSuccess
}) {
  const [billingName, setBillingName] = useState('');
  const [billingCard, setBillingCard] = useState('');
  const [billingExpiry, setBillingExpiry] = useState('');
  const [billingCvv, setBillingCvv] = useState('');
  const [billingProcessing, setBillingProcessing] = useState(false);

  // Reset fields when checkout target changes or modal opens/closes
  useEffect(() => {
    if (checkoutTarget) {
      setBillingName('');
      setBillingCard('');
      setBillingExpiry('');
      setBillingCvv('');
      setBillingProcessing(false);
    }
  }, [checkoutTarget]);

  if (!checkoutTarget) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!billingName || !billingCard || !billingExpiry || !billingCvv) {
      showToast("Please fill in all payment details.", "error");
      return;
    }

    setBillingProcessing(true);
    showToast("Encrypting & authorizing payment...");

    // Simulate standard credit authorization latency
    setTimeout(async () => {
      try {
        const res = await fetch(`${apiUrl}/pay`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: checkoutTarget.id })
        });
        const data = await res.json();
        if (data.status === 'success') {
          showToast("Payment Successful! Template Unlocked.");
          onSuccess();
          onClose();
        } else {
          showToast(data.message, "error");
        }
      } catch {
        showToast("Failed to reach payment gateway.", "error");
      } finally {
        setBillingProcessing(false);
      }
    }, 1800);
  };

  return (
    <div className="modal-mask" style={{ zIndex: 100000 }}>
      <form className="glass-box" onSubmit={handleCheckout} style={{ maxWidth: '400px', width: '90%' }}>
        <h2 style={{ marginBottom: 5, fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Package size={22} className="text-accent" /> Checkout Securely
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.85rem' }}>
          Purchase template license for <strong>{checkoutTarget.displayName}</strong>.
        </p>

        <div style={{ background: 'var(--surface)', padding: '12px 16px', borderRadius: '8px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>License Price</span>
          <span style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--accent)' }}>
            {checkoutTarget.price ? `$${checkoutTarget.price.toFixed(2)}` : '$19.99'}
          </span>
        </div>

        <div className="input-wrap">
          <input
            type="text"
            className="input-field"
            placeholder="Cardholder Full Name"
            value={billingName}
            onChange={e => setBillingName(e.target.value)}
            required
            disabled={billingProcessing}
          />
        </div>

        <div className="input-wrap">
          <input
            type="text"
            maxLength="19"
            className="input-field"
            placeholder="Card Number (4111 2222 3333 4444)"
            value={billingCard}
            onChange={e => {
              let val = e.target.value.replace(/\D/g, '');
              let matches = val.match(/\d{4,16}/g);
              let match = (matches && matches[0]) || '';
              let parts = [];
              for (let i = 0, len = match.length; i < len; i += 4) {
                parts.push(match.substring(i, i + 4));
              }
              if (parts.length > 0) {
                setBillingCard(parts.join(' '));
              } else {
                setBillingCard(val);
              }
            }}
            required
            disabled={billingProcessing}
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <div className="input-wrap" style={{ flex: 1 }}>
            <input
              type="text"
              maxLength="5"
              className="input-field"
              placeholder="MM/YY"
              value={billingExpiry}
              onChange={e => {
                let val = e.target.value.replace(/\D/g, '');
                if (val.length >= 2) {
                  setBillingExpiry(val.substring(0, 2) + '/' + val.substring(2, 4));
                } else {
                  setBillingExpiry(val);
                }
              }}
              required
              disabled={billingProcessing}
            />
          </div>
          <div className="input-wrap" style={{ flex: 1 }}>
            <input
              type="password"
              maxLength="3"
              className="input-field"
              placeholder="CVV"
              value={billingCvv}
              onChange={e => setBillingCvv(e.target.value.replace(/\D/g, ''))}
              required
              disabled={billingProcessing}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={onClose} disabled={billingProcessing}>Cancel</button>
          <button type="submit" className="btn-primary" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} disabled={billingProcessing}>
            {billingProcessing ? <RefreshCw size={16} className="spin" /> : <CheckCircle2 size={16} />}
            {billingProcessing ? 'Processing...' : 'Pay License Fee'}
          </button>
        </div>
      </form>
    </div>
  );
}
