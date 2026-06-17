import React, { useState } from 'react';
import { Mail, Key, Lock, EyeOff, Eye, Package, CheckCircle2, RefreshCw } from 'lucide-react';
import { validateEmail } from '../../../shared/utils/validators';

export default function ForgotPassword({
  loginEmail,
  setLoginEmail,
  onForgotSubmit,
  onDirectChangeSubmit,
  onBackToLogin,
  processing
}) {
  const [recoveryMethod, setRecoveryMethod] = useState('otp'); // 'otp' or 'direct'
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [emailErr, setEmailErr] = useState('');

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setLoginEmail(val);
    setEmailErr(validateEmail(val));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (emailErr || !loginEmail) return;

    if (recoveryMethod === 'otp') {
      onForgotSubmit(loginEmail);
    } else {
      onDirectChangeSubmit(loginEmail, oldPass, newPass);
    }
  };

  return (
    <form className="glass-box" onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
        <h1 style={{ fontSize: '1.7rem' }}>Recovery</h1>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.9rem' }}>Choose your preferred recovery option below.</p>

      {/* Recovery Method Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: 'var(--input-bg)', padding: '4px', borderRadius: '10px' }}>
        <button
          type="button"
          onClick={() => setRecoveryMethod('otp')}
          style={{
            flex: 1,
            padding: '8px',
            borderRadius: '6px',
            border: 'none',
            background: recoveryMethod === 'otp' ? 'var(--surface-solid)' : 'transparent',
            color: recoveryMethod === 'otp' ? 'var(--accent)' : 'var(--text-muted)',
            fontWeight: recoveryMethod === 'otp' ? '600' : '500',
            fontSize: '0.8rem',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.2s ease'
          }}
        >
          Via Email OTP
        </button>
        <button
          type="button"
          onClick={() => setRecoveryMethod('direct')}
          style={{
            flex: 1,
            padding: '8px',
            borderRadius: '6px',
            border: 'none',
            background: recoveryMethod === 'direct' ? 'var(--surface-solid)' : 'transparent',
            color: recoveryMethod === 'direct' ? 'var(--accent)' : 'var(--text-muted)',
            fontWeight: recoveryMethod === 'direct' ? '600' : '500',
            fontSize: '0.8rem',
            cursor: 'pointer',
            outline: 'none',
            transition: 'all 0.2s ease'
          }}
        >
          Via Old Password
        </button>
      </div>

      {/* Email field */}
      <div className="input-wrap">
        <Mail size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input type="email" className="input-field" style={{ paddingLeft: 44 }} placeholder="Email Address" value={loginEmail} onChange={handleEmailChange} required />
      </div>
      {emailErr && <span className="validation-msg">{emailErr}</span>}

      {recoveryMethod === 'direct' && (
        <>
          {/* Old Password field */}
          <div className="input-wrap">
            <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type={showOldPass ? "text" : "password"}
              className="input-field"
              style={{ paddingLeft: 44 }}
              placeholder="Old Password"
              value={oldPass}
              onChange={e => setOldPass(e.target.value)}
              required
            />
            <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowOldPass(!showOldPass)}>
              {showOldPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* New Password field */}
          <div className="input-wrap">
            <Key size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type={showPass ? "text" : "password"}
              className="input-field"
              style={{ paddingLeft: 44 }}
              placeholder="New Password"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              required
            />
            <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowPass(!showPass)}>
              {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {newPass && newPass.length < 6 && <span className="validation-msg">New password must be at least 6 characters.</span>}
        </>
      )}

      <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }} disabled={processing}>
        {processing ? <RefreshCw size={18} className="spin" /> : recoveryMethod === 'otp' ? <Package size={18} /> : <CheckCircle2 size={18} />}
        {processing ? 'Transmitting...' : recoveryMethod === 'otp' ? 'Send OTP Code' : 'Change Password'}
      </button>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <button type="button" className="link-btn" onClick={onBackToLogin}>Back to Login</button>
      </div>
    </form>
  );
}
