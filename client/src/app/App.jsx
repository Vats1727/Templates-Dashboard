import React, { useState, useEffect, useCallback } from 'react';
import '../assets/styles/App.css';

// Layouts & Views
import DashboardLayout from '../layouts/DashboardLayout';
import Dashboard from '../modules/dashboard/views/Dashboard';
import TemplateDetailView from '../modules/templates/views/TemplateDetailView';
import LandingView from '../modules/landing/views/LandingView';

// Modals
import UploadModal from '../modules/templates/modals/UploadModal';
import DeleteConfirmModal from '../shared/modals/DeleteConfirmModal/DeleteConfirmModal';
import UserModal from '../shared/modals/UserModal/UserModal';
import CheckoutModal from '../modules/templates/modals/CheckoutModal';

// Utilities & Helpers
import { API_URL, SUB_PATH } from '../shared/utils/constants';
import { getIconUrl, getDeployedUrl } from '../shared/utils/helpers';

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
  const [activeView, setActiveView] = useState('landing'); // 'landing', 'projects', 'users', 'categories', or 'guide'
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

  // Synchronized view changer that updates browser history for Back/Forward navigation
  const changeView = useCallback((newView, pushHistory = true) => {
    setActiveView(newView);
    if (pushHistory) {
      const targetHash = newView === 'landing' ? '#landing' : `#${newView}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState({ view: newView }, '', targetHash);
      }
    }
  }, []);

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

  // Listen to browser Back/Forward popstate & hashchange navigation events
  useEffect(() => {
    const handlePopState = () => {
      const hashRaw = window.location.hash.replace('#', '').toLowerCase();
      const validViews = ['landing', 'projects', 'users', 'categories', 'guide', 'payments'];

      if (validViews.includes(hashRaw)) {
        setActiveView(hashRaw);
      } else if (!hashRaw || hashRaw === 'top') {
        setActiveView('landing');
      }
    };

    // Parse initial URL hash on page load
    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    const validViews = ['landing', 'projects', 'users', 'categories', 'guide', 'payments'];
    if (validViews.includes(initialHash)) {
      setActiveView(initialHash);
    } else if (initialHash === 'login') {
      if (!isAuth) window.location.href = './login.html';
    } else {
      window.history.replaceState({ view: 'landing' }, '', '#landing');
    }

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, [isAuth]);

  // Clean details view selection whenever navigation view segment switches
  useEffect(() => {
    setSelectedProjectDetail(null);
  }, [activeView]);

  // If user is not authenticated, restrict activeView to landing, projects or guide
  useEffect(() => {
    if (!isAuth && activeView !== 'landing' && activeView !== 'projects' && activeView !== 'guide') {
      changeView('landing');
    }
  }, [isAuth, activeView, changeView]);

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
    fetchProjects();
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

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout`, { method: 'POST' });
    } catch (e) {
      console.error("Failed to destroy server session:", e);
    }
    localStorage.removeItem('dash_auth');
    setIsAuth(false);
    changeView('landing');
    window.location.href = './index.html';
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
      const isGeneral = selectedCategory.toLowerCase() === 'general';
      if (!p.category || p.category.trim() === '') return isGeneral;
      
      const matchedCat = dbCategories.find(c => c.name.toLowerCase() === selectedCategory.toLowerCase());
      const catIdStr = matchedCat ? String(matchedCat.id) : '';
      const cats = p.category.split(',').map(c => c.trim());

      if (catIdStr && cats.includes(catIdStr)) return true;
      if (isGeneral && cats.some(c => c.toLowerCase() === 'general' || c === '1')) return true;

      return false;
    });
  };

  if (selectedProjectDetail) {
    return (
      <>
        <TemplateDetailView
          project={selectedProjectDetail}
          isAuth={isAuth}
          isLight={isLight}
          toggleTheme={toggleTheme}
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

  if (activeView === 'landing') {
    return (
      <>
        <LandingView
          onExploreTemplates={() => {
            changeView('projects');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isAuth={isAuth}
          projects={projects}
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
      </>
    );
  }

  return (
    <DashboardLayout
      isSidebarCollapsed={isSidebarCollapsed}
      setIsSidebarCollapsed={setIsSidebarCollapsed}
      activeView={activeView}
      setActiveView={changeView}
      isAuth={isAuth}
      isLight={isLight}
      toggleTheme={toggleTheme}
      handleLogout={handleLogout}
      setShowLogin={setShowLogin}
      setIsModalOpen={setIsModalOpen}
      openUserModal={openUserModal}
      toasts={toasts}
    >
      <Dashboard
        activeView={activeView}
        setActiveView={changeView}
        projects={projects}
        loading={loading}
        isAuth={isAuth}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        dbCategories={dbCategories}
        openSettingsCardIds={openSettingsCardIds}
        setOpenSettingsCardIds={setOpenSettingsCardIds}
        handleProjectUpdate={handleProjectUpdate}
        promptDelete={setConfirmTarget}
        setCheckoutTarget={setCheckoutTarget}
        getIconUrl={getIconUrl}
        getDeployedUrl={getDeployedUrl}
        API_URL={API_URL}
        onViewDetails={setSelectedProjectDetail}
        onDownload={handleDownloadTrigger}
        getFilteredProjects={getFilteredProjects}
        users={users}
        openUserModal={openUserModal}
        deleteUser={deleteUser}
        showToast={showToast}
      />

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
    </DashboardLayout>
  );
}
