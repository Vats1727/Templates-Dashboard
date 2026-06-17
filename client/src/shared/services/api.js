import { API_URL } from '../utils/constants';

// Helper for request options
const request = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: options.body instanceof FormData ? options.headers : headers
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export const apiService = {
  // Categories
  getCategories: () => request('/categories'),
  
  // Projects
  getProjects: () => request('/projects'),
  updateProject: (id, updates) => request(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  }),
  deleteProject: (id) => request(`/projects/${id}`, {
    method: 'DELETE'
  }),
  uploadProject: (formData) => fetch(`${API_URL}/upload`, {
    method: 'POST',
    body: formData
  }).then(res => res.json()),

  // Users
  getUsers: () => request('/users'),
  deleteUser: (id) => request(`/users/${id}`, {
    method: 'DELETE'
  }),

  // Auth
  login: (email, password) => request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  register: (name, email, password) => request('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  }),
  forgotPassword: (email) => request('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),
  changePasswordDirect: (email, oldPassword, newPassword) => request('/change-password-direct', {
    method: 'POST',
    body: JSON.stringify({ email, oldPassword, newPassword })
  }),
  resetPassword: (email, otp, password) => request('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, otp, password })
  }),

  // Guide
  getGuide: () => request('/guide'),
  saveGuide: (guideData) => request('/guide', {
    method: 'POST',
    body: JSON.stringify(guideData)
  })
};
