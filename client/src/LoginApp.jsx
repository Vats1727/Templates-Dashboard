import React, { useState, useEffect } from 'react';
import { Mail, Key, EyeOff, Eye, CheckCircle2, RefreshCw, Package, User, Lock, Plus } from 'lucide-react';

const getApiBase = () => {
  // 🚀 LIVE PRODUCTION DEPLOYMENT (Root Mode)
  return '/server/public';

  /*
  // 🏠 LOCALHOST DEVELOPMENT (UNCOMMENT TO RESTORE)
  const subPath = import.meta.env.VITE_SUBFOLDER_PATH || "/Club_Folder_hijama_trivenibrass_v2";
  if (window.location.port === '5173') {
    return 'http://localhost:8080/Club_Folder_hijama_trivenibrass_v2/dashboard/server/public';
  }
  return `${subPath}/dashboard/server/public`;
  */
};

const API_URL = getApiBase();

export default function LoginApp() {
  const [authView, setAuthView] = useState('login'); // login, forgot, reset, register
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [passErr, setPassErr] = useState('');
  const [processing, setProcessing] = useState(false);

  // Direct Recovery States
  const [recoveryMethod, setRecoveryMethod] = useState('otp'); // 'otp' or 'direct'
  const [oldPass, setOldPass] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);

  // Registration States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const [regNameErr, setRegNameErr] = useState('');
  const [regEmailErr, setRegEmailErr] = useState('');
  const [regPassErr, setRegPassErr] = useState('');
  const [regConfirmErr, setRegConfirmErr] = useState('');

  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Local Toast notification system
  const [toasts, setToasts] = useState([]);

  const showToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (localStorage.getItem('dash_auth') === 'true') {
      window.location.href = './index.html';
    }
  }, []);

  const validateEmail = (e) => {
    const val = e.target.value;
    setLoginEmail(val);
    if (!val) {
      setEmailErr("");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailErr("Please enter a valid email address.");
    } else {
      setEmailErr("");
    }
  };

  const validatePass = (e) => {
    const val = e.target.value;
    setLoginPass(val);
    if (!val) {
      setPassErr("");
    } else if (val.length < 6) {
      setPassErr("Password should be at least 6 characters.");
    } else {
      setPassErr("");
    }
  };

  const valRegName = (e) => {
    const val = e.target.value;
    setRegName(val);
    if (!val) setRegNameErr("");
    else if (val.length < 3) setRegNameErr("Full name is required (Min 3 chars).");
    else setRegNameErr("");
  };

  const valRegEmail = (e) => {
    const val = e.target.value;
    setRegEmail(val);
    if (!val) setRegEmailErr("");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) setRegEmailErr("Invalid email address format.");
    else setRegEmailErr("");
  };

  const valRegPass = (e) => {
    const val = e.target.value;
    setRegPass(val);
    if (!val) setRegPassErr("");
    else if (val.length < 6) setRegPassErr("Minimum 6 character strong password required.");
    else setRegPassErr("");

    if (regConfirm && val !== regConfirm) setRegConfirmErr("Passwords do not match!");
    else if (regConfirm === val) setRegConfirmErr("");
  };

  const valRegConfirm = (e) => {
    const val = e.target.value;
    setRegConfirm(val);
    if (!val) setRegConfirmErr("");
    else if (val !== regPass) setRegConfirmErr("Passwords do not match!");
    else setRegConfirmErr("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (emailErr || passErr || !loginEmail || !loginPass) {
      showToast("Correct the input fields.", 'error');
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        localStorage.setItem('dash_auth', 'true');
        showToast("Access Granted.");
        setTimeout(() => {
          window.location.href = './index.html';
        }, 800);
      } else {
        showToast(data.message || "Invalid credentials.");
      }
    } catch (err) {
      showToast("Connection lost.");
    } finally {
      setProcessing(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (regNameErr || regEmailErr || regPassErr || regConfirmErr || !regName || !regEmail || !regPass || !regConfirm) {
      showToast("Check input constraints.", 'error');
      return;
    }
    if (regPass !== regConfirm) {
      showToast("Passwords must match.", 'error');
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        localStorage.setItem('dash_auth', 'true');
        showToast("Account created! Welcome.");
        setTimeout(() => {
          window.location.href = './index.html';
        }, 800);
      } else {
        showToast(data.message || "Registration failed.");
      }
    } catch (err) {
      showToast("Transmission error.");
    } finally {
      setProcessing(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail || emailErr) return;
    setProcessing(true);
    try {
      const res = await fetch(`${API_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Verification code sent.");
        setAuthView('reset');
      } else {
        showToast(data.message);
      }
    } catch (err) {
      showToast("Failed to connect.");
    } finally {
      setProcessing(false);
    }
  };

  const handleDirectChangeSubmit = async (e) => {
    e.preventDefault();
    if (!loginEmail || !oldPass || !newPass || emailErr || newPass.length < 6) {
      showToast("Check input fields.", "error");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`${API_URL}/change-password-direct`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, oldPassword: oldPass, newPassword: newPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Password updated successfully.");
        setAuthView('login');
        setLoginPass('');
        setOldPass('');
        setNewPass('');
      } else {
        showToast(data.message || "Invalid email or old password.", "error");
      }
    } catch (err) {
      showToast("Network failure.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!otp || newPass.length < 6) {
      showToast("Enter valid 4-digit OTP and strong password.");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`${API_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, otp, password: newPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Password updated. You can now login.");
        setAuthView('login');
        setLoginPass('');
        setNewPass('');
        setOtp('');
      } else {
        showToast(data.message);
      }
    } catch (err) {
      showToast("Network failure.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-page)', padding: '20px' }}>
      <div className="login-portal" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: '100%', maxWidth: '420px' }}>
        <img
          src="./Black_Text_logo.png"
          alt="Logo"
          className="footer-logo-light"
          style={{ height: '50px', width: 'auto', marginBottom: '24px' }}
          onError={(e) => e.target.style.display = 'none'}
        />
        <img
          src="./White_Text_logo.png"
          alt="Logo"
          className="footer-logo-dark"
          style={{ height: '50px', width: 'auto', marginBottom: '24px' }}
          onError={(e) => e.target.style.display = 'none'}
        />
        
        {authView === 'login' && (
          <form className="glass-box" onSubmit={handleLogin} style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
              <h1 style={{ fontSize: '1.7rem' }}>Secure Login</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: '0.9rem' }}>Dashboard identity protocol active.</p>

            <div className="input-wrap">
              <Mail size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="email" className="input-field" placeholder="Email Address" style={{ paddingLeft: 44 }} value={loginEmail} onChange={validateEmail} required />
            </div>
            {emailErr && <span className="validation-msg">{emailErr}</span>}

            <div className="input-wrap">
              <Key size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type={showPass ? "text" : "password"} className="input-field" placeholder="Password" style={{ paddingLeft: 44 }} value={loginPass} onChange={validatePass} required />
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
              <button type="button" className="link-btn" onClick={() => { setAuthView('forgot'); setShowPass(false); }}>Forgot Password?</button>
            </div>
          </form>
        )}

        {authView === 'forgot' && (
          <form className="glass-box" onSubmit={recoveryMethod === 'otp' ? handleForgotSubmit : handleDirectChangeSubmit} style={{ width: '100%' }}>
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
              <input type="email" className="input-field" style={{ paddingLeft: 44 }} placeholder="Email Address" value={loginEmail} onChange={validateEmail} required />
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
              <button type="button" className="link-btn" onClick={() => setAuthView('login')}>Back to Login</button>
            </div>
          </form>
        )}

        {authView === 'reset' && (
          <form className="glass-box" onSubmit={handleResetSubmit} style={{ width: '100%' }}>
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
              <button type="button" className="link-btn" onClick={() => setAuthView('forgot')}>Resend Code</button>
            </div>
          </form>
        )}

        {authView === 'register' && (
          <form className="glass-box" onSubmit={handleRegister} style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
              <h1 style={{ fontSize: '1.7rem' }}>Register</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 25, fontSize: '0.9rem' }}>Create a new administrative dashboard credential.</p>

            <div className="input-wrap">
              <User size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" className="input-field" style={{ paddingLeft: 44 }} placeholder="Full Name" value={regName} onChange={valRegName} required />
            </div>
            {regNameErr && <span className="validation-msg">{regNameErr}</span>}

            <div className="input-wrap">
              <Mail size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="email" className="input-field" style={{ paddingLeft: 44 }} placeholder="Email Address" value={regEmail} onChange={valRegEmail} required />
            </div>
            {regEmailErr && <span className="validation-msg">{regEmailErr}</span>}

            <div className="input-wrap">
              <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type={showRegPass ? "text" : "password"} className="input-field" style={{ paddingLeft: 44 }} placeholder="Choose Password" value={regPass} autoComplete="new-password" onChange={valRegPass} required />
              <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowRegPass(!showRegPass)}>
                {showRegPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {regPassErr && <span className="validation-msg">{regPassErr}</span>}

            <div className="input-wrap">
              <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input type={showRegConfirm ? "text" : "password"} className="input-field" style={{ paddingLeft: 44 }} placeholder="Confirm Password" value={regConfirm} autoComplete="new-password" onChange={valRegConfirm} required />
              <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowRegConfirm(!showRegConfirm)}>
                {showRegConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {regConfirmErr && <span className="validation-msg">{regConfirmErr}</span>}

            <button type="submit" className="btn-primary" style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }} disabled={processing}>
              {processing ? <RefreshCw size={18} className="spin" /> : <Plus size={18} />}
              {processing ? 'Enrolling...' : 'Register Account'}
            </button>
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <button type="button" className="link-btn" onClick={() => setAuthView('login')}>Already have an account? Sign In</button>
            </div>
          </form>
        )}
      </div>

      <div className="toast-bin">
        {toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}
      </div>
    </div>
  );
}
