import React, { useState } from 'react';
import { Mail, Key, EyeOff, Eye, CheckCircle2, RefreshCw } from 'lucide-react';
import { validateEmail, validatePassword } from '../../../shared/utils/validators';

export default function LoginForm({
  loginEmail,
  setLoginEmail,
  loginPass,
  setLoginPass,
  onLogin,
  onSwitchToForgot,
  onSwitchToRegister,
  processing
}) {
  const [emailErr, setEmailErr] = useState('');
  const [passErr, setPassErr] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setLoginEmail(val);
    setEmailErr(validateEmail(val));
  };

  const handlePassChange = (e) => {
    const val = e.target.value;
    setLoginPass(val);
    setPassErr(validatePassword(val));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (emailErr || passErr || !loginEmail || !loginPass) {
      return;
    }
    onLogin(loginEmail, loginPass);
  };

  return (
    <form className="glass-box" onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
        <h1 style={{ fontSize: '1.7rem' }}>Secure Login</h1>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: '0.9rem' }}>Dashboard identity protocol active.</p>

      <div className="input-wrap">
        <Mail size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input type="email" className="input-field" placeholder="Email Address" style={{ paddingLeft: 44 }} value={loginEmail} onChange={handleEmailChange} required />
      </div>
      {emailErr && <span className="validation-msg">{emailErr}</span>}

      <div className="input-wrap">
        <Key size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input type={showPass ? "text" : "password"} className="input-field" placeholder="Password" style={{ paddingLeft: 44 }} value={loginPass} onChange={handlePassChange} required />
        <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowPass(!showPass)}>
          {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {passErr && <span className="validation-msg">{passErr}</span>}

      <button type="submit" className="btn-primary" style={{ marginTop: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }} disabled={processing}>
        {processing ? <RefreshCw size={18} className="spin" /> : <CheckCircle2 size={18} />}
        {processing ? 'Verifying...' : 'Authenticate'}
      </button>

      <div style={{ marginTop: 20, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button type="button" className="link-btn" onClick={onSwitchToForgot}>Forgot Password?</button>
      </div>
    </form>
  );
}
