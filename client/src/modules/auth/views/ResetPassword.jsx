import React, { useState } from 'react';
import { Lock, EyeOff, Eye, CheckCircle2, RefreshCw } from 'lucide-react';

export default function ResetPassword({
  otp,
  setOtp,
  newPass,
  setNewPass,
  onResetSubmit,
  onResendOtp,
  processing
}) {
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!otp || newPass.length < 6) return;
    onResetSubmit(otp, newPass);
  };

  return (
    <form className="glass-box" onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
        <h1 style={{ fontSize: '1.7rem' }}>Finalize Reset</h1>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: 25, fontSize: '0.9rem' }}>Validate ownership with the 4-digit code.</p>

      <div className="input-wrap">
        <input type="text" maxLength="4" className="input-field" placeholder="OTP" value={otp} autoComplete="one-time-code" onChange={e => setOtp(e.target.value)} required style={{ letterSpacing: '8px', fontWeight: 'bold', textAlign: 'center', fontSize: '1.2rem' }} />
      </div>

      <div className="input-wrap">
        <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input type={showPass ? "text" : "password"} className="input-field" placeholder="New Password" style={{ paddingLeft: 44 }} value={newPass} autoComplete="new-password" onChange={e => setNewPass(e.target.value)} required />
        <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowPass(!showPass)}>
          {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {newPass && newPass.length < 6 && <span className="validation-msg">Password must be at least 6 chars.</span>}

      <button type="submit" className="btn-primary" style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }} disabled={processing}>
        {processing ? <RefreshCw size={18} className="spin" /> : <CheckCircle2 size={18} />}
        {processing ? 'Securing...' : 'Update Password'}
      </button>
      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <button type="button" className="link-btn" onClick={onResendOtp}>Resend Code</button>
      </div>
    </form>
  );
}
