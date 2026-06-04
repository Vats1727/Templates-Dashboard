import React, { useState, useEffect } from 'react';
import './index.css';
import GuideView from './GuideView';
import ProjectCard from './ProjectCard';
import UploadModal from './UploadModal';
import CheckoutModal from './CheckoutModal';
import UserModal from './UserModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import CategoryBar from './CategoryBar';
import UsersTable from './UsersTable';
import CategoriesView from './CategoriesView';
import TemplateDetailView from './TemplateDetailView';
import Footer from './Footer';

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
const SUB_PATH = ""; // 🚀 LIVE PRODUCTION DEPLOYMENT
// const SUB_PATH = "/Club_Folder_hijama_trivenibrass_v2"; // 🏠 LOCALHOST DEVELOPMENT

const getIconUrl = (iconPath) => {
  if (!iconPath) return null;
  if (iconPath.startsWith('http')) return iconPath;

  // Resolve dynamic server screenshots correctly relative to the current API_URL
  if (iconPath.startsWith('/server/public/')) {
    const suffix = iconPath.substring('/server/public'.length);
    return `${API_URL}${suffix}`;
  }

  if (window.location.port === '5173') {
    const host = 'http://localhost:8080';
    return `${host}${iconPath}`;
  }

  return iconPath;
};

const getDeployedUrl = (path) => {
  if (!path) return '#';
  if (window.location.port === '5173') {
    return `http://localhost:8080${SUB_PATH}${path}`;
  }
  return `${SUB_PATH}${path}`;
};

