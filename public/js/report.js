import { apiFetch, setupNavbar, getUser } from './api.js';

if (!getUser()) window.location.href = '/login.html';
setupNavbar();

document.getElementById('reportForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const itemData = {
    type: document.getElementById('type').value,
    title: document.getElementById('title').value,
    category: document.getElementById('category').value,
    location: document.getElementById('location').value,
    date: document.getElementById('date').value,
    description: document.getElementById('description').value,
    imageUrl: document.getElementById('imageUrl').value
  };

  try {
    await apiFetch('/items', {
      method: 'POST',
      body: JSON.stringify(itemData)
    });
    alert('Item reported successfully!');
    window.location.href = '/index.html';
  } catch (err) {
    alert(err.message);
  }
});