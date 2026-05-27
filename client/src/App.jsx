import React, { useState, useEffect } from 'react';
import './index.css';
import { 
  LogOut, Sun, Moon, Plus, Edit2, Trash2, Globe, Key, 
  Eye, EyeOff, Mail, Lock, User, ShieldAlert, Package, X,
  CheckCircle2, RefreshCw, LayoutDashboard, Users, ChevronLeft, ChevronRight
} from 'lucide-react';

const getApiBase = () => {
  // 🚀 LIVE PRODUCTION DEPLOYMENT (Root Mode)
  return '/server/public';
  
  /* 🏠 LOCALHOST DEVELOPMENT (UNCOMMENT TO RESTORE)
  const subPath = import.meta.env.VITE_SUBFOLDER_PATH || "/Club_Folder_hijama_trivenibrass_v2";
  if (window.location.port === '5173') {
    return 'http://localhost:8080/Club_Folder_hijama_trivenibrass_v2/dashboard/server/public';
  }
  return `${subPath}/dashboard/server/public`;
  */
};

const API_URL = getApiBase();
// const SUB_PATH = "/Club_Folder_hijama_trivenibrass_v2"; // 🏠 LOCALHOST DEVELOPMENT
const SUB_PATH = ""; // 🚀 LIVE PRODUCTION DEPLOYMENT (Cleared for Live Deployment)

const getIconUrl = (iconPath) => {
  if (!iconPath) return null;
  if (iconPath.startsWith('http')) return iconPath;
  
  // If in Dev Mode, reroute relative asset to local server instead of 5173 
  if (window.location.port === '5173') {
    const host = 'http://localhost';
    return `${host}${iconPath}`;
  }
  
  return iconPath;
};

const getLinkUrl = (path) => {
  if (!path) return '#';
  if (window.location.port === '5173') {
    const host = 'http://localhost';
    return `${host}${path}`;
  }
  return `${SUB_PATH}${path}`;
};

const formatPrettyDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr.replace(' ', 'T'));
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    let hrs = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    hrs = hrs % 12;
    hrs = hrs ? hrs : 12; 
    return `${day}-${month}-${year} ${hrs}:${mins} ${ampm}`;
  } catch {
    return dateStr;
  }
};

