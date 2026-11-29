import { apiFetch, setupNavbar } from './api.js';

setupNavbar();

let isRegister = false;
const toggleAuth = document.getElementById('toggleAuth');
const formTitle = document.getElementById('formTitle');
const nameGroup = document.getElementById('nameGroup');
const authForm = document.getElementById('authForm');

toggleAuth.addEventListener('click', (e) => {
  e.preventDefault();
  isRegister = !isRegister;
  formTitle.textContent = isRegister ? 'Register' : 'Login';
  nameGroup.style.display = isRegister ? 'flex' : 'none';
  toggleAuth.textContent = isRegister ? 'Already have an account? Login' : "Don't have an account? Register here";
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    if (isRegister) {
      await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      alert('Registration successful! Please login now.');
      toggleAuth.click();
    } else {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = '/index.html';
    }
  } catch (err) {
    alert(err.message);
  }
});