import React, { useState, useEffect } from 'react';
import { Package, RefreshCw, CheckCircle2, User, Mail, Phone, CreditCard, AlertTriangle, Download } from 'lucide-react';

export default function CheckoutModal({
  checkoutTarget,
  onClose,
  apiUrl,
  showToast,
  onSuccess
}) {
  const [billingName, setBillingName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [billingPhone, setBillingPhone] = useState('');
  const [billingProcessing, setBillingProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [purchasedEmail, setPurchasedEmail] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [emailFailed, setEmailFailed] = useState(false);

  // Real-time validation error states
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Reset fields when checkout target changes or modal opens/closes
  useEffect(() => {
    if (checkoutTarget) {
      setBillingName('');
      setBillingEmail('');
      setBillingPhone('');
      setBillingProcessing(false);
      setPaymentSuccess(false);
      setPurchasedEmail('');
      setLicenseKey('');
      setDownloadUrl('');
      setEmailFailed(false);
      setNameError('');
      setEmailError('');
      setPhoneError('');
    }
  }, [checkoutTarget]);

  if (!checkoutTarget) return null;

  // Real-time input handlers with validation
  const handleNameChange = (val) => {
    setBillingName(val);
    if (!val.trim()) {
      setNameError('Full Name is required.');
    } else if (val.trim().length < 3) {
      setNameError('Name must be at least 3 characters.');
    } else if (!/^[a-zA-Z\s]+$/.test(val)) {
      setNameError('Name can only contain letters and spaces.');
    } else {
      setNameError('');
    }
  };

  const handleEmailChange = (val) => {
    setBillingEmail(val.trim());
    if (!val.trim()) {
      setEmailError('Email is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError('Please enter a valid email address.');
    } else {
      setEmailError('');
    }
  };

  const handlePhoneChange = (val) => {
    // Allow leading optional plus (+), followed by digits only
    let sanitized = val.replace(/[^\d+]/g, '');
    if (sanitized.startsWith('+')) {
      sanitized = '+' + sanitized.substring(1).replace(/\+/g, '');
    } else {
      sanitized = sanitized.replace(/\+/g, '');
    }
    
    // limit characters to max 15 (e.g. +91 and 10-12 digits)
    sanitized = sanitized.substring(0, 15);
    setBillingPhone(sanitized);

    if (!sanitized) {
      setPhoneError('Contact Number is required.');
    } else {
      const digitsCount = sanitized.replace(/\D/g, '').length;
      if (digitsCount < 10 || digitsCount > 14) {
        setPhoneError('Contact number must be between 10 and 14 digits.');
      } else {
        setPhoneError('');
      }
    }
  };

  const handleCheckout = (e) => {
    e.preventDefault();

    // Final integrity checks
    if (nameError || emailError || phoneError) {
      showToast("Please resolve validation errors first.", "error");
      return;
    }

    if (!billingName || !billingEmail || !billingPhone) {
      showToast("Please fill in all contact and billing details.", "error");
      return;
    }

    setBillingProcessing(true);

    const key = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SgRf2CKVk35fBy";
    const originalPrice = checkoutTarget.price || 19.99;
    const amountInPaise = Math.round(originalPrice * 100);

    const options = {
      key: key,
      amount: amountInPaise,
      currency: "INR",
      name: checkoutTarget.displayName,
      description: "Secure License Purchase",
      image: "./Favicon_Logo.png",
      handler: async function (response) {
        console.log("💰 [Razorpay Payment Success] Authorized. Payment ID:", response.razorpay_payment_id);
        console.log("📦 [Checkout Info] Template ID:", checkoutTarget.id, "Name:", billingName, "Email:", billingEmail);
        showToast("Payment authorized. Dispatching template package to email...");
        try {
          const payload = {
            id: checkoutTarget.id,
            name: billingName,
            email: billingEmail,
            phone: billingPhone,
            payment_id: response.razorpay_payment_id
          };
          console.log("📤 [API Request] Posting to /pay at URL:", `${apiUrl}/pay`, "with payload:", payload);

          const res = await fetch(`${apiUrl}/pay`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          console.log("📥 [API Response] HTTP Status:", res.status, "Status Text:", res.statusText);
          const responseText = await res.text();
          console.log("📥 [API Response] Raw Body:", responseText);

          let data;
          try {
            data = JSON.parse(responseText);
          } catch (jsonErr) {
            console.error("❌ [JSON Parse Error] Server did not return valid JSON. Raw response:", responseText);
            throw new Error("Invalid response format from server.");
          }

          if (data && data.status === 'success') {
            console.log("✅ [Checkout Success] Template successfully processed");
            console.log("ℹ️ [Server Success Message]:", data.message);
            setPurchasedEmail(billingEmail);
            setLicenseKey(data.license_key || '');
            setDownloadUrl(data.download_url || '');
            setEmailFailed(!!data.email_failed);
            setPaymentSuccess(true);
            if (onSuccess) onSuccess();
            if (data.email_failed) {
              showToast("Payment verified! If you do not receive the email shortly, please contact support.", "warning");
            } else {
              showToast("Payment verified! Template download link has been sent to your email.");
            }
          } else {
            console.error("⚠️ [Payment API Error] Server returned error status:", data ? data.status : "unknown");
            console.error("⚠️ [Payment API Error] Detailed Mailer Failure Message:", data ? data.message : "No message provided");
            showToast(data ? data.message : "Failed to process payment details.", "error");
          }
        } catch (err) {
          console.error("❌ [Payment Checkout Error] Failed to process/verify transaction:", err);
          showToast(err.message || "Failed to reach server to verify transaction.", "error");
        } finally {
          setBillingProcessing(false);
        }
      },
      prefill: {
        name: billingName,
        email: billingEmail,
        contact: billingPhone,
      },
      theme: {
        color: "#06b6d4",
      },
      modal: {
        ondismiss: function () {
          setBillingProcessing(false);
          showToast("Checkout cancelled.", "error");
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      showToast("Razorpay SDK is loading. Please wait a moment and try again.", "error");
      setBillingProcessing(false);
    }
  };

  // Form validity check for real-time button states
  const isFormInvalid = !billingName || !billingEmail || !billingPhone || !!nameError || !!emailError || !!phoneError;

  if (paymentSuccess) {
    return (
      <div className="modal-mask" style={{ zIndex: 100000 }}>
        <div className="glass-box" style={{ maxWidth: '440px', width: '90%', textAlign: 'center', padding: '30px 24px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', marginBottom: 16 }}>
            <CheckCircle2 size={40} />
          </div>
          <h2 style={{ marginBottom: 12, fontSize: '1.6rem', fontWeight: '800', color: 'var(--text)' }}>
            Payment Verified!
          </h2>
          
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: 24 }}>
            Thank you! Your payment for <strong>{checkoutTarget.displayName}</strong> was processed successfully. 
            The download link has been emailed to: <strong style={{ color: 'var(--accent)' }}>{purchasedEmail}</strong>
          </p>

          <button type="button" className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', height: '44px', borderRadius: '30px', border: 'none', cursor: 'pointer', fontWeight: '600' }} onClick={onClose}>
            Back to Templates
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-mask" style={{ zIndex: 100000 }}>
      <form className="glass-box" onSubmit={handleCheckout} style={{ maxWidth: '420px', width: '90%', padding: '30px' }}>
        <h2 style={{ marginBottom: 6, fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: 8, fontWeight: '700' }}>
          <Package size={22} className="text-accent" /> Checkout Securely
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.85rem' }}>
          Get instant email delivery of <strong>{checkoutTarget.displayName}</strong>.
        </p>

        <div style={{ background: 'var(--surface)', padding: '14px 18px', borderRadius: '12px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>License Price</span>
          <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent)' }}>
            {checkoutTarget.price ? `₹${checkoutTarget.price.toFixed(2)}` : '₹19.99'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
          {/* Full Name Field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={18} style={{ position: 'absolute', left: '14px', color: nameError ? '#ef4444' : 'var(--text-muted)', opacity: 0.6 }} />
              <input
                type="text"
                className="input-field"
                placeholder="Full Name"
                value={billingName}
                onChange={e => handleNameChange(e.target.value)}
                required
                disabled={billingProcessing}
                style={{ paddingLeft: '44px', margin: 0, borderColor: nameError ? '#ef4444' : 'var(--border)' }}
              />
            </div>
            {nameError && (
              <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', paddingLeft: '12px', textAlign: 'left' }}>
                {nameError}
              </span>
            )}
          </div>

          {/* Email Field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={18} style={{ position: 'absolute', left: '14px', color: emailError ? '#ef4444' : 'var(--text-muted)', opacity: 0.6 }} />
              <input
                type="email"
                className="input-field"
                placeholder="Email (Theme ZIP will be sent here)"
                value={billingEmail}
                onChange={e => handleEmailChange(e.target.value)}
                required
                disabled={billingProcessing}
                style={{ paddingLeft: '44px', margin: 0, borderColor: emailError ? '#ef4444' : 'var(--border)' }}
              />
            </div>
            {emailError && (
              <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', paddingLeft: '12px', textAlign: 'left' }}>
                {emailError}
              </span>
            )}
          </div>

          {/* Phone Field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Phone size={18} style={{ position: 'absolute', left: '14px', color: phoneError ? '#ef4444' : 'var(--text-muted)', opacity: 0.6 }} />
              <input
                type="tel"
                className="input-field"
                placeholder="Contact Number (10 to 14 digits)"
                value={billingPhone}
                onChange={e => handlePhoneChange(e.target.value)}
                required
                disabled={billingProcessing}
                style={{ paddingLeft: '44px', margin: 0, borderColor: phoneError ? '#ef4444' : 'var(--border)' }}
              />
            </div>
            {phoneError && (
              <span style={{ color: '#ef4444', fontSize: '0.75rem', display: 'block', paddingLeft: '12px', textAlign: 'left' }}>
                {phoneError}
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn-subtle" style={{ flex: 1, borderRadius: '30px', height: '44px' }} onClick={onClose} disabled={billingProcessing}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary"
            style={{
              flex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              height: '44px',
              borderRadius: '30px',
              background: isFormInvalid ? '#cbd5e1' : 'var(--accent-gradient)',
              border: 'none',
              cursor: isFormInvalid ? 'not-allowed' : 'pointer',
              color: isFormInvalid ? '#94a3b8' : '#fff',
              fontWeight: '600'
            }}
            disabled={billingProcessing || isFormInvalid}
          >
            {billingProcessing ? <RefreshCw size={16} className="spin" /> : <CreditCard size={16} />}
            {billingProcessing ? 'Processing...' : 'Pay with Razorpay'}
          </button>
        </div>
      </form>
    </div>
  );
}