export default function App() {
  const [isAuth, setIsAuth] = useState(localStorage.getItem('dash_auth') === 'true');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isLight, setIsLight] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [dbCategories, setDbCategories] = useState([]);
  const [selectedProjectDetail, setSelectedProjectDetail] = useState(null);

  // Modal & View States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [checkoutTarget, setCheckoutTarget] = useState(null);
  const [activeView, setActiveView] = useState('projects'); // 'projects', 'users', 'categories', or 'guide'
  const [openSettingsCardIds, setOpenSettingsCardIds] = useState({});
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [users, setUsers] = useState([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const showToast = (msg, type = 'success') => {
    const id = Date.now();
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

  // Precision Router Watcher: Safely parses the path tail and hash to trigger login
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const search = window.location.search;

      const pathSegments = window.location.pathname.replace(/\/$/, '').split('/');
      const finalSegment = pathSegments[pathSegments.length - 1] || '';

      if (finalSegment.toLowerCase() === 'login' || hash === '#login' || search.includes('login=')) {
        if (isAuth) {
          if (hash === '#login' || search.includes('login=')) {
            window.history.replaceState(null, '', window.location.pathname);
          }
          setShowLogin(false);
        } else {
          window.location.href = './login.html';
        }
      }
    };

    checkRoute();
    window.addEventListener('hashchange', checkRoute);
    return () => window.removeEventListener('hashchange', checkRoute);
  }, [isAuth]);

  // Clean details view selection whenever navigation view segment switches
  useEffect(() => {
    setSelectedProjectDetail(null);
  }, [activeView]);

  // If user is not authenticated, restrict activeView to projects
  useEffect(() => {
    if (!isAuth && activeView !== 'projects') {
      setActiveView('projects');
    }
  }, [isAuth, activeView]);

  const fetchDbCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/categories`);
      const json = await res.json();
      if (json.status === 'success') {
        setDbCategories(json.data);
      }
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/projects`);
      const json = await res.json();
      if (json.status === 'success') setProjects(json.data);
    } catch (err) {
      showToast("Network interruption.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTrigger = (projectId) => {
    const link = document.createElement('a');
    link.href = `${API_URL}/download/${projectId}`;
    link.setAttribute('download', `${projectId}.zip`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, isPaid: 0 } : p));
    setSelectedProjectDetail(prev => {
      if (prev && prev.id === projectId) {
        return { ...prev, isPaid: 0 };
      }
      return prev;
    });

    setTimeout(() => {
      fetchProjects();
    }, 1500);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`);
      const json = await res.json();
      if (json.status === 'success') setUsers(json.data);
    } catch (err) {
      showToast("Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDbCategories();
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
        showToast("Meta updated.");
        fetchProjects(); // Reload projects to pull clean resolved categories
      } else {
        showToast("Sync failure.");
      }
    } catch {
      showToast("Network block.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('dash_auth');
    setIsAuth(false);
    setActiveView('projects');
    window.location.href = './login.html';
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const fData = new FormData(e.target);
    showToast("Extracting and scanning...");
    try {
      const res = await fetch(`${API_URL}/upload`, { method: 'POST', body: fData });
      const data = await res.json();
      if (data.status === 'success') {
        showToast(data.message);
        setIsModalOpen(false);
        fetchProjects();
      } else {
        showToast(data.message);
      }
    } catch (err) {
      showToast("Failed during transmit.");
    }
  };

  const executeDeletion = async () => {
    const id = confirmTarget;
    setConfirmTarget(null);
    try {
      const res = await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Destroyed successfully.");
        fetchProjects();
      }
    } catch {
      showToast("Error in purge logic.");
    }
  };

  const openUserModal = (user = null) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };

  const deleteUser = async (id) => {
    try {
      const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("User removed.");
        fetchUsers();
      } else {
        showToast(data.message);
      }
    } catch {
      showToast("Could not remove user.");
    }
  };

  // Safe category filtering helper by matching active category name to category IDs list
  const getFilteredProjects = () => {
    return projects.filter(p => {
      if (selectedCategory === 'All') return true;
      if (!p.category) return false;
      const matchedCat = dbCategories.find(c => c.name === selectedCategory);
      if (!matchedCat) return false;
      const catIdStr = String(matchedCat.id);
      const cats = p.category.split(',').map(c => c.trim());
      return cats.includes(catIdStr);
    });
  };



  if (selectedProjectDetail) {
    return (
      <>
        <TemplateDetailView
          project={selectedProjectDetail}
          isAuth={isAuth}
          onBack={() => setSelectedProjectDetail(null)}
          apiUrl={API_URL}
          showToast={showToast}
          getIconUrl={getIconUrl}
          getDeployedUrl={getDeployedUrl}
          dbCategories={dbCategories}
          setCheckoutTarget={setCheckoutTarget}
          handleProjectUpdate={(id, updates) => {
            handleProjectUpdate(id, updates);
            setSelectedProjectDetail(prev => prev && prev.id === id ? { ...prev, ...updates } : prev);
          }}
          onDownload={handleDownloadTrigger}
          handleLogout={handleLogout}
        />
        <CheckoutModal
          checkoutTarget={checkoutTarget}
          onClose={() => setCheckoutTarget(null)}
          apiUrl={API_URL}
          showToast={showToast}
          onSuccess={() => {
            fetchProjects();
            if (selectedProjectDetail && checkoutTarget && selectedProjectDetail.id === checkoutTarget.id) {
              setSelectedProjectDetail(prev => prev ? { ...prev, isPaid: 1 } : null);
            }
          }}
        />
        <div className="toast-bin">
          {toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}
        </div>
      </>
    );
  }

  return (
    <div className="dashboard-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="dashboard-body" style={{ display: 'flex', flex: 1, width: '100%' }}>
        <Sidebar
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          activeView={activeView}
          setActiveView={setActiveView}
          isAuth={isAuth}
          isLight={isLight}
          handleLogout={handleLogout}
          setShowLogin={setShowLogin}
        />

        <main className="dashboard-main" style={{ flex: 1 }}>
          <Topbar
            isLight={isLight}
            toggleTheme={toggleTheme}
            activeView={activeView}
            setActiveView={setActiveView}
            isAuth={isAuth}
            setIsModalOpen={setIsModalOpen}
            openUserModal={openUserModal}
          />

          <div className="container">
            {activeView === 'projects' ? (
              <div>
                <CategoryBar
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  availableCategories={dbCategories.map(c => c.name)}
                />

                <div className="dash-grid" style={{ alignItems: 'start' }}>
                  {getFilteredProjects().length === 0 && !loading && (
                      <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
                        <h3>No templates in this category</h3>
                        <p style={{ fontSize: '0.9rem' }}>Deploy a new template under this category to get started.</p>
                      </div>
                    )}
                  {getFilteredProjects().map(p => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      isAuth={isAuth}
                      openSettingsCardIds={openSettingsCardIds}
                      setOpenSettingsCardIds={setOpenSettingsCardIds}
                      handleProjectUpdate={handleProjectUpdate}
                      promptDelete={setConfirmTarget}
                      setCheckoutTarget={setCheckoutTarget}
                      getIconUrl={getIconUrl}
                      getDeployedUrl={getDeployedUrl}
                      API_URL={API_URL}
                      dbCategories={dbCategories}
                      onViewDetails={setSelectedProjectDetail}
                      onDownload={handleDownloadTrigger}
                    />
                  ))}
                </div>
              </div>
            ) : activeView === 'users' ? (
              <UsersTable
                users={users}
                loading={loading}
                openUserModal={openUserModal}
                deleteUser={deleteUser}
              />
            ) : activeView === 'categories' ? (
              <CategoriesView
                apiUrl={API_URL}
                showToast={showToast}
                isAuth={isAuth}
              />
            ) : activeView === 'guide' ? (
              <GuideView apiUrl={API_URL} isAuth={isAuth} showToast={showToast} onBack={() => setActiveView('projects')} />
            ) : null}
          </div>
        </main>
      </div>

      <Footer isAuth={isAuth} />

      <UploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleUpload}
        dbCategories={dbCategories}
      />

      <DeleteConfirmModal
        isOpen={!!confirmTarget}
        confirmTarget={confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirm={executeDeletion}
      />

      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        editingUser={editingUser}
        apiUrl={API_URL}
        showToast={showToast}
        onSuccess={fetchUsers}
      />

      <CheckoutModal
        checkoutTarget={checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
        apiUrl={API_URL}
        showToast={showToast}
        onSuccess={fetchProjects}
      />

      <div className="toast-bin">
        {toasts.map(t => <div key={t.id} className="toast-item">{t.msg}</div>)}
      </div>
    </div>
  );
}
