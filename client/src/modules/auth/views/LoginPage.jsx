import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, EyeOff, Eye, Plus, RefreshCw } from 'lucide-react';
import AuthLayout from '../../../layouts/AuthLayout';
import LoginForm from '../components/LoginForm';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import { useAuthController } from '../controllers/authController';
import { validateName, validateEmail, validatePassword } from '../../../shared/utils/validators';

export default function LoginPage() {
  const [authView, setAuthView] = useState('login'); // login, forgot, reset, register
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [processing, setProcessing] = useState(false);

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

  const controller = useAuthController({
    showToast,
    setAuthView,
    setLoginPass,
    setNewPass,
    setOtp
  });

  const handleLogin = (email, password) => {
    controller.handleLoginSubmit(email, password, setProcessing);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (regNameErr || regEmailErr || regPassErr || regConfirmErr || !regName || !regEmail || !regPass || !regConfirm) {
      showToast("Check input constraints.", 'error');
      return;
    }
    if (regPass !== regConfirm) {
      showToast("Passwords must match.", 'error');
      return;
    }
    controller.handleRegisterSubmit(regName, regEmail, regPass, setProcessing);
  };

  return (
    <AuthLayout toasts={toasts}>
      {/* Logos */}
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

      {/* Auth Views switching */}
      {authView === 'login' && (
        <LoginForm
          loginEmail={loginEmail}
          setLoginEmail={setLoginEmail}
          loginPass={loginPass}
          setLoginPass={setLoginPass}
          onLogin={handleLogin}
          onSwitchToForgot={() => setAuthView('forgot')}
          onSwitchToRegister={() => setAuthView('register')}
          processing={processing}
        />
      )}

      {authView === 'forgot' && (
        <ForgotPassword
          loginEmail={loginEmail}
          setLoginEmail={setLoginEmail}
          onForgotSubmit={(email) => controller.handleForgotSubmit(email, setProcessing)}
          onDirectChangeSubmit={(email, old, fresh) => controller.handleDirectChangeSubmit(email, old, fresh, setProcessing)}
          onBackToLogin={() => setAuthView('login')}
          processing={processing}
        />
      )}

      {authView === 'reset' && (
        <ResetPassword
          otp={otp}
          setOtp={setOtp}
          newPass={newPass}
          setNewPass={setNewPass}
          onResetSubmit={(code, fresh) => controller.handleResetSubmit(loginEmail, code, fresh, setProcessing)}
          onResendOtp={() => controller.handleForgotSubmit(loginEmail, setProcessing)}
          processing={processing}
        />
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
            <input type="text" className="input-field" style={{ paddingLeft: 44 }} placeholder="Full Name" value={regName} onChange={e => { setRegName(e.target.value); setRegNameErr(validateName(e.target.value)); }} required />
          </div>
          {regNameErr && <span className="validation-msg">{regNameErr}</span>}

          <div className="input-wrap">
            <Mail size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input type="email" className="input-field" style={{ paddingLeft: 44 }} placeholder="Email Address" value={regEmail} onChange={e => { setRegEmail(e.target.value); setRegEmailErr(validateEmail(e.target.value)); }} required />
          </div>
          {regEmailErr && <span className="validation-msg">{regEmailErr}</span>}

          <div className="input-wrap">
            <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input type={showRegPass ? "text" : "password"} className="input-field" style={{ paddingLeft: 44 }} placeholder="Choose Password" value={regPass} autoComplete="new-password" onChange={e => { setRegPass(e.target.value); setRegPassErr(validatePassword(e.target.value)); }} required />
            <button type="button" className="eye-btn" style={{ border: 'none', background: 'none' }} onClick={() => setShowRegPass(!showRegPass)}>
              {showRegPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {regPassErr && <span className="validation-msg">{regPassErr}</span>}

          <div className="input-wrap">
            <Lock size={18} className="text-muted" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
            <input type={showRegConfirm ? "text" : "password"} className="input-field" style={{ paddingLeft: 44 }} placeholder="Confirm Password" value={regConfirm} autoComplete="new-password" onChange={e => { setRegConfirm(e.target.value); setRegConfirmErr(e.target.value !== regPass ? "Passwords do not match!" : ""); }} required />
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
    </AuthLayout>
  );
}
