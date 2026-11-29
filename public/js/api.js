export const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('token');
}

export function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

export async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export function setupNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  const user = getUser();

  let links = `<a href="/index.html">Home</a>`;
  if (user) {
    links += `<a href="/report.html">Report Item</a>`;
    links += `<a href="/dashboard.html">My Dashboard</a>`;
    if (user.role === 'admin') {
      links += `<a href="/admin.html">Admin Panel</a>`;
    }
    links += `<button id="logoutBtn">Logout (${user.name})</button>`;
  } else {
    links += `<a href="/login.html">Login / Register</a>`;
  }
  nav.innerHTML = links;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
}