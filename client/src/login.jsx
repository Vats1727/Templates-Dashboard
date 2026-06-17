import React from 'react';
import ReactDOM from 'react-dom/client';
import LoginPage from './modules/auth/views/LoginPage';
import './index.css';

// Automatically inject credentials: 'include' in all fetch requests for session persistency
const originalFetch = window.fetch;
window.fetch = async function (url, options = {}) {
  options.credentials = 'include';
  try {
    const response = await originalFetch(url, options);
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('dash_auth');
      setTimeout(() => {
        window.location.href = './login.html';
      }, 500);
    }
    return response;
  } catch (error) {
    throw error;
  }
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LoginPage />
  </React.StrictMode>
);