const CredentialEditor = ({ project, onSave, isAuth }) => {
  const [email, setEmail] = useState(project.adminEmail || '');
  const [pass, setPass] = useState(project.adminPassword || '');
  const [hasChanges, setHasChanges] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setEmail(project.adminEmail || '');
    setPass(project.adminPassword || '');
  }, [project.adminEmail, project.adminPassword]);

  useEffect(() => {
    setHasChanges(email !== (project.adminEmail || '') || pass !== (project.adminPassword || ''));
  }, [email, pass, project]);

  const doSave = () => {
    onSave(project.id, { adminEmail: email, adminPassword: pass });
    setHasChanges(false);
  };

  return (
    <div style={{ marginTop: 15, paddingTop: 15, borderTop: '1px solid var(--border)', display:'flex', flexDirection:'column', gap:8 }}>
      <div className="input-wrap" style={{marginBottom:0}}>
        <Mail size={14} className="text-muted" style={{position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', opacity: 0.7}} />
        <input 
          type="email" 
          className="input-field" 
          placeholder={isAuth ? "Admin Email Reference" : "No email saved"}
          style={{paddingLeft:34, fontSize:'0.85rem', height:'36px', borderRadius:'6px', cursor: isAuth ? 'text' : 'not-allowed', opacity: isAuth ? 1 : 0.85}} 
          value={email} 
          onChange={e=>setEmail(e.target.value)} 
          readOnly={!isAuth}
        />
      </div>
      <div className="input-wrap" style={{marginBottom:0}}>
        <Lock size={14} className="text-muted" style={{position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', opacity: 0.7}} />
        <input 
          type={visible ? "text" : "password"} 
          className="input-field" 
          placeholder={isAuth ? "Admin Password Reference" : "No password"} 
          style={{paddingLeft:34, paddingRight:30, fontSize:'0.85rem', height:'36px', borderRadius:'6px', cursor: isAuth ? 'text' : 'not-allowed', opacity: isAuth ? 1 : 0.85}} 
          value={pass} 
          onChange={e=>setPass(e.target.value)} 
          readOnly={!isAuth}
        />
        <button 
          type="button" 
          style={{position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer'}} 
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
      {isAuth && hasChanges && (
        <button className="btn-primary" style={{padding:'5px', height:'30px', fontSize:'0.8rem', marginTop:4}} onClick={doSave}>
          Save Details
        </button>
      )}
    </div>
  );
};

export default function App() {
  const [isAuth, setIsAuth] = useState(localStorage.getItem('dash_auth') === 'true');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLight, setIsLight] = useState(true);
  const [toasts, setToasts] = useState([]);
  
  // Toggle for dedicated login state overlay
  const [showLogin, setShowLogin] = useState(false);

  // Precision Router Watcher: Safely parses the path tail and hash to trigger login
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      
      // Safe breakdown of pathname segments
      const pathSegments = window.location.pathname.replace(/\/$/, '').split('/');
      const finalSegment = pathSegments[pathSegments.length - 1] || '';
      
      if (finalSegment.toLowerCase() === 'login' || hash === '#login' || search.includes('login=')) {
        setShowLogin(true);
      }
    };
    
    // Check on execution
    checkRoute();
    
    // Also listen dynamic changes
    window.addEventListener('hashchange', checkRoute);
    return () => window.removeEventListener('hashchange', checkRoute);
  }, []);
  
  // View States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null); // Will hold the project ID to delete
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Forgot Password & Validation State
  const [authView, setAuthView] = useState('login'); // login, forgot, reset
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [passErr, setPassErr] = useState('');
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

  // View Toggle and CRUD state
  const [activeView, setActiveView] = useState('projects'); // 'projects' or 'users'
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [users, setUsers] = useState([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // Object for edit, null for new
  
  const [uFormName, setUFormName] = useState('');
  const [uFormEmail, setUFormEmail] = useState('');
  const [uFormPass, setUFormPass] = useState('');
  

  const showToast = (msg, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  useEffect(() => {
    if (isLight) {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [isLight]);

  const toggleTheme = () => {
    setIsLight(!isLight);
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/projects`);
      const json = await res.json();
      if (json.status === 'success') setProjects(json.data);
    } catch (err) {
      showToast("❌ Network interruption.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`);
      const json = await res.json();
      if (json.status === 'success') setUsers(json.data);
    } catch (err) {
      showToast("❌ Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeView === 'projects') fetchProjects();
    if (isAuth && activeView === 'users') fetchUsers();
  }, [isAuth, activeView]);

  const handleProjectUpdate = async (id, updates) => {
    try {
      const res = await fetch(`${API_URL}/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("✅ Meta updated.");
        // Keep local state in sync
        setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
      } else {
        showToast("⚠️ Sync failure.");
      }
    } catch {
      showToast("❌ Network block.");
    }
  };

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

  // --- Registration Validators ---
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
    
    // Trigger match check on the confirm field as well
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

  const handleRegister = async (e) => {
    e.preventDefault();
    if (regNameErr || regEmailErr || regPassErr || regConfirmErr || !regName || !regEmail || !regPass || !regConfirm) {
      showToast("🚫 Check input constraints.", 'error');
      return;
    }
    if (regPass !== regConfirm) {
      showToast("⚠️ Passwords must match.", 'error');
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
        setIsAuth(true);
        setShowLogin(false); // Close login portal
        showToast("🎉 Account created! Welcome.");
      } else {
        showToast("🚫 " + (data.message || "Registration failed."));
      }
    } catch (err) {
      showToast("❌ Transmission error.");
    } finally {
      setProcessing(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (emailErr || passErr || !loginEmail || !loginPass) {
      showToast("🚫 Correct the input fields.", 'error');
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
        setIsAuth(true);
        setShowLogin(false); // Close login portal
        showToast("🔓 Access Granted.");
      } else {
        showToast("🚫 " + (data.message || "Invalid credentials."));
      }
    } catch (err) {
      showToast("❌ Connection lost.");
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
        showToast("📧 Verification code sent.");
        setAuthView('reset');
      } else {
        showToast("⚠️ " + data.message);
      }
    } catch (err) {
      showToast("❌ Failed to connect.");
    } finally {
      setProcessing(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!otp || newPass.length < 6) {
      showToast("⚠️ Enter valid 4-digit OTP and strong password.");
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
        showToast("✅ Password updated. You can now login.");
        setAuthView('login');
        setLoginPass('');
        setNewPass('');
        setOtp('');
      } else {
        showToast("❌ " + data.message);
      }
    } catch (err) {
      showToast("❌ Network failure.");
    } finally {
      setProcessing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dash_auth');
    setIsAuth(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const fData = new FormData(e.target);
    showToast("🔄 Extracting and scanning...");
    try {
      const res = await fetch(`${API_URL}/upload`, { method: 'POST', body: fData });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("✅ " + data.message);
        setIsModalOpen(false);
        fetchProjects();
      } else {
        showToast("❌ " + data.message);
      }
    } catch (err) {
      showToast("⚠️ Failed during transmit.");
    }
  };

  // INITIATE CUSTOM DELETE DIALOG (Replaces native window.confirm)
  const promptDelete = (id) => {
    setConfirmTarget(id);
  };

  const executeDeletion = async () => {
    const id = confirmTarget;
    setConfirmTarget(null); // Close dialog
    try {
      const res = await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("🗑️ Destroyed successfully.");
        fetchProjects();
      }
    } catch {
      showToast("❌ Error in purge logic.");
    }
  };

  // --- USER CRUD LOGIC ---
  const openUserModal = (user = null) => {
    setEditingUser(user);
    setUFormName(user ? user.name : '');
    setUFormEmail(user ? user.email : '');
    setUFormPass('');
    setShowPass(false); // Reset visibility state
    setIsUserModalOpen(true);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    const isEdit = !!editingUser;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${API_URL}/users/${editingUser.id}` : `${API_URL}/users`;

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: uFormName, email: uFormEmail, password: uFormPass })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast(isEdit ? "✅ User updated." : "✅ User created.");
        setIsUserModalOpen(false);
        fetchUsers();
      } else {
        showToast("❌ " + data.message);
      }
    } catch {
      showToast("⚠️ Connection issue.");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("🗑️ User removed.");
        fetchUsers();
      } else {
        showToast("⚠️ " + data.message);
      }
    } catch {
      showToast("❌ Could not remove user.");
    }
  };

  if (showLogin) {
    return (
      <div className="login-portal" style={{ display:'flex', flexDirection:'column', alignItems:'center', position:'relative' }}>
        <img 
           src={isLight ? "./Black_Text_logo.png" : "./White_Text_logo.png"} 
           alt="Logo" 
           style={{ height: '50px', width: 'auto', marginBottom: '24px' }} 
           onError={(e) => e.target.style.display='none'}
        />
        {authView === 'login' && (
          <form className="glass-box" onSubmit={handleLogin}>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
               <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
               <h1 style={{ fontSize: '1.7rem' }}>Secure Login</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: '0.9rem' }}>Dashboard identity protocol active.</p>
            
            <div className="input-wrap">
              <Mail size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type="email" className="input-field" placeholder="Email Address" style={{paddingLeft:44}} value={loginEmail} onChange={validateEmail} required />
            </div>
            {emailErr && <span className="validation-msg">{emailErr}</span>}

            <div className="input-wrap">
              <Key size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type={showPass ? "text" : "password"} className="input-field" placeholder="Password" style={{paddingLeft:44}} value={loginPass} onChange={validatePass} required />
              <button type="button" className="eye-btn" style={{border:'none', background:'none'}} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {passErr && <span className="validation-msg">{passErr}</span>}

            <button type="submit" className="btn-primary" style={{ marginTop: 5, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }} disabled={processing}>
              {processing ? <RefreshCw size={18} className="spin" /> : <CheckCircle2 size={18} />}
              {processing ? 'Verifying...' : 'Authenticate'}
            </button>
            
            <div style={{ marginTop: 20, textAlign: 'center', display:'flex', flexDirection:'column', gap:12 }}>
              <button type="button" className="link-btn" onClick={() => { setAuthView('forgot'); setShowPass(false); }}>Forgot Password?</button>
              <button type="button" className="link-btn" style={{fontWeight:'bold', color:'var(--accent)'}} onClick={() => { setAuthView('register'); setShowRegPass(false); }}>Create an Account</button>
            </div>
          </form>
        )}

        {authView === 'forgot' && (
          <form className="glass-box" onSubmit={handleForgotSubmit}>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
               <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
               <h1 style={{ fontSize: '1.7rem' }}>Recovery</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 25, fontSize: '0.9rem' }}>Enter your registered email to receive verification code.</p>
            <div className="input-wrap">
              <Mail size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type="email" className="input-field" style={{paddingLeft:44}} placeholder="Email Address" value={loginEmail} onChange={validateEmail} required />
            </div>
            {emailErr && <span className="validation-msg">{emailErr}</span>}

            <button type="submit" className="btn-primary" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}} disabled={processing}>
              {processing ? <RefreshCw size={18} className="spin" /> : <Package size={18} />}
              {processing ? 'Transmitting...' : 'Send OTP Code'}
            </button>
            
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <button type="button" className="link-btn" onClick={() => setAuthView('login')}>Back to Login</button>
            </div>
          </form>
        )}

        {authView === 'reset' && (
          <form className="glass-box" onSubmit={handleResetSubmit}>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
               <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
               <h1 style={{ fontSize: '1.7rem' }}>Finalize Reset</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 25, fontSize: '0.9rem' }}>Validate ownership with the 4-digit code.</p>
            
            <div className="input-wrap">
              <input type="text" maxLength="4" className="input-field" placeholder="OTP" value={otp} autoComplete="one-time-code" onChange={e => setOtp(e.target.value)} required style={{letterSpacing: '8px', fontWeight:'bold', textAlign:'center', fontSize:'1.2rem'}} />
            </div>

            <div className="input-wrap">
              <Lock size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type={showPass ? "text" : "password"} className="input-field" placeholder="New Password" style={{paddingLeft:44}} value={newPass} autoComplete="new-password" onChange={e => setNewPass(e.target.value)} required />
              <button type="button" className="eye-btn" style={{border:'none', background:'none'}} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {newPass && newPass.length < 6 && <span className="validation-msg">Password must be at least 6 chars.</span>}

            <button type="submit" className="btn-primary" style={{ marginTop: 10, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }} disabled={processing}>
              {processing ? <RefreshCw size={18} className="spin" /> : <CheckCircle2 size={18} />}
              {processing ? 'Securing...' : 'Update Password'}
            </button>
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <button type="button" className="link-btn" onClick={() => setAuthView('forgot')}>Resend Code</button>
            </div>
          </form>
        )}

        {authView === 'register' && (
          <form className="glass-box" onSubmit={handleRegister}>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
               <img src="./Favicon_Logo.png" style={{ height: '28px', width: 'auto' }} alt="" />
               <h1 style={{ fontSize: '1.7rem' }}>Register</h1>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: 25, fontSize: '0.9rem' }}>Create a new administrative dashboard credential.</p>
            
            <div className="input-wrap">
              <User size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type="text" className="input-field" style={{paddingLeft:44}} placeholder="Full Name" value={regName} onChange={valRegName} required />
            </div>
            {regNameErr && <span className="validation-msg">{regNameErr}</span>}

            <div className="input-wrap">
              <Mail size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type="email" className="input-field" style={{paddingLeft:44}} placeholder="Email Address" value={regEmail} onChange={valRegEmail} required />
            </div>
            {regEmailErr && <span className="validation-msg">{regEmailErr}</span>}

            <div className="input-wrap">
              <Lock size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type={showRegPass ? "text" : "password"} className="input-field" style={{paddingLeft:44}} placeholder="Choose Password" value={regPass} autoComplete="new-password" onChange={valRegPass} required />
              <button type="button" className="eye-btn" style={{border:'none', background:'none'}} onClick={() => setShowRegPass(!showRegPass)}>
                {showRegPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {regPassErr && <span className="validation-msg">{regPassErr}</span>}

            <div className="input-wrap">
              <Lock size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input type={showRegConfirm ? "text" : "password"} className="input-field" style={{paddingLeft:44}} placeholder="Confirm Password" value={regConfirm} autoComplete="new-password" onChange={valRegConfirm} required />
              <button type="button" className="eye-btn" style={{border:'none', background:'none'}} onClick={() => setShowRegConfirm(!showRegConfirm)}>
                {showRegConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {regConfirmErr && <span className="validation-msg">{regConfirmErr}</span>}

            <button type="submit" className="btn-primary" style={{ marginTop: 10, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }} disabled={processing}>
              {processing ? <RefreshCw size={18} className="spin" /> : <Plus size={18} />}
              {processing ? 'Enrolling...' : 'Register Account'}
            </button>
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <button type="button" className="link-btn" onClick={() => setAuthView('login')}>Already have an account? Sign In</button>
            </div>
          </form>
        )}

        <div className="toast-bin">{toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}</div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* 🖥️ COLLAPSIBLE SIDEBAR */}
      {isAuth && (
        <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-header">
            <div className="sidebar-logo">
               <img 
                  src={isLight ? "./Black_Text_logo.png" : "./White_Text_logo.png"} 
                  alt="Logo" 
                  style={{ height: '32px', width: 'auto' }} 
                  onError={(e) => e.target.style.display='none'}
               />
            </div>
            <button className="sidebar-toggle" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} title="Toggle Sidebar">
              {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>

          <nav className="sidebar-nav">
            <div 
              className={`nav-item ${activeView === 'projects' ? 'active' : ''}`} 
              onClick={() => setActiveView('projects')}
              title="Projects Listing"
            >
              <LayoutDashboard size={20} />
              <span className="nav-label">Project Vault</span>
            </div>
            
            {isAuth && (
              <div 
                className={`nav-item ${activeView === 'users' ? 'active' : ''}`} 
                onClick={() => setActiveView('users')}
                title="Manage Credentials"
              >
                <Users size={20} />
                <span className="nav-label">Team Access</span>
              </div>
            )}
          </nav>

          <div className="sidebar-footer">
            {isAuth ? (
              <div className="logout-item" onClick={handleLogout} title="Terminate Session">
                <LogOut size={20} />
                <span className="nav-label">Sign Out</span>
              </div>
            ) : (
              <div className="logout-item" style={{color:'var(--accent)'}} onClick={() => { setShowLogin(true); setAuthView('login'); }} title="System Authorization">
                <Lock size={20} />
                <span className="nav-label">Sign In / Unlock</span>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* 📄 MAIN CONTENT AREA */}
      <main className="dashboard-main">
        <header className="topbar">
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <img 
              src={isLight ? "./Black_Text_logo.png" : "./White_Text_logo.png"} 
              alt="Dashboard Logo" 
              style={{ height: '40px', width: 'auto' }} 
              onError={(e) => e.target.style.display='none'}
            />
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <button onClick={toggleTheme} className="theme-toggle" title="Switch Scheme">
              {isLight ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAuth && (
              activeView === 'projects' ? (
                <button className="btn-primary" style={{ width: 'auto', height: '42px', display:'flex', alignItems:'center', gap:6, padding: '0 20px' }} onClick={() => setIsModalOpen(true)}>
                  <Plus size={18} /> Deploy
                </button>
              ) : (
                <button className="btn-primary" style={{ width: 'auto', height: '42px', display:'flex', alignItems:'center', gap:6, padding: '0 20px' }} onClick={() => openUserModal()}>
                  <Plus size={18} /> Add User
                </button>
              )
            )}
          </div>
        </header>

        <div className="container">
        {activeView === 'projects' ? (
          <div className="dash-grid">
            {projects.length === 0 && !loading && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
                <h3>Empty Environment</h3>
                <p style={{ fontSize: '0.9rem' }}>Ready to accept your first server deployment.</p>
              </div>
            )}
            {projects.map(p => (
              <div className="p-card" key={p.id}>
                {isAuth && <button className="purge-btn" onClick={() => promptDelete(p.id)} title="Destroy Deployment"><X size={18} /></button>}
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div className="icon-circle" style={{background: p.icon ? 'var(--surface)' : 'transparent', border: p.icon ? '1px solid var(--border)' : '2px dashed var(--border)'}}>
                    {p.icon ? (
                       <img src={getIconUrl(p.icon)} alt="logo" onError={(e) => e.target.style.display='none'} /> 
                    ) : (
                       <span className="icon-fallback"><Package size={24} className="text-muted" style={{opacity:0.6}} /></span>
                    )}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <h3 style={{ fontSize: '1.1rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{p.displayName}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ID: {p.id}</p>
                  </div>
                </div>
                <div className="action-row">
                  <a href={getLinkUrl(p.path)} target="_blank" className="btn-subtle" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
                    <Globe size={16} /> App
                  </a>
                  <a href={getLinkUrl(p.adminPath)} target="_blank" className="btn-accent-alt" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8}}>
                    <Key size={16} /> Admin
                  </a>
                </div>
                <CredentialEditor project={p} onSave={handleProjectUpdate} isAuth={isAuth} />
              </div>
            ))}
          </div>
        ) : (
          <div className="table-view" style={{ animation: 'zoomIn 0.3s ease' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.4rem' }}>System Authorized Users</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{width:'80px'}}>Sr. No</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 && !loading && (
                    <tr><td colSpan="4" style={{textAlign:'center', color:'var(--text-muted)', padding:'40px'}}>No system users discovered.</td></tr>
                  )}
                  {users.map((user, index) => (
                    <tr key={user.id}>
                      <td style={{ color: 'var(--text-muted)' }}>{index + 1}.</td>
                      <td style={{ fontWeight: '500', display:'flex', alignItems:'center', gap:8, height: 'inherit', borderBottom:'none' }}>
                        <User size={16} className="text-muted" /> {user.name}
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <button className="action-pill" style={{display:'inline-flex',alignItems:'center',gap:4}} onClick={() => openUserModal(user)}><Edit2 size={14} /> Edit</button>
                        <button className="action-pill danger" style={{display:'inline-flex',alignItems:'center',gap:4}} onClick={() => deleteUser(user.id)}><Trash2 size={14} /> Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </main>

      {/* MODAL 1: PROJECT UPLOAD */}
      {isModalOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={handleUpload}>
            <h2 style={{ marginBottom: 15 }}>Initiate Launch</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.9rem' }}>Select a ready production .zip bundle to inject directly into your cloud engine.</p>
            <div className="input-wrap">
              <input name="projectName" className="input-field" placeholder="Internal Label (Display Name)" required />
            </div>
            <div className="input-wrap" style={{marginBottom:30}}>
              <input type="file" name="zipFile" accept=".zip" className="input-field" style={{padding: '10px'}} required />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Extract & Deploy</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: DELETE CONFIRM */}
      {confirmTarget && (
        <div className="modal-mask">
          <div className="glass-box" style={{ textAlign: 'center' }}>
            <ShieldAlert size={48} color="#ef4444" style={{marginBottom:12}} />
            <h2 style={{ color: '#ef4444', marginBottom: 12 }}>Dangerous Action</h2>
            <p style={{ color: 'var(--text)', fontSize: '1.05rem', marginBottom: 30 }}>
              Permanently erase <strong>/{confirmTarget}/</strong> and purge all files from the device?
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn-subtle" style={{ flex: 1 }} onClick={() => setConfirmTarget(null)}>Decline</button>
              <button className="btn-primary" style={{ flex: 1, background: 'linear-gradient(135deg, #dc2626, #ef4444)', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }} onClick={executeDeletion}>
                <Trash2 size={18} /> Purge Files
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: USER CREATE/EDIT */}
      {isUserModalOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={handleUserSubmit}>
            <h2 style={{ marginBottom: 15 }}>{editingUser ? 'Modify Profile' : 'Assign New User'}</h2>
            <div className="input-wrap">
              <input type="text" className="input-field" placeholder="Access Name (Display)" value={uFormName} onChange={e=>setUFormName(e.target.value)} required />
            </div>
            <div className="input-wrap">
              <input type="email" className="input-field" placeholder="Registered Email Address" value={uFormEmail} onChange={e=>setUFormEmail(e.target.value)} required />
            </div>
            <div className="input-wrap" style={{ marginBottom: editingUser ? '8px' : '20px' }}>
              <Lock size={18} className="text-muted" style={{position:'absolute', left:16, top:'50%', transform:'translateY(-50%)'}} />
              <input 
                type={showPass ? "text" : "password"} 
                style={{paddingLeft:44}}
                autoComplete="new-password"
                placeholder={editingUser ? "Type new password to overwrite..." : "Set Initial Password"} 
                className="input-field" 
                value={uFormPass} 
                onChange={e=>setUFormPass(e.target.value)} 
                required={!editingUser} 
              />
              <button type="button" className="eye-btn" style={{border:'none', background:'none'}} onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {editingUser && <small style={{ color: 'var(--text-muted)', display:'block', marginBottom:'20px' }}>Leave empty to retain current password.</small>}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setIsUserModalOpen(false)}>Close</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Changes</button>
            </div>
          </form>
        </div>
      )}

      <div className="toast-bin">
        {toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}
      </div>
    </div>
  );
}
