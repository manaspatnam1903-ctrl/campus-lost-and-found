import { apiFetch, setupNavbar, getUser } from './api.js';

const user = getUser();
if (!user) window.location.href = '/login.html';
setupNavbar();

// Check if on User Dashboard or Admin Dashboard
if (document.getElementById('myItemsTable')) {
  loadUserDashboard();
}
if (document.getElementById('allClaimsTable')) {
  if (user.role !== 'admin') window.location.href = '/index.html';
  loadAdminDashboard();
}

async function loadUserDashboard() {
  const myItems = await apiFetch('/items/my-items');
  document.getElementById('myItemsTable').innerHTML = myItems.map(item => `
    <tr>
      <td>${item.title}</td>
      <td>${item.type}</td>
      <td>${item.location}</td>
      <td>${item.status}</td>
      <td>
        ${item.status !== 'Resolved' ? `<button class="btn btn-success" onclick="markResolved('${item._id}')">Mark Resolved</button>` : 'Done'}
      </td>
    </tr>
  `).join('');

  const myClaims = await apiFetch('/claims/my-claims');
  document.getElementById('myClaimsTable').innerHTML = myClaims.map(c => `
    <tr>
      <td>${c.itemId ? c.itemId.title : 'Deleted Item'}</td>
      <td>${c.proofDescription}</td>
      <td><strong>${c.status}</strong></td>
    </tr>
  `).join('');
}

async function loadAdminDashboard() {
  const items = await apiFetch('/items');
  const claims = await apiFetch('/claims/all');

  const resolvedCount = items.filter(i => i.status === 'Resolved' || i.status === 'Claimed').length;
  document.getElementById('statsBar').innerHTML = `
    <div class="stat-card"><h3>${items.length}</h3><p>Total Items</p></div>
    <div class="stat-card"><h3>${claims.length}</h3><p>Total Claims</p></div>
    <div class="stat-card"><h3>${resolvedCount}</h3><p>Claimed / Resolved</p></div>
  `;

  document.getElementById('allClaimsTable').innerHTML = claims.map(c => `
    <tr>
      <td>${c.itemId ? c.itemId.title : 'N/A'}</td>
      <td>${c.claimantId ? c.claimantId.name : 'N/A'}</td>
      <td>${c.proofDescription}</td>
      <td>${c.status}</td>
      <td>
        ${c.status === 'Pending' ? `
          <button class="btn btn-success" onclick="updateClaim('${c._id}', 'Approved')">Approve</button>
          <button class="btn btn-danger" onclick="updateClaim('${c._id}', 'Rejected')">Reject</button>
        ` : c.status}
      </td>
    </tr>
  `).join('');

  document.getElementById('allItemsTable').innerHTML = items.map(item => `
    <tr>
      <td>${item.title}</td>
      <td>${item.type}</td>
      <td>${item.reportedBy ? item.reportedBy.name : 'Unknown'}</td>
      <td>${item.status}</td>
      <td>
        <button class="btn btn-danger" onclick="deleteItem('${item._id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.markResolved = async (id) => {
  await apiFetch(`/items/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Resolved' }) });
  location.reload();
};

window.updateClaim = async (id, status) => {
  await apiFetch(`/claims/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  location.reload();
};

window.deleteItem = async (id) => {
  if (!confirm('Delete this item?')) return;
  await apiFetch(`/items/${id}`, { method: 'DELETE' });
  location.reload();
};