import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.jsx'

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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
